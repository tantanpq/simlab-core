import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { verifyEvidenceDir } from './verify-evidence.mjs';

function canonicalJson(value) {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map((v) => canonicalJson(v)).join(',')}]`;
  const keys = Object.keys(value).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalJson(value[k])}`).join(',')}}`;
}

function makeEvidenceFixture() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'simlab-evidence-'));
  const runJson = JSON.stringify({ actionName: 'session.check', runId: '20261202-205000-session.check-abcd', startedAt: '2026-12-02T20:50:00.000Z' }, null, 2) + '\n';
  const resultJson = JSON.stringify({ ok: true, data: { loggedIn: true }, endedAt: '2026-12-02T20:50:01.000Z' }, null, 2) + '\n';
  fs.writeFileSync(path.join(dir, 'run.json'), runJson, 'utf8');
  fs.writeFileSync(path.join(dir, 'result.json'), resultJson, 'utf8');

  const files = {};
  for (const name of ['result.json', 'run.json']) {
    const buf = fs.readFileSync(path.join(dir, name));
    files[name] = { bytes: buf.length, sha256: crypto.createHash('sha256').update(buf).digest('hex') };
  }
  const body = {
    schema: 'pai-cp-evidence-manifest/v1',
    runId: '20261202-205000-session.check-abcd',
    ok: true,
    endedAt: '2026-12-02T20:50:01.000Z',
    files,
  };
  const manifestSha256 = crypto.createHash('sha256').update(canonicalJson(body), 'utf8').digest('hex');
  fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify({ ...body, manifest_sha256: manifestSha256 }, null, 2) + '\n', 'utf8');
  return dir;
}

test('verifyEvidenceDir passes on untampered evidence', () => {
  const dir = makeEvidenceFixture();
  try {
    const res = verifyEvidenceDir(dir);
    assert.equal(res.ok, true);
    assert.equal(res.fileCount, 2);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('verifyEvidenceDir rejects empty files map', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'simlab-empty-'));
  try {
    const body = { schema: 'pai-cp-evidence-manifest/v1', runId: 'r1', ok: true, endedAt: '2026-12-02T00:00:00Z', files: {} };
    const digest = crypto.createHash('sha256').update(canonicalJson(body), 'utf8').digest('hex');
    fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify({ ...body, manifest_sha256: digest }), 'utf8');
    const res = verifyEvidenceDir(dir);
    assert.equal(res.ok, false);
    assert.equal(res.error, 'INCOMPLETE_EVIDENCE');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('verifyEvidenceDir rejects null file metadata without throwing', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'simlab-null-'));
  try {
    const body = { schema: 'pai-cp-evidence-manifest/v1', runId: 'r1', ok: true, endedAt: '2026-12-02T00:00:00Z', files: { 'result.json': null } };
    const digest = crypto.createHash('sha256').update(canonicalJson(body), 'utf8').digest('hex');
    fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify({ ...body, manifest_sha256: digest }), 'utf8');
    const res = verifyEvidenceDir(dir);
    assert.equal(res.ok, false);
    assert.equal(res.error, 'INVALID_FILE_METADATA');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('verifyEvidenceDir detects tampered result.json', () => {
  const dir = makeEvidenceFixture();
  try {
    fs.writeFileSync(path.join(dir, 'result.json'), '{"ok":false}\n', 'utf8');
    const res = verifyEvidenceDir(dir);
    assert.equal(res.ok, false);
    assert.equal(res.error, 'FILE_TAMPERED');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('verifyEvidenceDir detects tampered manifest.json', () => {
  const dir = makeEvidenceFixture();
  try {
    const m = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8'));
    m.ok = false;
    fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify(m, null, 2), 'utf8');
    const res = verifyEvidenceDir(dir);
    assert.equal(res.ok, false);
    assert.equal(res.error, 'MANIFEST_TAMPERED');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('verifyEvidenceDir detects missing file', () => {
  const dir = makeEvidenceFixture();
  try {
    fs.unlinkSync(path.join(dir, 'run.json'));
    const res = verifyEvidenceDir(dir);
    assert.equal(res.ok, false);
    assert.equal(res.error, 'FILE_MISSING');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('verifyEvidenceDir detects undeclared extra file', () => {
  const dir = makeEvidenceFixture();
  try {
    fs.writeFileSync(path.join(dir, 'extra.txt'), 'sneaky', 'utf8');
    const res = verifyEvidenceDir(dir);
    assert.equal(res.ok, false);
    assert.equal(res.error, 'UNDECLARED_ENTRY');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

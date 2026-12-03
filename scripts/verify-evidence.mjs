#!/usr/bin/env node
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

function sha256(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function canonicalJson(value) {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map((v) => canonicalJson(v)).join(',')}]`;
  const keys = Object.keys(value).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalJson(value[k])}`).join(',')}}`;
}

function isSafeFilename(name) {
  if (typeof name !== 'string' || !name || name === '.' || name === '..' || name === 'manifest.json') return false;
  if (path.basename(name) !== name) return false;
  if (/[\\/:*?"<>|\x00-\x1f]/.test(name)) return false;
  return true;
}

export function verifyEvidenceDir(dir) {
  try {
    const resolved = path.resolve(dir);
    let dirStat;
    try {
      dirStat = fs.lstatSync(resolved);
    } catch {
      return { ok: false, error: 'DIR_MISSING', dir: resolved };
    }
    if (dirStat.isSymbolicLink() || !dirStat.isDirectory()) {
      return { ok: false, error: 'DIR_INVALID', dir: resolved };
    }

    const manifestPath = path.join(resolved, 'manifest.json');
    let mStat;
    try {
      mStat = fs.lstatSync(manifestPath);
    } catch {
      return { ok: false, error: 'MANIFEST_MISSING', dir: resolved };
    }
    if (mStat.isSymbolicLink() || !mStat.isFile()) {
      return { ok: false, error: 'MANIFEST_INVALID_FILE', dir: resolved };
    }

    let manifest;
    try {
      manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    } catch (err) {
      return { ok: false, error: 'MANIFEST_INVALID_JSON', detail: err.message };
    }

    if (
      !manifest ||
      typeof manifest !== 'object' ||
      Array.isArray(manifest) ||
      manifest.schema !== 'pai-cp-evidence-manifest/v1' ||
      typeof manifest.manifest_sha256 !== 'string' ||
      !/^[a-f0-9]{64}$/.test(manifest.manifest_sha256)
    ) {
      return { ok: false, error: 'MANIFEST_INVALID_SCHEMA' };
    }

    const { manifest_sha256: recordedDigest, ...body } = manifest;
    const expectedDigest = sha256(Buffer.from(canonicalJson(body), 'utf8'));
    if (expectedDigest !== recordedDigest) {
      return { ok: false, error: 'MANIFEST_TAMPERED', expected: expectedDigest, actual: recordedDigest };
    }

    if (!body.files || typeof body.files !== 'object' || Array.isArray(body.files)) {
      return { ok: false, error: 'MANIFEST_INVALID_FILES' };
    }
    const files = body.files;
    const fileNames = Object.keys(files);
    if (!fileNames.length || !Object.hasOwn(files, 'result.json')) {
      return { ok: false, error: 'INCOMPLETE_EVIDENCE' };
    }

    for (const name of fileNames) {
      if (!isSafeFilename(name)) {
        return { ok: false, error: 'INVALID_FILE_ENTRY', file: name };
      }
      const meta = files[name];
      if (
        !meta ||
        typeof meta !== 'object' ||
        Array.isArray(meta) ||
        !Number.isSafeInteger(meta.bytes) ||
        meta.bytes < 0 ||
        typeof meta.sha256 !== 'string' ||
        !/^[a-f0-9]{64}$/.test(meta.sha256)
      ) {
        return { ok: false, error: 'INVALID_FILE_METADATA', file: name };
      }

      const filePath = path.join(resolved, name);
      let fStat;
      try {
        fStat = fs.lstatSync(filePath);
      } catch {
        return { ok: false, error: 'FILE_MISSING', file: name };
      }
      if (fStat.isSymbolicLink() || !fStat.isFile()) {
        return { ok: false, error: 'FILE_INVALID_TYPE', file: name };
      }

      const buf = fs.readFileSync(filePath);
      const actualSha = sha256(buf);
      if (buf.length !== meta.bytes || actualSha !== meta.sha256) {
        return { ok: false, error: 'FILE_TAMPERED', file: name, expected: meta.sha256, actual: actualSha };
      }
    }

    for (const entry of fs.readdirSync(resolved, { withFileTypes: true })) {
      if (entry.name === 'manifest.json') continue;
      if (!Object.hasOwn(files, entry.name)) {
        return { ok: false, error: 'UNDECLARED_ENTRY', file: entry.name };
      }
    }

    try {
      const resultObj = JSON.parse(fs.readFileSync(path.join(resolved, 'result.json'), 'utf8'));
      if (Boolean(resultObj.ok) !== Boolean(body.ok)) {
        return { ok: false, error: 'RESULT_MISMATCH' };
      }
    } catch {
      return { ok: false, error: 'RESULT_INVALID_JSON' };
    }

    return {
      ok: true,
      runId: body.runId,
      resultOk: Boolean(body.ok),
      fileCount: fileNames.length,
      manifest_sha256: recordedDigest,
    };
  } catch (err) {
    return { ok: false, error: 'VERIFIER_IO_ERROR', detail: err.message };
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const target = process.argv[2];
  if (!target) {
    console.error(JSON.stringify({ ok: false, error: 'USAGE: node verify-evidence.mjs <evidence_dir>' }));
    process.exit(1);
  }
  const verdict = verifyEvidenceDir(target);
  console.log(JSON.stringify(verdict));
  process.exitCode = verdict.ok ? 0 : 1;
}

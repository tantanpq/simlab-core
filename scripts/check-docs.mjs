import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = (file) => readFileSync(path.join(root, file), 'utf8');
const templateDir = '.github/ISSUE_TEMPLATE/';

// Deliberately small YAML subset: two-space maps/lists, plain or JSON-quoted
// scalars, and JSON inline arrays. Reject unsupported syntax instead of guessing.
function parseYaml(source) {
  const lines = [];
  for (const line of source.split(/\r?\n/)) {
    if (/^\s*(#.*)?$/.test(line)) continue;
    assert(!line.includes('\t'), 'YAML tabs are unsupported');
    const indent = line.match(/^ */)[0].length;
    assert.equal(indent % 2, 0, 'YAML requires two-space indentation');
    const value = line.trim();
    if (/^- [\w-]+:/.test(value)) {
      lines.push({ indent, value: '-' }, { indent: indent + 2, value: value.slice(2) });
    } else lines.push({ indent, value });
  }
  function scalar(value) {
    if (/^(?:"|\[|true$|false$|\d+$)/.test(value)) return JSON.parse(value);
    assert(/^[\w][\w ./-]*$/.test(value), `Unsupported YAML scalar: ${value}`);
    return value;
  }
  let index = 0;
  function block(indent) {
    const list = /^-(?: |$)/.test(lines[index]?.value ?? '');
    const result = list ? [] : {};
    while (index < lines.length && lines[index].indent === indent) {
      const { value } = lines[index++];
      if (list) {
        assert(/^-(?: |$)/.test(value), 'Expected YAML list entry');
        result.push(value === '-' ? child() : scalar(value.slice(2)));
      } else {
        const match = value.match(/^([\w-]+):(?: (.+))?$/);
        assert(match, 'Expected YAML mapping entry');
        assert(!Object.hasOwn(result, match[1]), 'Duplicate YAML key');
        result[match[1]] = match[2] === undefined ? child() : scalar(match[2]);
      }
    }
    return result;

    function child() {
      assert.equal(lines[index]?.indent, indent + 2, 'Expected nested YAML value');
      return block(indent + 2);
    }
  }
  assert(lines.length > 0, 'Empty YAML');
  assert.equal(lines[0].indent, 0);
  const result = block(0);
  assert.equal(index, lines.length, 'Unexpected YAML indentation');
  return result;
}

function form(file) {
  const result = parseYaml(read(templateDir + file));
  assert.equal(typeof result.name, 'string');
  assert.equal(typeof result.description, 'string');
  assert(Array.isArray(result.body) && result.body.length > 0);
  const ids = new Set();
  for (const field of result.body) {
    assert(['markdown', 'input', 'textarea', 'dropdown', 'checkboxes'].includes(field.type));
    assert(field.attributes && typeof field.attributes === 'object');
    if (field.type === 'markdown') {
      assert.equal(typeof field.attributes.value, 'string');
      continue;
    }
    assert.match(field.id, /^[a-z][a-z0-9-]*$/);
    assert(!ids.has(field.id), 'Duplicate form ID');
    ids.add(field.id);
    assert.equal(typeof field.attributes.label, 'string');
    if (field.type === 'checkboxes' || field.type === 'dropdown') {
      assert(Array.isArray(field.attributes.options) && field.attributes.options.length > 0);
    }
    if (field.type !== 'checkboxes') assert.equal(typeof field.validations?.required, 'boolean');
  }
  return result;
}

test('issue forms and private routing have valid structures', () => {
  const feedback = form('feedback-return.yml');
  assert.equal(feedback.name, 'Beta Feedback');
  assert.deepEqual(feedback.labels, ['beta-feedback']);
  form('bug-report.yml');
  const config = parseYaml(read(templateDir + 'config.yml'));
  assert.equal(config.blank_issues_enabled, false);
  assert.equal(config.contact_links.length, 1);
  const privateRoute = new URL(config.contact_links[0].url);
  assert.equal(privateRoute.protocol, 'https:');
  assert.equal(privateRoute.hostname, 'github.com');
  assert.match(privateRoute.pathname, /^\/[^/]+\/[^/]+\/blob\/main\/FEEDBACK\.md$/);
  assert.match(read('FEEDBACK.md'), /return this file to us directly/);
  assert.match(read('README.md'), /\]\(\/issues\/new\?template=feedback-return\.yml\)/);
});

test('BETA 4.2 content maps to required fields; attempt evidence stays optional', () => {
  const beta = read('BETA.md');
  const section = beta.match(/### 4\.2 [^\n]+\n([\s\S]*?)(?=\n### )/)?.[1];
  assert(section, 'Missing BETA 4.2');
  const items = [...section.matchAll(/^(\d)\. \*\*(.*?)\*\*([\s\S]*?)(?=^\d\. |$(?![\s\S]))/gm)];
  assert.equal(items.length, 5, 'Review the form mapping when BETA 4.2 changes');
  const contracts = [
    ['What you ran it on.', {
      'work-kind': ['kind of work'],
      'file-types': ['file types'],
      'artifact-count': ['artifact count'],
      'total-size': ['rough total size'],
      'beyond-outputs': ['beyond final outputs'],
    }],
    ['Which checks you declared.', {
      'json-equals': ['JSON equals'],
      'json-includes': ['JSON includes'],
      'json-array-find': ['JSON array-find'],
      'text-includes': ['text includes'],
      'hash-equals': ['hash equals'],
      verdicts: ['verdict string', 'quoted', 'not paraphrased'],
    }],
    ['What failed, confused, or misled.', {
      failures: ['passed', 'rejected', 'unclear', 'no failure observed'],
    }],
    ['One check you wished existed.', {
      'wished-check': ['failure class', 'candidate check'],
    }],
  ];
  const feedback = form('feedback-return.yml');
  const fields = new Map(feedback.body.map((field) => [field.id, field]));
  const requiredIds = [];
  contracts.forEach(([heading, requirements], index) => {
    assert.equal(items[index][2], heading, 'BETA 4.2 headings changed; review mapping');
    const requirementText = items[index][0].replaceAll('**', '').replace(/\s+/g, ' ').toLowerCase();
    for (const [id, prompts] of Object.entries(requirements)) {
      const field = fields.get(id);
      assert(field, `A4.2 item ${index + 1}: missing ${id}`);
      assert.equal(field.validations?.required, true, `${id} must be required`);
      const prompt = `${field.attributes.label} ${field.attributes.description ?? ''}`.toLowerCase();
      for (const phrase of prompts) assert(prompt.includes(phrase.toLowerCase()), `${id}: missing prompt ${phrase}`);
      // Each field's primary concept must still appear in the authoritative item.
      assert(requirementText.includes(prompts[0].toLowerCase()), `BETA changed: review ${id}`);
      if (id.endsWith('equals') || ['json-includes', 'json-array-find', 'text-includes'].includes(id)) {
        assert.match(prompt, /count/);
        assert.match(prompt, /0/);
      }
      requiredIds.push(id);
    }
  });
  assert.match(items[4][2], /^\(Optional\) Attempt evidence\./);
  assert.equal(fields.get('attempt-hashes')?.validations.required, false);
  assert.match(fields.get('attempt-hashes').attributes.description, /hashes alone.*no files/i);
  const privacy = fields.get('shape-only');
  assert.equal(privacy?.type, 'checkboxes');
  assert.equal(privacy.attributes.options.length, 1);
  assert.equal(privacy.attributes.options[0].required, true);
  assert.match(privacy.attributes.options[0].label, /no bundle contents or confidential data/i);
  assert.deepEqual(feedback.body.filter((field) => field.validations?.required).map((field) => field.id).sort(), requiredIds.sort());
});

function anchors(markdown) {
  const seen = new Map();
  const result = new Set();
  let fenced = false;
  for (const line of markdown.split(/\r?\n/)) {
    if (/^\s*(```|~~~)/.test(line)) { fenced = !fenced; continue; }
    if (fenced) continue;
    const heading = line.match(/^#{1,6}\s+(.+?)(?:\s+#+)?$/)?.[1];
    if (!heading) continue;
    const slug = heading.toLowerCase().replace(/[^\p{L}\p{N}_\-\s]/gu, '').replace(/\s/g, '-');
    const count = seen.get(slug) ?? 0;
    result.add(count ? `${slug}-${count}` : slug);
    seen.set(slug, count + 1);
  }
  for (const match of markdown.matchAll(/\b(?:id|name)=["']([^"']+)["']/g)) result.add(match[1]);
  return result;
}

test('relative links in README, BETA and FEEDBACK resolve to files and anchors', () => {
  let checked = 0;
  for (const file of ['README.md', 'BETA.md', 'FEEDBACK.md']) {
    const markdown = read(file).replace(/^\s*(```|~~~)[\s\S]*?^\s*\1[^\n]*$/gm, '');
    const references = new Map([...markdown.matchAll(/^\s*\[([^\]]+)\]:\s*<?([^\s>]+)>?/gm)].map((m) => [m[1].toLowerCase(), m[2]]));
    const links = [...markdown.matchAll(/!?\[[^\]\n]*\]\(\s*<?([^\s)>]+)>?(?:\s+["'][^\n]*?["'])?\s*\)/g)].map((m) => m[1]);
    for (const match of markdown.matchAll(/!?\[([^\]\n]+)\](?:\[([^\]\n]*)\])?(?![\[( :])/g)) {
      const key = (match[2] || match[1]).toLowerCase();
      if (match[2] !== undefined) assert(references.has(key), `${file}: undefined reference ${key}`);
      if (references.has(key)) links.push(references.get(key));
    }
    links.push(...references.values());
    for (const link of links) {
      if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(link)) continue;
      if (link.startsWith('/issues/new?')) {
        const url = new URL(link, 'https://example.invalid');
        const template = url.searchParams.get('template');
        assert(template && !template.includes('/') && !template.includes('\\'), 'Invalid issue template link');
        assert(existsSync(path.join(root, templateDir, template)), `${file}: missing issue template`);
      } else {
        const [target, fragment] = link.split('#');
        const localPath = decodeURIComponent(target.split('?')[0]);
        const resolved = localPath ? path.resolve(root, path.dirname(file), localPath.replace(/^\//, '')) : path.join(root, file);
        assert(!path.relative(root, resolved).startsWith('..'), `${file}: link escapes repository`);
        assert(existsSync(resolved) && statSync(resolved).isFile(), `${file}: missing link target ${link}`);
        if (fragment) assert(anchors(readFileSync(resolved, 'utf8')).has(decodeURIComponent(fragment)), `${file}: missing anchor ${link}`);
      }
      checked++;
    }
  }
  assert(checked > 0, 'No relative documentation links checked');
});

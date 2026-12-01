const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { extractSection } = require('../scripts/release-notes.cjs');

const root = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

test('local documentation links resolve and the package version has release notes', () => {
  const docs = [
    'README.md',
    ...fs
      .readdirSync(path.join(root, 'docs'))
      .filter((name) => name.endsWith('.md'))
      .map((name) => `docs/${name}`),
  ];
  for (const doc of docs) {
    for (const [, target] of read(doc).matchAll(/\]\((\.\.?\/[^)#\s]+)(?:#[^)]*)?\)/g)) {
      assert.ok(
        fs.statSync(path.join(root, path.dirname(doc), target)).isFile(),
        `Missing link in ${doc}: ${target}`,
      );
    }
  }
  const { version, scripts } = JSON.parse(read('package.json'));
  assert.ok(extractSection(read('CHANGELOG.md'), version));
  for (const [, script] of read('docs/publishing.md').matchAll(/npm run ([\w:-]+)/g)) {
    assert.ok(Object.hasOwn(scripts, script), `Unrecognized documented script ${script}`);
  }
});

test('documents every shipped mission and the three artifact forms', () => {
  const curriculum = read('docs/curriculum.md');
  const actual = [
    ...curriculum.matchAll(/\|\s*`([JS]-(?:self|manage|others|relate|decide)-[1-4])`\s*\|/g),
  ]
    .map(([, id]) => id)
    .sort();
  const expected = [];
  for (const band of ['junior', 'senior']) {
    for (const area of ['self', 'manage', 'others', 'relate', 'decide']) {
      for (const [, id] of read(`src/content/${band}/${area}.ts`).matchAll(/^ {4}id: '([^']+)',/gm))
        expected.push(id);
    }
  }
  assert.equal(actual.length, 40);
  assert.deepEqual(actual, expected.sort());
  for (const suffix of ['x64-portable.exe', 'web.zip', 'offline.html']) {
    assert.ok(read('README.md').includes(`HeartTalk-Town-<版本>-${suffix}`));
  }
});

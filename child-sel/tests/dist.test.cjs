const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { createHash } = require('node:crypto');
const path = require('node:path');

const read = (...names) => readFileSync(path.join(__dirname, '..', ...names), 'utf8');

test('web assets declare a restrictive CSP and include a relative offline cache', () => {
  const index = read('dist', 'index.html');
  assert.match(
    index,
    /<head>\s*<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; media-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'"/,
  );
  assert.match(index, /href="\.\/manifest.webmanifest"/);
  assert.equal(JSON.parse(read('dist', 'manifest.webmanifest')).name, '心语小镇 HeartTalk Town');
  assert.match(read('dist', 'sw.js'), /index\.html/);
});

test('the offline document has no remote tags and its inline script matches the CSP hash', () => {
  const index = read('dist-single', 'index.html');
  assert.doesNotMatch(index, /<(?:script|link)\b[^>]*\b(?:src|href)\s*=/i);
  const scripts = [...index.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)];
  assert.equal(scripts.length, 1);
  const hash = createHash('sha256').update(scripts[0][1].replace(/\r\n?/g, '\n')).digest('base64');
  assert.ok(index.includes(`script-src 'sha256-${hash}'`));
});

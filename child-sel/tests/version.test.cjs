const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { resolveVersion } = require('../scripts/version.cjs');
const { prepareReleasePlan } = require('../scripts/release.cjs');

test('GitVersion ignores another app tag and resolves a planned release on the exact commit', (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'hearttalk-version-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const project = path.join(root, 'child-sel');
  const source = path.join(__dirname, '..');
  fs.mkdirSync(path.join(project, '.config'), { recursive: true });
  for (const artifact of ['GitVersion.yml', path.join('.config', 'dotnet-tools.json')]) {
    fs.copyFileSync(path.join(source, artifact), path.join(project, artifact));
  }
  const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
  git('init', '-b', 'main');
  git('config', 'user.name', 'Test');
  git('config', 'user.email', 'test@example.invalid');
  git('config', 'commit.gpgsign', 'false');
  git('add', '.');
  git('commit', '-m', 'Initial version configuration');
  git('tag', 'children-social-emotional-learning-v9.9.9');
  const before = git('rev-parse', 'HEAD');
  execFileSync('dotnet', ['tool', 'restore'], { cwd: project, encoding: 'utf8' });
  assert.notEqual(resolveVersion(project).SemVer, '9.9.9');
  fs.writeFileSync(path.join(project, 'package.json'), '{"version":"1.0.0"}\n');
  git('add', '.');
  git('commit', '-m', 'Introduce child-sel');
  const sha = git('rev-parse', 'HEAD');
  const env = {
    ...process.env,
    CHILD_SEL_BEFORE_SHA: before,
    GITHUB_EVENT_NAME: 'push',
    GITHUB_REF: 'refs/heads/main',
    GITHUB_SHA: sha,
  };
  assert.deepEqual(prepareReleasePlan(project, env), { publish: true, tag: 'child-sel-v1.0.0' });
  assert.equal(resolveVersion(project).SemVer, '1.0.0');
  assert.equal(resolveVersion(project).Sha, sha);
});

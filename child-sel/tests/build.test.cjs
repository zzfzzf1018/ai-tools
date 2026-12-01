const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { inflateRawSync } = require('node:zlib');
const { createHash } = require('node:crypto');
const { parse } = require('yaml');
const { parseTarget, checkEnvironment, runBuild } = require('../scripts/build.cjs');
const {
  planRelease,
  validateRelease,
  assetNames,
  prepareAssets,
} = require('../scripts/release.cjs');
const { extractSection } = require('../scripts/release-notes.cjs');

const sha = 'a'.repeat(40);
const push = { name: 'push', ref: 'refs/heads/main', sha };

function workspace(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'hearttalk-build-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  return root;
}

test('only an increased stable version on a main push plans a release', () => {
  assert.deepEqual(planRelease('1.0.0', null, push), { publish: true, tag: 'child-sel-v1.0.0' });
  assert.equal(planRelease('1.0.1', '1.0.0', push).publish, true);
  assert.equal(planRelease('1.0.0', '1.0.0', push).publish, false);
  assert.equal(planRelease('1.0.1', '1.0.0', { ...push, name: 'pull_request' }).publish, false);
  assert.throws(() => planRelease('1.0.0', '1.0.1', push), /increase/);
  assert.throws(() => planRelease('1.0.1-rc.1', '1.0.0', push), /stable SemVer/);
  for (const tag of ['other-v1.0.0', 'child-sel-v01.0.0', 'child-sel-v65536.0.0']) {
    assert.throws(() =>
      validateRelease({ SemVer: '1.0.0', Sha: sha, UncommittedChanges: 0 }, tag, sha),
    );
  }
  assert.throws(
    () =>
      validateRelease(
        { SemVer: '1.0.0', Sha: sha, UncommittedChanges: 1 },
        'child-sel-v1.0.0',
        sha,
      ),
    /clean worktree/,
  );
});

test('all build packages nested web assets, standalone HTML, and the specified Windows version', (t) => {
  const root = workspace(t);
  const pkg = { version: '1.0.0', dependencies: { react: '1.2.3' } };
  fs.writeFileSync(path.join(root, 'package.json'), JSON.stringify(pkg));
  fs.writeFileSync(path.join(root, 'package-lock.json'), JSON.stringify({ packages: { '': pkg } }));
  const calls = [];
  const names = assetNames('1.0.0');
  runBuild('all', {
    root,
    platform: 'win32',
    nodeVersion: '24.0.0',
    resolveVersion: () => ({ SemVer: '1.0.0' }),
    log: () => {},
    execute(command, args, { env }) {
      assert.equal(command, 'npm');
      assert.equal(env.APP_VERSION, '1.0.0');
      calls.push(args.join(' '));
      if (args.includes('build')) {
        fs.mkdirSync(path.join(root, 'dist', 'assets'), { recursive: true });
        fs.writeFileSync(path.join(root, 'dist', 'assets', 'script.js'), 'hello'.repeat(50));
      } else if (args.includes('build:single-dist')) {
        fs.mkdirSync(path.join(root, 'dist-single'));
        fs.writeFileSync(path.join(root, 'dist-single', 'index.html'), 'offline');
      } else if (args.includes('electron-builder')) {
        fs.mkdirSync(path.join(root, 'release', 'win-unpacked'));
        fs.writeFileSync(
          path.join(root, 'release', 'win-unpacked', 'HeartTalk Town.exe'),
          'unpacked',
        );
        fs.writeFileSync(path.join(root, 'release', names.windows), 'desktop');
      }
    },
  });
  assert.match(calls[0], /^ci /);
  assert.match(calls.at(-1), /-c\.extraMetadata\.version=1\.0\.0/);
  assert.equal(fs.readFileSync(path.join(root, 'release', names.single), 'utf8'), 'offline');
  const zip = fs.readFileSync(path.join(root, 'release', names.web));
  assert.equal(zip.readUInt32LE(0), 0x04034b50);
  const nameLength = zip.readUInt16LE(26);
  assert.equal(zip.subarray(30, 30 + nameLength).toString(), 'assets/script.js');
  assert.equal(
    inflateRawSync(
      zip.subarray(30 + nameLength, 30 + nameLength + zip.readUInt32LE(18)),
    ).toString(),
    'hello'.repeat(50),
  );
  const assets = prepareAssets(root, { SemVer: '1.0.0', Sha: sha, FullSemVer: '1.0.0' });
  const sums = fs.readFileSync(path.join(root, 'release-assets', 'SHA256SUMS.txt'), 'utf8');
  for (const { filename } of assets) {
    const bytes = fs.readFileSync(path.join(root, 'release-assets', filename));
    assert.ok(sums.includes(`${createHash('sha256').update(bytes).digest('hex')}  ${filename}`));
  }
  assert.equal(fs.existsSync(path.join(root, '.build.lock')), false);
});

test('invalid build targets, operating system and runtime fail fast', () => {
  assert.throws(() => parseTarget(['other']), /Usage/);
  assert.throws(() => checkEnvironment('all', 'linux', '24.0.0'), /requires Windows/);
  assert.throws(() => checkEnvironment('web', 'linux', '20.0.0'), /Node.js/);
  assert.equal(parseTarget([]), 'all');
});

test('extracts only the requested changelog release', () => {
  const changelog = '# Changelog\n\n## [1.1.0] - today\nNew\n\n## 1.0.0\nFirst\n';
  assert.equal(extractSection(changelog, '1.0.0'), 'First');
  assert.equal(extractSection(changelog, '1.1.0'), 'New');
  assert.equal(extractSection(changelog, '0.0.1'), null);
});

test('workflow verifies PRs without write access and only publishes from main', () => {
  const workflow = parse(
    fs.readFileSync(
      path.join(__dirname, '..', '..', '.github', 'workflows', 'child-sel-release.yml'),
      'utf8',
    ),
  );
  assert.deepEqual(Object.keys(workflow.on), ['push', 'pull_request']);
  for (const trigger of Object.values(workflow.on)) {
    assert.deepEqual(trigger.branches, ['main']);
    assert.deepEqual(trigger.paths, ['child-sel/**', '.github/workflows/child-sel-release.yml']);
  }
  assert.equal(workflow.permissions.contents, 'read');
  assert.equal(workflow.jobs.verify.defaults.run['working-directory'], 'child-sel');
  assert.equal(
    workflow.jobs.publish.if,
    "github.event_name == 'push' && github.ref == 'refs/heads/main' && needs.verify.outputs.publish == 'true'",
  );
  for (const { steps } of Object.values(workflow.jobs)) {
    for (const { uses } of steps) if (uses) assert.match(uses, /^actions\/[\w-]+@[0-9a-f]{40}$/);
  }
});

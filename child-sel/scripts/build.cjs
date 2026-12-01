const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { isDeepStrictEqual } = require('node:util');
const semver = require('semver');
const { assetNames } = require('./release.cjs');
const { resolveVersion: versionAt } = require('./version.cjs');
const { zipDirectory } = require('./zip.cjs');

const ROOT = path.resolve(__dirname, '..');
const TARGETS = ['all', 'web', 'single', 'windows'];

function parseTarget(args) {
  const [target = 'all'] = args;
  if (args.length > 1 || !TARGETS.includes(target)) {
    throw new Error('Usage: node scripts/build.cjs [all|web|single|windows]');
  }
  return target;
}

function checkEnvironment(target, platform, nodeVersion) {
  if (!semver.satisfies(nodeVersion, '^22.12.0 || ^24.0.0 || >=26.0.0')) {
    throw new Error('Install Node.js 22.12+, 24 LTS or 26+.');
  }
  if ((target === 'windows' || target === 'all') && platform !== 'win32') {
    throw new Error(
      'The Windows portable target requires Windows. Use web or single on this platform.',
    );
  }
}

function execute(command, args, { cwd, env }) {
  // npm.cmd is a batch wrapper on Windows and needs cmd.exe.
  const windowsNpm = process.platform === 'win32' && command === 'npm';
  const result = windowsNpm
    ? spawnSync(process.env.ComSpec || 'cmd.exe', ['/d', '/c', 'npm.cmd', ...args], {
        cwd,
        env,
        stdio: 'inherit',
      })
    : spawnSync(command, args, { cwd, env, stdio: 'inherit' });
  if (result.error || result.status !== 0) {
    throw new Error(
      `${command} ${args.join(' ')} failed: ${result.error?.message ?? result.status}`,
    );
  }
}

function runBuild(
  target,
  {
    root = ROOT,
    execute: run = execute,
    resolveVersion = versionAt,
    log = console.log,
    platform = process.platform,
    nodeVersion = process.version,
  } = {},
) {
  checkEnvironment(target, platform, nodeVersion);
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  const lock = JSON.parse(fs.readFileSync(path.join(root, 'package-lock.json'), 'utf8')).packages[
    ''
  ];
  if (
    lock.version !== pkg.version ||
    !isDeepStrictEqual(lock.dependencies, pkg.dependencies) ||
    !isDeepStrictEqual(lock.devDependencies, pkg.devDependencies)
  ) {
    throw new Error(
      'package-lock.json is out of sync. Run npm install and commit the updated lockfile.',
    );
  }
  const lockPath = path.join(root, '.build.lock');
  const handle = fs.openSync(lockPath, 'wx');
  try {
    const version = resolveVersion(root).SemVer;
    if (!semver.valid(version)) throw new Error('GitVersion returned an invalid version.');
    const names = assetNames(version);
    const env = { ...process.env, APP_VERSION: version };
    const options = { cwd: root, env };
    run('npm', ['ci', '--no-audit', '--no-fund'], options);
    for (const folder of ['dist', 'dist-single', 'release']) {
      fs.rmSync(path.join(root, folder), { recursive: true, force: true });
    }
    const release = path.join(root, 'release');
    fs.mkdirSync(release);
    const windows = target === 'all' || target === 'windows';
    const web = target === 'all' || target === 'web';
    if (web || windows) run('npm', ['run', 'build'], options);
    if (web) zipDirectory(path.join(root, 'dist'), path.join(release, names.web));
    if (target === 'all' || target === 'single') {
      run('npm', ['run', 'build:single-dist'], options);
      fs.copyFileSync(
        path.join(root, 'dist-single', 'index.html'),
        path.join(release, names.single),
      );
    }
    if (windows) {
      run('npm', ['run', 'desktop:runtime'], options);
      run(
        'npm',
        [
          'exec',
          '--',
          'electron-builder',
          '--win',
          'portable',
          '--x64',
          '--publish',
          'never',
          `-c.extraMetadata.version=${version}`,
        ],
        options,
      );
      for (const file of [names.windows, path.join('win-unpacked', 'HeartTalk Town.exe')]) {
        if (!fs.statSync(path.join(release, file)).size)
          throw new Error(`Missing or empty Windows executable: ${file}`);
      }
    }
    log(`HeartTalk Town ${version}: ${release}`);
  } finally {
    fs.closeSync(handle);
    fs.unlinkSync(lockPath);
  }
}

if (require.main === module) {
  try {
    runBuild(parseTarget(process.argv.slice(2)));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
module.exports = { parseTarget, checkEnvironment, runBuild };

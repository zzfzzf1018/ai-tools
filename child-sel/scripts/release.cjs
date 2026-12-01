const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');
const semver = require('semver');
const { resolveVersion } = require('./version.cjs');

const ROOT = path.resolve(__dirname, '..');
const SHA = /^[a-f0-9]{40}$/i;
const TAG = /^child-sel-v(\d+\.\d+\.\d+)$/;

function validateRelease(version, tag, sha) {
  const match = TAG.exec(tag);
  if (!match || semver.valid(match[1]) !== match[1]) {
    throw new Error('Release tag must be child-sel-vX.Y.Z (stable SemVer).');
  }
  if (match[1].split('.').some((value) => Number(value) > 65535)) {
    throw new Error('Windows version components must not exceed 65535.');
  }
  if (!SHA.test(sha) || version.SemVer !== match[1] || version.Sha !== sha) {
    throw new Error('The tag, GitVersion and checked-out commit do not match.');
  }
  if (version.UncommittedChanges !== 0) throw new Error('A release requires a clean worktree.');
  return match[1];
}

function planRelease(current, previous, event) {
  if (event.name !== 'push' || event.ref !== 'refs/heads/main' || current === previous) {
    return { publish: false, tag: '' };
  }
  const tag = `child-sel-v${current}`;
  validateRelease({ SemVer: current, Sha: event.sha, UncommittedChanges: 0 }, tag, event.sha);
  if (previous !== null && (!semver.valid(previous) || !semver.gt(current, previous))) {
    throw new Error('Release version must increase.');
  }
  return { publish: true, tag };
}

function prepareReleasePlan(root, env) {
  const event = { name: env.GITHUB_EVENT_NAME, ref: env.GITHUB_REF, sha: env.GITHUB_SHA };
  if (event.name !== 'push' || event.ref !== 'refs/heads/main') return { publish: false, tag: '' };
  const before = env.CHILD_SEL_BEFORE_SHA;
  if (!SHA.test(before || '')) throw new Error('CHILD_SEL_BEFORE_SHA is required on a main push.');
  const git = (...args) => execFileSync('git', args, { cwd: root, env, encoding: 'utf8' }).trim();
  if (git('rev-parse', 'HEAD') !== event.sha)
    throw new Error('Check out the pushed commit before planning a release.');
  const filename = `${git('rev-parse', '--show-prefix')}package.json`;
  const current = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')).version;
  const previous =
    !/^0{40}$/.test(before) && git('ls-tree', '--full-tree', before, '--', filename)
      ? JSON.parse(git('show', `${before}:${filename}`)).version
      : null;
  const plan = planRelease(current, previous, event);
  if (plan.publish) {
    if (git('status', '--porcelain')) throw new Error('A release requires a clean worktree.');
    if (git('tag', '--list', plan.tag)) throw new Error(`Release tag ${plan.tag} already exists.`);
    git(
      '-c',
      'user.name=github-actions[bot]',
      '-c',
      'user.email=41898282+github-actions[bot]@users.noreply.github.com',
      '-c',
      'tag.gpgsign=false',
      'tag',
      '-a',
      plan.tag,
      '-m',
      `HeartTalk Town ${current}`,
      event.sha,
    );
    validateRelease(resolveVersion(root, { env }), plan.tag, event.sha);
  }
  return plan;
}

function assetNames(version) {
  return {
    web: `HeartTalk-Town-${version}-web.zip`,
    single: `HeartTalk-Town-${version}-offline.html`,
    windows: `HeartTalk-Town-${version}-x64-portable.exe`,
  };
}

function prepareAssets(root, version) {
  if (!semver.valid(version.SemVer) || !SHA.test(version.Sha || ''))
    throw new Error('Invalid release version or SHA.');
  const destination = path.join(root, 'release-assets');
  fs.mkdirSync(destination, { recursive: true });
  const assets = Object.values(assetNames(version.SemVer)).map((filename) => {
    const bytes = fs.readFileSync(path.join(root, 'release', filename));
    if (!bytes.length) throw new Error(`Empty release asset: ${filename}`);
    fs.writeFileSync(path.join(destination, filename), bytes);
    return {
      filename,
      bytes: bytes.length,
      sha256: createHash('sha256').update(bytes).digest('hex'),
    };
  });
  fs.writeFileSync(
    path.join(destination, 'SHA256SUMS.txt'),
    assets.map(({ filename, sha256 }) => `${sha256}  ${filename}\n`).join(''),
  );
  fs.writeFileSync(
    path.join(destination, 'release.json'),
    `${JSON.stringify(
      {
        version: version.SemVer,
        fullVersion: version.FullSemVer,
        commit: version.Sha,
        assets,
      },
      null,
      2,
    )}\n`,
  );
  return assets;
}

function output(values) {
  if (process.env.GITHUB_OUTPUT) {
    fs.appendFileSync(
      process.env.GITHUB_OUTPUT,
      Object.entries(values)
        .map(([name, value]) => `${name}=${value}\n`)
        .join(''),
    );
  }
  console.log(values);
}

if (require.main === module) {
  try {
    const mode = process.argv[2];
    if (mode === 'plan') output(prepareReleasePlan(ROOT, process.env));
    else if (mode === 'version') output({ version: resolveVersion(ROOT).SemVer });
    else if (mode === 'prepare') {
      const version = resolveVersion(ROOT);
      if (process.env.RELEASE_VERSION && process.env.RELEASE_VERSION !== version.SemVer) {
        throw new Error('Build version changed before preparing release assets.');
      }
      prepareAssets(ROOT, version);
    } else throw new Error('Usage: node scripts/release.cjs plan|version|prepare');
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
module.exports = { assetNames, validateRelease, planRelease, prepareReleasePlan, prepareAssets };

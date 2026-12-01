const path = require('node:path');
const { spawnSync } = require('node:child_process');

function resolveVersion(root, { env = process.env } = {}) {
  const head = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8', env });
  if (head.error || head.status !== 0)
    throw new Error('GitVersion requires a full checkout with commits and tags.');
  const sha = head.stdout.trim();
  const result = spawnSync(
    'dotnet',
    [
      'tool',
      'run',
      'dotnet-gitversion',
      '--',
      '/output',
      'json',
      '/config',
      path.join(root, 'GitVersion.yml'),
      '/c',
      sha,
      '/nofetch',
      '/nonormalize',
      '/nocache',
      '/verbosity',
      'quiet',
    ],
    { cwd: root, encoding: 'utf8', env },
  );
  if (result.error || result.status !== 0) {
    throw new Error(
      `GitVersion failed. Install .NET SDK 8 and run dotnet tool restore. ${result.error?.message || result.stderr || result.stdout}`,
    );
  }
  const version = JSON.parse(result.stdout.replace(/^\uFEFF/, ''));
  if (!/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(version.SemVer || '') || version.Sha !== sha) {
    throw new Error('GitVersion did not return valid SemVer for the checked-out HEAD.');
  }
  return version;
}

if (require.main === module) {
  try {
    console.log(JSON.stringify(resolveVersion(path.resolve(__dirname, '..')), null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
module.exports = { resolveVersion };

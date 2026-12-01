const { readFileSync, writeFileSync } = require('node:fs');
const path = require('node:path');
const { assetNames } = require('./release.cjs');

function extractSection(source, version) {
  const sections = source
    .replace(/\r\n/g, '\n')
    .split(/^##\s+/m)
    .slice(1);
  for (const section of sections) {
    const [title, ...lines] = section.split('\n');
    const token = title.match(/^\[([^\]]+)\]|^(\S+)/);
    if ((token?.[1] ?? token?.[2]) === version) return lines.join('\n').trim() || null;
  }
  return null;
}

if (require.main === module) {
  const [version, out] = process.argv.slice(2);
  if (!/^\d+\.\d+\.\d+$/.test(version || '') || !out)
    throw new Error('Usage: release-notes.cjs X.Y.Z output.md');
  const source = readFileSync(path.join(__dirname, '..', 'CHANGELOG.md'), 'utf8');
  const notes = extractSection(source, version);
  if (!notes) throw new Error(`CHANGELOG.md has no notes for ${version}`);
  const files = assetNames(version);
  writeFileSync(
    out,
    `心语小镇是给 7–12 岁儿童的社会情绪学习应用。\n\n${notes}\n\n### 下载\n\n- Windows x64 便携版：\`${files.windows}\`\n- Web 部署包：\`${files.web}\`\n- 浏览器离线单文件：\`${files.single}\`\n`,
  );
}

module.exports = { extractSection };

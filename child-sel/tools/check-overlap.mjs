// 检查本项目内容与心晴岛（children-social-emotional-learning）是否有 ≥12 个汉字的相同片段。
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HAN = /\p{Script=Han}/u;
const STRING_LITERAL = /'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`/g;

export function hanOnly(text) {
  return Array.from(text)
    .filter((character) => HAN.test(character))
    .join('');
}

export function gramSet(texts, minRun = 12) {
  const grams = new Set();
  for (const text of texts) {
    const characters = Array.from(hanOnly(text));
    for (let index = 0; index + minRun <= characters.length; index += 1) {
      grams.add(characters.slice(index, index + minRun).join(''));
    }
  }
  return grams;
}

export function overlapsWith(text, grams, minRun = 12) {
  const characters = Array.from(hanOnly(text));
  const covered = new Array(characters.length).fill(false);
  for (let index = 0; index + minRun <= characters.length; index += 1) {
    if (grams.has(characters.slice(index, index + minRun).join(''))) {
      for (let offset = index; offset < index + minRun; offset += 1) covered[offset] = true;
    }
  }
  const runs = [];
  let current = '';
  characters.forEach((character, index) => {
    if (covered[index]) current += character;
    else if (current) {
      runs.push(current);
      current = '';
    }
  });
  if (current) runs.push(current);
  return runs;
}

export function findOverlaps(ours, theirs, minRun = 12) {
  return overlapsWith(ours, gramSet([theirs], minRun), minRun);
}

export function extractStrings(source) {
  return (source.match(STRING_LITERAL) ?? []).map((literal) => literal.slice(1, -1));
}

function contentFiles(directory) {
  const files = [];
  for (const entry of readdirSync(directory)) {
    const full = path.join(directory, entry);
    if (statSync(full).isDirectory()) files.push(...contentFiles(full));
    else if (entry.endsWith('.ts') && !entry.endsWith('.test.ts')) files.push(full);
  }
  return files;
}

function main() {
  const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const sibling = path.resolve(
    projectRoot,
    '..',
    'children-social-emotional-learning',
    'src',
    'data',
    'curriculum.js',
  );
  if (!existsSync(sibling)) {
    console.log('content:overlap skipped: 未找到心晴岛课程文件（独立仓库中可忽略）');
    return;
  }
  const grams = gramSet(extractStrings(readFileSync(sibling, 'utf8')));
  const findings = [];
  for (const file of contentFiles(path.join(projectRoot, 'src', 'content'))) {
    for (const text of extractStrings(readFileSync(file, 'utf8'))) {
      for (const run of overlapsWith(text, grams)) {
        findings.push(`${path.relative(projectRoot, file)}: ${run}`);
      }
    }
  }
  console.log(`${findings.length} overlaps`);
  if (findings.length) {
    for (const finding of findings) console.log(`  ${finding}`);
    process.exitCode = 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();

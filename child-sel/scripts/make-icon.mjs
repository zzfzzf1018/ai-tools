import { mkdir, readFile, copyFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const build = new URL('../build/', import.meta.url);
const svg = await readFile(new URL('../public/icon.svg', import.meta.url), 'utf8');
await mkdir(build, { recursive: true });
const browser = await chromium.launch(
  process.env.PLAYWRIGHT_CHANNEL ? { channel: process.env.PLAYWRIGHT_CHANNEL } : {},
);
try {
  const page = await browser.newPage({
    viewport: { width: 512, height: 512 },
    deviceScaleFactor: 1,
  });
  await page.setContent(`<style>html,body{margin:0}</style>${svg}`);
  const png = new URL('icon.png', build);
  await page.screenshot({ path: fileURLToPath(png), omitBackground: true });
  await copyFile(png, new URL('../public/icon-512.png', import.meta.url));
} finally {
  await browser.close();
}

import { resolve } from 'node:path';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { expect, test, type Page } from '@playwright/test';

async function createChild(page: Page, age = 8) {
  await page.getByLabel('你的名字或昵称').fill('小雨');
  await page.getByRole('button', { name: `${age} 岁` }).click();
  await page.getByRole('button', { name: '进入小镇' }).click();
}

async function checkIn(page: Page, withoutSpeech = false) {
  await page.getByRole('link', { name: '记一记心情' }).click();
  if (withoutSpeech) await expect(page.getByRole('button', { name: '听心情选项' })).toBeDisabled();
  await page.getByRole('button', { name: '难过', exact: true }).click();
  await page.getByRole('button', { name: /^大：/ }).click();
  await page.getByRole('button', { name: '跳过' }).click();
  await page.getByRole('button', { name: '学校' }).click();
  await page.getByRole('button', { name: '下一步' }).click();
  await expect(page.getByRole('link', { name: '去求助站' })).toBeVisible();
  await page.getByRole('button', { name: '完成', exact: true }).click();
  await expect(page.getByText('小镇亮起了一扇窗')).toBeVisible();
}

test('creates an explore profile and retains its check-in when completely offline', async ({
  page,
  context,
}) => {
  await page.goto('/');
  await createChild(page);
  await checkIn(page);
  await page.getByRole('link', { name: '回到小镇' }).click();
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await expect
    .poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller)))
    .toBe(true);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByText('小镇已经亮起 1 扇窗')).toBeVisible();
});

test('the calm sheet does not reset a mission in progress', async ({ page }) => {
  await page.goto('/');
  await createChild(page);
  await page.goto('/#/mission/J-self-1');
  await page.getByRole('button', { name: '开始' }).click();
  await page.getByRole('button', { name: '下一步' }).click();
  const step = page.getByText(/^第 3 \/ \d 步$/);
  await expect(step).toBeVisible();
  await page.getByRole('button', { name: '需要冷静一下' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(step).toBeVisible();
});

test('a second tab waits rather than writing a stale profile snapshot', async ({
  page,
  context,
}) => {
  await page.goto('/');
  await createChild(page);
  const second = await context.newPage();
  await second.goto('/');
  await expect(second.getByRole('status')).toContainText('请关闭那个窗口');
  await checkIn(page);
  await page.close();
  await expect(second.getByText('小镇已经亮起 1 扇窗')).toBeVisible();
});

test('a parent PIN does not expose a child notebook, and leaving locks the parent area', async ({
  page,
}) => {
  await page.goto('/');
  await createChild(page, 11);
  await page.getByRole('link', { name: '我的小本子' }).click();
  await page.getByLabel('写一句心里话').fill('英文课上有一个秘密。');
  await page.getByRole('button', { name: '保存笔记' }).click();
  await page.getByRole('link', { name: '家长', exact: true }).click();
  await page.getByLabel('请家长设置 4 位密码').fill('4321');
  await page.getByLabel('再输入一次密码').fill('4321');
  await page.getByRole('button', { name: '保存密码' }).click();
  await expect(page.getByRole('heading', { name: '本周概览' })).toBeVisible();
  await expect(page.getByText('英文课上有一个秘密。')).toHaveCount(0);
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: '导出备份' }).click(),
  ]);
  const file = await download.path();
  expect(file).toBeTruthy();
  if (!file) throw new Error('Backup download is unavailable.');
  const backup = await readFile(file, 'utf8');
  expect(backup).not.toContain('英文课上有一个秘密。');
  expect(backup).not.toMatch(/notebookLock|pinHash|pinSalt/);
  const picker = page.getByLabel('选择备份文件');
  await picker.setInputFiles(file);
  await page
    .getByRole('dialog', { name: '恢复备份' })
    .getByRole('button', { name: '取消' })
    .click();
  await picker.setInputFiles(file);
  await page
    .getByRole('dialog', { name: '恢复备份' })
    .getByRole('button', { name: '替换档案' })
    .click();
  await expect(page.getByText('已恢复备份。')).toBeVisible();
  await page.getByRole('link', { name: '回到小镇' }).click();
  await page.getByRole('link', { name: '我的小本子' }).click();
  await expect(page.getByText('英文课上有一个秘密。')).toBeVisible();
  await page.getByRole('link', { name: '家长', exact: true }).click();
  await expect(page.getByLabel('请输入家长密码')).toBeVisible();
});

test('the standalone HTML runs from disk with no network or speech', async ({ page, context }) => {
  await context.setOffline(true);
  await page.addInitScript(() =>
    Object.defineProperty(window, 'speechSynthesis', { value: undefined }),
  );
  await page.goto(pathToFileURL(resolve('dist-single', 'index.html')).href);
  await createChild(page);
  await checkIn(page, true);
});

test('high font scale with a narrow viewport does not cause horizontal overflow', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/');
  await createChild(page, 11);
  await page.getByRole('link', { name: '设置', exact: true }).click();
  await page.getByRole('button', { name: '130%' }).click();
  await page.getByRole('checkbox', { name: '减少动画' }).check();
  await expect(page.locator('html')).toHaveAttribute('data-reduced-motion', 'true');
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  await page.getByRole('link', { name: '心情日历' }).click();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

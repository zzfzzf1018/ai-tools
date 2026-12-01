import { expect, test, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';

async function enterTown(page: Page, age: 8 | 11) {
  await page.goto('/');
  await page.getByLabel('你的名字或昵称').fill('小雨');
  await page.getByRole('button', { name: `${age} 岁` }).click();
  await page.getByRole('button', { name: '进入小镇' }).click();
}

async function openParent(page: Page) {
  await page.getByRole('link', { name: '家长', exact: true }).click();
  await page.getByLabel('请家长设置 4 位密码').fill('4321');
  await page.getByLabel('再输入一次密码').fill('4321');
  await page.getByRole('button', { name: '保存密码' }).click();
  await expect(page.getByRole('heading', { name: '本周概览' })).toBeVisible();
}

test('unsupported browsers cannot open shared storage without safe tab locking', async ({
  page,
}) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'locks', { value: undefined }));
  await page.goto('/');
  await expect(page.getByRole('status')).toContainText('无法安全地保护共享档案');
  await expect(page.getByLabel('你的名字或昵称')).toHaveCount(0);
});

test('a failed first PIN can still export the current profile without claiming success', async ({
  page,
}) => {
  await enterTown(page, 8);
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('storage full', 'QuotaExceededError');
    };
  });
  await page.getByRole('link', { name: '家长', exact: true }).click();
  await page.getByLabel('请家长设置 4 位密码').fill('4321');
  await page.getByLabel('再输入一次密码').fill('4321');
  await page.getByRole('button', { name: '保存密码' }).click();
  await expect(page.getByRole('alert')).toContainText('无法保存密码');
  await expect(page.getByRole('heading', { name: '本周概览' })).toHaveCount(0);
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: '导出备份' }).click(),
  ]);
  const file = await download.path();
  if (!file) throw new Error('Recovery download is unavailable.');
  const backup = await readFile(file, 'utf8');
  expect(backup).toContain('小雨');
  expect(backup).not.toMatch(/pinHash|notebookLock|notes/);
});

test('a correct notebook password allows read-only recovery if storage is full', async ({
  page,
}) => {
  await page.clock.install();
  await enterTown(page, 11);
  await page.getByRole('link', { name: '我的小本子' }).click();
  await page.getByLabel('写一句心里话').fill('我想留住这句话');
  await page.getByRole('button', { name: '保存笔记' }).click();
  await page.getByRole('button', { name: '给小本子设密码' }).click();
  await page.getByLabel('小本子密码', { exact: true }).fill('1357');
  await page.getByLabel('再输入一次密码').fill('1357');
  await page.getByRole('button', { name: '保存密码' }).click();
  await expect(page.getByText('小本子密码已设置。')).toBeVisible();
  await page.getByRole('link', { name: '心情日历' }).click();
  await page.getByRole('link', { name: '我的小本子' }).click();
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('storage full', 'QuotaExceededError');
    };
  });
  await page.getByLabel('小本子密码', { exact: true }).fill('1357');
  await page.getByRole('button', { name: '打开小本子' }).click();
  await expect(page.getByText(/设备无法保存尝试次数/)).toBeVisible();
  await page.clock.fastForward(60_000);
  await expect(page.getByRole('button', { name: '打开小本子' })).toBeEnabled();
  await page.getByRole('button', { name: '打开小本子' }).click();
  await expect(page.getByText('我想留住这句话')).toBeVisible();
  await expect(page.getByText(/无法保存密码状态/)).toBeVisible();
  await expect(page.getByRole('button', { name: '删除这条笔记' })).toHaveCount(0);
  await expect(page.getByLabel('写一句心里话')).toHaveCount(0);
});

test('a damaged notebook lock never reveals notes or overwrites the original', async ({ page }) => {
  await enterTown(page, 11);
  await page.getByRole('link', { name: '我的小本子' }).click();
  await page.getByLabel('写一句心里话').fill('不能泄漏的笔记');
  await page.getByRole('button', { name: '保存笔记' }).click();
  const original = await page.evaluate(() => {
    const key = 'hearttalk-town:v1';
    const data = JSON.parse(localStorage.getItem(key) ?? '{}');
    data.profiles[0].notebookLock = { hash: '', salt: 'x', failedAttempts: 0 };
    const raw = JSON.stringify(data);
    localStorage.setItem(key, raw);
    return raw;
  });
  await page.reload();
  await expect(
    page.getByText('小本子暂时无法打开。原始资料仍在，请联系维护者恢复。'),
  ).toBeVisible();
  await expect(page.getByText('不能泄漏的笔记')).toHaveCount(0);
  await page
    .getByRole('navigation', { name: '小屋菜单' })
    .getByRole('link', { name: '设置', exact: true })
    .click();
  await page.getByRole('checkbox', { name: '减少动画' }).check();
  expect(await page.evaluate(() => localStorage.getItem('hearttalk-town:v1'))).toBe(original);
});

test('recovery copies must be explicitly cleared before private notes can be deleted', async ({
  page,
}) => {
  await enterTown(page, 11);
  await page.getByRole('link', { name: '我的小本子' }).click();
  await page.getByLabel('写一句心里话').fill('我的私密笔记');
  await page.getByRole('button', { name: '保存笔记' }).click();
  await page.evaluate(() => {
    const key = 'hearttalk-town:v1';
    const data = JSON.parse(localStorage.getItem(key) ?? '{}');
    data.profiles[0].checkins.push({ id: 'damaged', at: 'invalid' });
    localStorage.setItem(key, JSON.stringify(data));
  });
  await page.reload();
  await expect(page.getByText(/原始资料已另存一份/)).toBeVisible();
  await page.getByRole('button', { name: '删除这条笔记' }).click();
  await expect(page.getByText(/旧恢复副本可能包含私密资料/)).toBeVisible();
  await expect(page.getByText('我的私密笔记')).toBeVisible();
  await openParent(page);
  await page.getByRole('button', { name: '清理旧恢复副本' }).click();
  await page.getByRole('dialog').getByRole('button', { name: '继续' }).click();
  await page.getByRole('dialog').getByRole('button', { name: '删除恢复副本' }).click();
  await expect(page.getByText('恢复副本已清理。')).toBeVisible();
  await page.getByRole('link', { name: '回到小镇' }).click();
  await page.getByRole('link', { name: '我的小本子' }).click();
  await page.getByRole('button', { name: '删除这条笔记' }).click();
  await expect(page.getByText('我的私密笔记')).toHaveCount(0);
  expect(
    await page.evaluate(() =>
      Object.keys(localStorage).some((key) => key.startsWith('hearttalk-town:corrupt-')),
    ),
  ).toBe(false);
});

for (const age of [8, 11] as const) {
  test(`age ${age}: core screens fit all required viewports at the largest font`, async ({
    page,
  }) => {
    const external: string[] = [];
    page.on('request', (request) => {
      const url = new URL(request.url());
      if (
        !['127.0.0.1', 'localhost'].includes(url.hostname) &&
        !['file:', 'data:', 'blob:'].includes(url.protocol)
      ) {
        external.push(request.url());
      }
    });
    await enterTown(page, age);
    await page.getByRole('link', { name: '设置', exact: true }).click();
    await page.getByRole('button', { name: '130%' }).click();
    const routes: [string, string][] = [
      ['home', age === 8 ? '.home-junior' : '.home-senior'],
      [`mission/${age === 8 ? 'J-self-1' : 'S-self-1'}`, '.mission-body'],
      ['checkin', '.checkin'],
      ['tools', '.tools-page'],
      ['help', '.help-page'],
      ['me', '.room'],
    ];
    for (const [route, selector] of routes) {
      await page.evaluate((hash) => {
        location.hash = `#/${hash}`;
      }, route);
      await expect(page.locator(selector)).toBeVisible();
      for (const [width, height] of [
        [1440, 900],
        [1280, 800],
        [768, 1024],
        [390, 844],
      ]) {
        await page.setViewportSize({ width, height });
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
          `${route} at ${width}px`,
        ).toBeLessThanOrEqual(width);
      }
    }
    await openParent(page);
    for (const [width, height] of [
      [1440, 900],
      [1280, 800],
      [768, 1024],
      [390, 844],
    ]) {
      await page.setViewportSize({ width, height });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        `parent at ${width}px`,
      ).toBeLessThanOrEqual(width);
    }
    expect(external).toEqual([]);
  });
}

test('family cards print one or two per A4 page and one selected card', async ({ page }) => {
  await enterTown(page, 8);
  await openParent(page);
  await page.evaluate(() => {
    window.print = () => {};
  });
  const section = page.locator('.print-section');
  await expect(section.locator('.print-card')).toHaveCount(5);
  const pages = async (paper: 'a4' | 'a5', selected?: number) => {
    await page.evaluate(
      ({ paper, selected }) => {
        document.body.dataset.print = selected === undefined ? 'all' : 'one';
        document.body.dataset.paper = paper;
        document.querySelectorAll('.print-card').forEach((card, index) => {
          card.toggleAttribute('data-print-selected', index === selected);
        });
      },
      { paper, selected },
    );
    const pdf = await page.pdf({ preferCSSPageSize: true });
    return [...pdf.toString('latin1').matchAll(/\/Type\s*\/Page\b/g)].length;
  };
  expect(await pages('a4')).toBe(5);
  expect(await pages('a5')).toBe(3);
  expect(await pages('a5', 2)).toBe(1);
});

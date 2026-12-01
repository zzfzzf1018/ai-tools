const { _electron: electron, chromium, expect } = require('@playwright/test');
const { mkdtemp, readFile, rm, unlink, writeFile } = require('node:fs/promises');
const { spawn, execFileSync } = require('node:child_process');
const { createServer } = require('node:net');
const { tmpdir } = require('node:os');
const path = require('node:path');
const { setTimeout: delay } = require('node:timers/promises');

async function reservePort() {
  const server = createServer();
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      server.close((error) => (error ? reject(error) : resolve(port)));
    });
  });
}

async function launch(profile) {
  const executablePath = process.env.DESKTOP_EXECUTABLE;
  const args = [`--user-data-dir=${profile}`];
  if (!executablePath?.endsWith('-portable.exe')) {
    const app = await electron.launch({
      executablePath,
      args: executablePath ? args : ['.', ...args],
    });
    return { page: await app.firstWindow(), close: () => app.close() };
  }
  const port = await reservePort();
  const child = spawn(executablePath, [...args, `--remote-debugging-port=${port}`], {
    stdio: 'ignore',
  });
  const exited = new Promise((resolve, reject) => {
    child.once('error', reject);
    child.once('exit', resolve);
  });
  void exited.catch(() => {});
  const endpoint = `http://127.0.0.1:${port}`;
  let browser;
  try {
    const deadline = Date.now() + 180_000;
    for (;;) {
      if (child.exitCode !== null || child.signalCode !== null || !child.pid) {
        const code = await exited;
        throw new Error(`The portable launcher exited before opening its window (code ${code}).`);
      }
      const response = await fetch(`${endpoint}/json/version`, {
        signal: AbortSignal.timeout(1000),
      }).catch((error) => {
        if (error instanceof TypeError || error.name === 'TimeoutError') return null;
        throw error;
      });
      if (response?.ok) break;
      if (Date.now() >= deadline)
        throw new Error('The portable launcher did not open its window within 3 minutes.');
      await delay(500);
    }
    browser = await chromium.connectOverCDP(endpoint);
    const [context] = browser.contexts();
    const page = context.pages()[0] ?? (await context.waitForEvent('page', { timeout: 15_000 }));
    const session = await browser.newBrowserCDPSession();
    return {
      page,
      async checkSecondLaunch() {
        const command = `(Get-CimInstance Win32_Process -Filter 'ParentProcessId = ${child.pid}' | Where-Object { $_.Name -eq 'HeartTalk Town.exe' } | Select-Object -First 1 -ExpandProperty ExecutablePath)`;
        const running = execFileSync(
          'powershell.exe',
          ['-NoProfile', '-NonInteractive', '-Command', command],
          { encoding: 'utf8' },
        ).trim();
        if (!running || !path.isAbsolute(running))
          throw new Error('Unable to locate the first portable instance.');
        const marker = path.join(path.dirname(running), `hearttalk-test-${process.pid}.tmp`);
        await writeFile(marker, 'first instance remains intact', { flag: 'wx' });
        const second = spawn(executablePath, args, { stdio: 'ignore' });
        try {
          const result = await Promise.race([
            new Promise((resolve, reject) => {
              second.once('error', reject);
              second.once('exit', (code) => resolve(code));
            }),
            delay(180_000, 'timeout', { ref: false }),
          ]);
          if (result === 'timeout') throw new Error('The second portable launch did not exit.');
          if (result !== 0)
            throw new Error(`The second portable launch failed with exit code ${result}.`);
          expect(await readFile(marker, 'utf8')).toBe('first instance remains intact');
          await expect(page.getByLabel('你的名字或昵称')).toBeVisible();
        } finally {
          if (second.exitCode === null && second.signalCode === null) second.kill();
          await unlink(marker).catch((error) => {
            if (error.code !== 'ENOENT') throw error;
          });
        }
      },
      close: async () => {
        await session.send('Browser.close').catch((error) => {
          if (!/closed/i.test(error.message)) throw error;
        });
        await browser.close();
        await exited;
      },
    };
  } catch (error) {
    child.kill();
    await browser?.close();
    throw error;
  }
}

async function run() {
  const profile = await mkdtemp(path.join(tmpdir(), 'hearttalk-desktop-'));
  let app;
  try {
    app = await launch(profile);
    const { page } = app;
    await expect(page).toHaveTitle('心语小镇 · HeartTalk Town');
    await app.checkSecondLaunch?.();
    await page.getByLabel('你的名字或昵称').fill('桌面小雨');
    await page.getByRole('button', { name: '8 岁' }).click();
    await page.getByRole('button', { name: '进入小镇' }).click();
    await page.evaluate(() => {
      location.hash = '#/mission/J-self-1';
    });
    for (const name of ['开始', '下一步', '先跳过', '先跳过', '下一步', '完成']) {
      await page.getByRole('button', { name, exact: true }).click();
    }
    await expect(page).toHaveURL(/#\/area\/self$/);
    await page.getByRole('link', { name: '心语小镇', exact: true }).click();
    await page.getByRole('link', { name: '记一记心情' }).click();
    for (const name of ['开心', /^中：/, '跳过', '跳过', '完成']) {
      await page.getByRole('button', { name, exact: true }).click();
    }
    await expect(page.getByText('小镇亮起了一扇窗')).toBeVisible();
    await app.close();
    app = await launch(profile);
    await expect(app.page.getByText('小镇已经亮起 1 扇窗')).toBeVisible();
    await expect(app.page.getByText('已完成 1/4')).toBeVisible();
    console.log(
      'Windows desktop smoke: launch, mission, check-in, and restart persistence passed.',
    );
  } finally {
    try {
      await app?.close();
    } finally {
      await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    }
  }
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

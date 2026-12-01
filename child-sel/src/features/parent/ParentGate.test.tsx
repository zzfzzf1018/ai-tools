import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { STORAGE_KEY } from '../../lib/schema';
import { hashSecret, PIN_RESET_PHRASE, verifySecret } from '../../lib/secret';
import {
  TEST_NOW,
  makeProfile,
  renderWithStore,
  seededStorage,
  storedData,
} from '../../test/render';
import { ParentGate } from './ParentGate';

it('locks after five failures across reload and requires a phrase plus 60 seconds to reset', async () => {
  const secret = await hashSecret('1357');
  const storage = seededStorage([makeProfile({ age: 11 })]);
  const before = storedData(storage);
  before.parent = { pinHash: secret.hash, pinSalt: secret.salt, failedAttempts: 0 };
  storage.setItem(STORAGE_KEY, JSON.stringify(before));
  let time = TEST_NOW.getTime();
  const options = { storage, now: () => new Date(time) };
  const gate = renderWithStore(
    <ParentGate>
      <p>家长内容</p>
    </ParentGate>,
    options,
  );
  for (let attempt = 1; attempt <= 5; attempt++) {
    await userEvent.type(screen.getByLabelText('请输入家长密码'), '0000');
    await userEvent.click(screen.getByRole('button', { name: '进入家长区' }));
    await waitFor(() => {
      expect(storedData(storage).parent.failedAttempts).toBe(attempt === 5 ? 0 : attempt);
      if (attempt === 5) expect(storedData(storage).parent.lockedUntil).toBe(time + 60_000);
    });
  }
  gate.unmount();
  renderWithStore(
    <ParentGate>
      <p>家长内容</p>
    </ParentGate>,
    options,
  );
  expect(screen.getByText('请 60 秒后再试')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: '进入家长区' })).toBeDisabled();
  await userEvent.click(screen.getByRole('button', { name: '忘记密码' }));
  await userEvent.type(screen.getByLabelText(`请输入「${PIN_RESET_PHRASE}」`), '不正确');
  await userEvent.click(screen.getByRole('button', { name: '开始等待' }));
  expect(screen.getByRole('alert')).toHaveTextContent('请完整输入');
  await userEvent.clear(screen.getByLabelText(`请输入「${PIN_RESET_PHRASE}」`));
  await userEvent.type(screen.getByLabelText(`请输入「${PIN_RESET_PHRASE}」`), PIN_RESET_PHRASE);
  await userEvent.click(screen.getByRole('button', { name: '开始等待' }));
  expect(screen.getByRole('button', { name: '设置新密码' })).toBeDisabled();
  time += 60_000;
  await waitFor(() => expect(screen.getByRole('button', { name: '设置新密码' })).toBeEnabled());
  await userEvent.click(screen.getByRole('button', { name: '设置新密码' }));
  await userEvent.type(screen.getByLabelText('请家长设置 4 位密码'), '2468');
  await userEvent.type(screen.getByLabelText('再输入一次密码'), '2468');
  await userEvent.click(screen.getByRole('button', { name: '保存密码' }));
  expect(await screen.findByText('家长内容')).toBeInTheDocument();
  const saved = storedData(storage);
  expect(saved.profiles).toEqual(before.profiles);
  expect(await verifySecret('2468', saved.parent.pinHash!, saved.parent.pinSalt!)).toBe(true);
}, 15_000);

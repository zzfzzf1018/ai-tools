import { fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { CORRUPT_KEY_PREFIX } from '../../lib/schema';
import { hashSecret } from '../../lib/secret';
import {
  TEST_NOW,
  makeProfile,
  renderWithStore,
  seededStorage,
  storedData,
} from '../../test/render';
import { Notebook } from '../me/Notebook';
import { ParentGate } from './ParentGate';
import { ParentPage } from './ParentPage';

it('does not claim a parent PIN is set when the device cannot save it', async () => {
  const { storage } = renderWithStore(
    <ParentGate>
      <p>家长内容</p>
    </ParentGate>,
  );
  storage.failWith = new DOMException('full', 'QuotaExceededError');
  await userEvent.type(screen.getByLabelText('请家长设置 4 位密码'), '1234');
  await userEvent.type(screen.getByLabelText('再输入一次密码'), '1234');
  await userEvent.click(screen.getByRole('button', { name: '保存密码' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('无法保存密码');
  expect(screen.queryByText('家长内容')).not.toBeInTheDocument();
  expect(storedData(storage).parent.pinHash).toBeUndefined();
  expect(screen.getByRole('button', { name: '导出备份' })).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: '清空全部资料' })).not.toBeInTheDocument();
});

it('allows explicit recovery-copy cleanup when initial PIN setup fails', async () => {
  const storage = seededStorage();
  storage.setItem(`${CORRUPT_KEY_PREFIX}1`, '旧的恢复资料');
  renderWithStore(
    <ParentGate>
      <p>家长内容</p>
    </ParentGate>,
    { storage },
  );
  storage.failWith = new DOMException('full', 'QuotaExceededError');
  await userEvent.type(screen.getByLabelText('请家长设置 4 位密码'), '1234');
  await userEvent.type(screen.getByLabelText('再输入一次密码'), '1234');
  await userEvent.click(screen.getByRole('button', { name: '保存密码' }));
  await screen.findByRole('alert');
  await userEvent.click(screen.getByRole('button', { name: '清理旧恢复副本' }));
  await userEvent.click(screen.getByRole('button', { name: '继续' }));
  expect(storage.getItem(`${CORRUPT_KEY_PREFIX}1`)).not.toBeNull();
  await userEvent.click(screen.getByRole('button', { name: '删除恢复副本' }));
  expect(storage.getItem(`${CORRUPT_KEY_PREFIX}1`)).toBeNull();
  expect(screen.queryByText('家长内容')).not.toBeInTheDocument();
});

it('explains that a notebook entry is temporary if persistence fails', async () => {
  const profile = makeProfile({ age: 11 });
  const { storage } = renderWithStore(<Notebook profile={profile} />, {
    storage: seededStorage([profile]),
    now: () => TEST_NOW,
  });
  storage.failWith = new DOMException('full', 'QuotaExceededError');
  fireEvent.change(screen.getByRole('textbox'), { target: { value: '心里话' } });
  await userEvent.click(screen.getByRole('button', { name: '保存笔记' }));
  expect(screen.getByRole('status')).toHaveTextContent('关闭后会丢失');
  expect(storedData(storage).profiles[0].notes).toEqual([]);
});

it('does not claim an archive was deleted when persistence fails', async () => {
  const { storage } = renderWithStore(<ParentPage />);
  storage.failWith = new DOMException('full', 'QuotaExceededError');
  await userEvent.click(screen.getByRole('button', { name: '删除这个档案' }));
  await userEvent.click(screen.getByRole('button', { name: '继续' }));
  await userEvent.click(screen.getByRole('button', { name: '永久删除档案' }));
  expect(screen.getByRole('alert')).toHaveTextContent('无法删除档案');
  expect(screen.getByLabelText('查看档案')).toHaveValue('p-1');
  expect(storedData(storage).profiles).toHaveLength(1);
});

it('allows reading protected notes after a correct password even when saving lock state fails', async () => {
  const secret = await hashSecret('1357');
  const profile = makeProfile({
    age: 11,
    notebookLock: { ...secret, failedAttempts: 1 },
    notes: [{ id: 'n-1', at: TEST_NOW.toISOString(), text: '不应丢失的心里话' }],
  });
  let time = TEST_NOW.getTime();
  const { storage } = renderWithStore(<Notebook profile={profile} />, {
    storage: seededStorage([profile]),
    now: () => new Date(time),
  });
  storage.failWith = new DOMException('full', 'QuotaExceededError');
  await userEvent.type(screen.getByLabelText('小本子密码'), '1357');
  await userEvent.click(screen.getByRole('button', { name: '打开小本子' }));
  expect(screen.getByText(/设备无法保存尝试次数/)).toBeInTheDocument();
  time += 60_000;
  await waitFor(() => expect(screen.getByRole('button', { name: '打开小本子' })).toBeEnabled());
  await userEvent.click(screen.getByRole('button', { name: '打开小本子' }));
  expect(await screen.findByText('不应丢失的心里话')).toBeInTheDocument();
  expect(screen.getByRole('status')).toHaveTextContent('无法保存密码状态');
});

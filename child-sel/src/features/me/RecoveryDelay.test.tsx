import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import App from '../../App';
import { STORAGE_KEY } from '../../lib/schema';
import { hashSecret } from '../../lib/secret';
import { TEST_NOW, makeProfile, seededStorage, storedData } from '../../test/render';
import { render } from '@testing-library/react';

it('keeps damaged retry metadata read-only and requires a fresh delay after reload', async () => {
  const secret = await hashSecret('1357');
  const profile = makeProfile({
    age: 11,
    notes: [{ id: 'secret', at: TEST_NOW.toISOString(), text: '可以恢复的笔记' }],
  });
  const storage = seededStorage([profile]);
  const data = storedData(storage);
  const raw = JSON.stringify({
    ...data,
    profiles: [{ ...profile, notebookLock: { ...secret, failedAttempts: 'damaged' } }],
  });
  storage.setItem(STORAGE_KEY, raw);
  let time = TEST_NOW.getTime();
  window.history.replaceState(null, '', '#/me/notebook');
  const first = render(<App storage={storage} now={() => new Date(time)} />);
  await userEvent.type(screen.getByLabelText('小本子密码'), '0000');
  await userEvent.click(screen.getByRole('button', { name: '打开小本子' }));
  expect(screen.getByText(/设备无法保存尝试次数/)).toBeInTheDocument();
  expect(screen.queryByText('可以恢复的笔记')).not.toBeInTheDocument();
  time += 60_000;
  await waitFor(() => expect(screen.getByRole('button', { name: '打开小本子' })).toBeEnabled());
  await userEvent.click(screen.getByRole('button', { name: '打开小本子' }));
  expect(await screen.findByText('密码不对，再试一次。')).toBeInTheDocument();
  first.unmount();
  render(<App storage={storage} now={() => new Date(time)} />);
  await userEvent.type(screen.getByLabelText('小本子密码'), '1357');
  await userEvent.click(screen.getByRole('button', { name: '打开小本子' }));
  expect(screen.getByText(/设备无法保存尝试次数/)).toBeInTheDocument();
  time += 60_000;
  await waitFor(() => expect(screen.getByRole('button', { name: '打开小本子' })).toBeEnabled());
  await userEvent.click(screen.getByRole('button', { name: '打开小本子' }));
  expect(await screen.findByText('可以恢复的笔记')).toBeInTheDocument();
  expect(storage.getItem(STORAGE_KEY)).toBe(raw);
  window.history.replaceState(null, '', '#/home');
}, 15_000);

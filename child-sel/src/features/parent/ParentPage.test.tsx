import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import App from '../../App';
import {
  TEST_NOW,
  makeProfile,
  renderWithStore,
  seededStorage,
  storedData,
} from '../../test/render';
import { ParentPage } from './ParentPage';

afterEach(() => window.history.replaceState(null, '', '#/home'));

describe('parent area', () => {
  it('requires an initial parent PIN before showing data', async () => {
    window.history.replaceState(null, '', '#/parent');
    const storage = seededStorage([makeProfile()]);
    render(<App storage={storage} now={() => TEST_NOW} />);
    expect(screen.queryByRole('heading', { name: '本周概览' })).not.toBeInTheDocument();
    await userEvent.type(screen.getByLabelText('请家长设置 4 位密码'), '1234');
    await userEvent.type(screen.getByLabelText('再输入一次密码'), '1234');
    await userEvent.click(screen.getByRole('button', { name: '保存密码' }));
    expect(await screen.findByRole('heading', { name: '本周概览' })).toBeInTheDocument();
    expect(storedData(storage).parent.pinHash).toBeTruthy();
  });

  it('shows one child, does not render private notes, and edits the viewed child only', async () => {
    const first = makeProfile({
      age: 11,
      notes: [{ id: 'n', text: '秘密小纸条', at: TEST_NOW.toISOString() }],
    });
    const second = makeProfile({ nickname: '小林' }, 'p-2');
    const { storage } = renderWithStore(<ParentPage />, {
      storage: seededStorage([first, second]),
    });
    await userEvent.selectOptions(screen.getByLabelText('查看档案'), second.id);
    expect(screen.getAllByRole('heading', { name: '本周概览' })).toHaveLength(1);
    expect(screen.queryByText('秘密小纸条')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '45 分钟' }));
    const data = storedData(storage);
    expect(data.activeProfileId).toBe(first.id);
    expect(data.profiles.map(({ settings }) => settings.breakReminderMin)).toEqual([30, 45]);
    await userEvent.click(screen.getByRole('button', { name: '删除这个档案' }));
    const dialog = within(screen.getByRole('dialog'));
    await userEvent.click(dialog.getByRole('button', { name: '继续' }));
    expect(storedData(storage).profiles).toHaveLength(2);
    await userEvent.click(dialog.getByRole('button', { name: '永久删除档案' }));
    expect(storedData(storage).profiles.map(({ id }) => id)).toEqual([first.id]);
  });
});

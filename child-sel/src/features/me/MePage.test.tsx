import { fireEvent, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { MISSIONS } from '../../content';
import {
  TEST_NOW,
  makeProfile,
  renderWithStore,
  seededStorage,
  storedData,
} from '../../test/render';
import { MePage, WhatParentsSee } from './MePage';

describe('my room', () => {
  it('does not expose the notebook in explore mode, even through its direct route', () => {
    renderWithStore(<MePage tab="notebook" />);
    expect(screen.queryByRole('link', { name: '我的小本子' })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '心情日历' })).toBeInTheDocument();
  });

  it('marks only recorded days and lists their emotions without showing notes', async () => {
    const profile = makeProfile({
      checkins: [
        {
          id: 'check-1',
          at: TEST_NOW.toISOString(),
          emotionIds: ['sad'],
          intensity: 3,
          contexts: [],
        },
      ],
      notes: [{ id: 'note-1', at: TEST_NOW.toISOString(), text: '不显示的笔记' }],
    });
    renderWithStore(<MePage tab="calendar" />, { storage: seededStorage([profile]) });
    const calendar = within(screen.getByRole('group', { name: '2026 年 11 月' }));
    const recorded = calendar.getAllByRole('button');
    expect(recorded).toHaveLength(1);
    expect(recorded[0]).toHaveClass('q-low-unpleasant');
    await userEvent.click(recorded[0]);
    expect(screen.getByText('难过')).toBeInTheDocument();
    expect(screen.queryByText('不显示的笔记')).not.toBeInTheDocument();
  });

  it('ignores unknown rewards and only counts earned cards', () => {
    const reward = MISSIONS[0].reward;
    renderWithStore(<MePage tab="collection" />, {
      storage: seededStorage([makeProfile({ collection: ['card-missing', reward.id] })]),
    });
    expect(screen.getByText('已收集 1 张')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: new RegExp(reward.title) })).toBeInTheDocument();
  });

  it('marks a challenge done without an overdue state', async () => {
    const mission = MISSIONS[0];
    const { storage } = renderWithStore(<MePage tab="challenges" />, {
      storage: seededStorage([
        makeProfile({ challenges: [{ missionId: mission.id, addedAt: '2026-10-01T00:00:00Z' }] }),
      ]),
    });
    await userEvent.click(screen.getByRole('button', { name: '完成了' }));
    expect(storedData(storage).profiles[0].challenges[0].doneAt).toBe(TEST_NOW.toISOString());
    expect(screen.getByText('已完成')).toBeInTheDocument();
  });

  it('switches modes only after confirmation', async () => {
    const { storage } = renderWithStore(<MePage tab="settings" />);
    await userEvent.click(screen.getByRole('button', { name: '切换到进阶模式' }));
    expect(storedData(storage).profiles[0].band).toBe('junior');
    const dialog = within(screen.getByRole('dialog', { name: '切换到进阶模式？' }));
    await userEvent.click(dialog.getByRole('button', { name: '切换模式' }));
    expect(storedData(storage).profiles[0].band).toBe('senior');
  });

  it('refuses blank notes and stores at most 500 characters as literal text', async () => {
    const { storage } = renderWithStore(<MePage tab="notebook" />, {
      storage: seededStorage([makeProfile({ age: 11 })]),
    });
    const text = screen.getByRole('textbox');
    const save = screen.getByRole('button', { name: '保存笔记' });
    fireEvent.change(text, { target: { value: '  ' } });
    await userEvent.click(save);
    expect(screen.getByRole('status')).toHaveTextContent('写点什么再保存吧');
    const note = '<b>x</b>' + '你'.repeat(492);
    fireEvent.change(text, { target: { value: `${note}够了` } });
    await userEvent.click(save);
    expect(storedData(storage).profiles[0].notes[0].text).toBe(note);
    expect(screen.getByText(note).querySelector('b')).toBeNull();
  });

  it('clears a forgotten notebook password only after two confirmations', async () => {
    const { storage } = renderWithStore(<MePage tab="notebook" />, {
      storage: seededStorage([
        makeProfile({
          age: 11,
          notebookLock: { hash: 'YWJjZA==', salt: 'ZWZnaA==', failedAttempts: 0 },
          notes: [{ id: 'n-1', at: TEST_NOW.toISOString(), text: '旧笔记' }],
        }),
      ]),
    });
    await userEvent.click(screen.getByRole('button', { name: '忘记密码' }));
    await userEvent.click(screen.getByRole('button', { name: '继续' }));
    expect(storedData(storage).profiles[0].notes).toHaveLength(1);
    await userEvent.click(screen.getByRole('button', { name: '清空小本子' }));
    expect(storedData(storage).profiles[0].notes).toHaveLength(0);
    expect(storedData(storage).profiles[0].notebookLock).toBeUndefined();
  });

  it('distinguishes the parent area from access on a shared device', () => {
    renderWithStore(<WhatParentsSee />);
    expect(
      screen.getByRole('heading', { name: '家长看不到' }).nextElementSibling,
    ).toHaveTextContent('私密笔记');
    expect(screen.getByText(/共用电脑上/)).toBeInTheDocument();
  });
});

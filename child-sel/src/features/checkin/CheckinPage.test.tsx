import { act, fireEvent, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import {
  TEST_NOW,
  makeProfile,
  renderWithStore,
  seededStorage,
  storedData,
} from '../../test/render';
import { CheckinPage } from './CheckinPage';

function renderCheckin(age: number) {
  const profile = makeProfile({ age });
  profile.settings.autoRead = false;
  return renderWithStore(<CheckinPage />, { storage: seededStorage([profile]) });
}

describe('CheckinPage', () => {
  it('junior 大 stores intensity 5 with contexts and skipped body', async () => {
    const { storage } = renderCheckin(8);
    const faces = within(screen.getByRole('group', { name: '选一个心情' })).getAllByRole('button');
    expect(faces).toHaveLength(12);
    await userEvent.click(screen.getByRole('button', { name: '生气' }));
    await userEvent.click(screen.getByRole('button', { name: /^大/ }));
    await userEvent.click(screen.getByRole('button', { name: '跳过' }));
    await userEvent.click(screen.getByRole('button', { name: '学校' }));
    await userEvent.click(screen.getByRole('button', { name: '朋友' }));
    await userEvent.click(screen.getByRole('button', { name: '下一步' }));
    expect(screen.getAllByRole('button', { name: /去试试/ })).toHaveLength(2);
    expect(storedData(storage).profiles[0].checkins).toHaveLength(0);
    await userEvent.click(screen.getByRole('button', { name: '完成' }));
    expect(screen.getByText('小镇亮起了一扇窗')).toBeInTheDocument();
    const [checkin] = storedData(storage).profiles[0].checkins;
    expect(checkin).toMatchObject({
      emotionIds: ['angry'],
      intensity: 5,
      contexts: ['school', 'friends'],
    });
    expect(checkin.bodyParts).toBeUndefined();
  });

  it('senior picks 3 words, the note lands in notes and not in the check-in', async () => {
    const { storage } = renderCheckin(11);
    await userEvent.click(screen.getByRole('button', { name: '能量高 · 不愉快' }));
    for (const word of ['生气', '烦躁', '紧张']) {
      await userEvent.click(screen.getByRole('button', { name: new RegExp(`^${word}`) }));
    }
    await userEvent.click(screen.getByRole('button', { name: '下一步' }));
    fireEvent.change(screen.getByRole('slider'), { target: { value: '4' } });
    await userEvent.click(screen.getByRole('button', { name: '下一步' }));
    await userEvent.click(screen.getByRole('button', { name: '网上' }));
    await userEvent.click(screen.getByRole('button', { name: '下一步' }));
    await userEvent.type(screen.getByRole('textbox'), '群里的事让我很烦');
    await userEvent.click(screen.getByRole('button', { name: '下一步' }));
    await userEvent.click(screen.getByRole('button', { name: '完成' }));
    expect(screen.getByText('心情色块墙又多了一格')).toBeInTheDocument();
    const profile = storedData(storage).profiles[0];
    expect(profile.checkins).toHaveLength(1);
    expect(profile.checkins[0]).toMatchObject({
      emotionIds: ['angry', 'irritated', 'nervous'],
      intensity: 4,
      contexts: ['online'],
    });
    expect(JSON.stringify(profile.checkins[0])).not.toContain('群里');
    expect(profile.notes.map((note) => note.text)).toEqual(['群里的事让我很烦']);
  });

  it('keeps the earlier words when going back to the map', async () => {
    renderCheckin(11);
    await userEvent.click(screen.getByRole('button', { name: '能量低 · 不愉快' }));
    await userEvent.click(screen.getByRole('button', { name: /^难过/ }));
    await userEvent.click(screen.getByRole('button', { name: '下一步' }));
    await userEvent.click(screen.getByRole('button', { name: '上一步' }));
    expect(screen.getByText('你选了：难过')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '下一步' })).toBeEnabled();
  });

  it('support card appears for 难过 at 大', async () => {
    const { storage } = renderCheckin(8);
    await userEvent.click(screen.getByRole('button', { name: '难过' }));
    await userEvent.click(screen.getByRole('button', { name: /^大/ }));
    await userEvent.click(screen.getByRole('button', { name: '跳过' }));
    await userEvent.click(screen.getByRole('button', { name: '跳过' }));
    expect(screen.getByText('心里很难受的时候，找一个信任的大人聊聊。')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '去求助站' })).toHaveAttribute('href', '#/help');
    expect(storedData(storage).profiles[0].checkins).toHaveLength(0);
  });

  it('no support card for 难过 at 中', async () => {
    renderCheckin(8);
    await userEvent.click(screen.getByRole('button', { name: '难过' }));
    await userEvent.click(screen.getByRole('button', { name: /^中/ }));
    await userEvent.click(screen.getByRole('button', { name: '跳过' }));
    await userEvent.click(screen.getByRole('button', { name: '跳过' }));
    expect(screen.queryByText('心里很难受的时候，找一个信任的大人聊聊。')).not.toBeInTheDocument();
  });

  it('double click 完成 stores one check-in', async () => {
    const { storage } = renderCheckin(8);
    await userEvent.click(screen.getByRole('button', { name: '开心' }));
    await userEvent.click(screen.getByRole('button', { name: /^小/ }));
    await userEvent.click(screen.getByRole('button', { name: '跳过' }));
    const next = screen.getByRole('button', { name: '下一步' });
    act(() => {
      fireEvent.click(next);
      fireEvent.click(next);
    });
    const done = screen.getByRole('button', { name: '完成' });
    act(() => {
      fireEvent.click(done);
      fireEvent.click(done);
    });
    expect(screen.getByText('小镇亮起了一扇窗')).toBeInTheDocument();
    expect(storedData(storage).profiles[0].checkins).toHaveLength(1);
  });

  it('warns before saving a check-in note into a full notebook without discarding earlier notes', async () => {
    const notes = Array.from({ length: 500 }, (_, index) => ({
      id: `note-${index}`,
      at: TEST_NOW.toISOString(),
      text: `旧笔记 ${index}`,
    }));
    const storage = seededStorage([makeProfile({ age: 11, notes })]);
    renderWithStore(<CheckinPage />, { storage });
    await userEvent.click(screen.getByRole('button', { name: '能量低 · 不愉快' }));
    await userEvent.click(screen.getByRole('button', { name: /^难过/ }));
    await userEvent.click(screen.getByRole('button', { name: '下一步' }));
    await userEvent.click(screen.getByRole('button', { name: '下一步' }));
    await userEvent.click(screen.getByRole('button', { name: '跳过' }));
    fireEvent.change(screen.getByRole('textbox'), { target: { value: '新的想法' } });
    await userEvent.click(screen.getByRole('button', { name: '下一步' }));
    expect(screen.getByRole('alert')).toHaveTextContent('小本子已经写满');
    expect(screen.getByRole('textbox')).toHaveValue('新的想法');
    expect(storedData(storage).profiles[0].notes).toEqual(notes);
    await userEvent.click(screen.getByRole('button', { name: '跳过' }));
    await userEvent.click(screen.getByRole('button', { name: '完成' }));
    expect(storedData(storage).profiles[0].checkins).toHaveLength(1);
    expect(storedData(storage).profiles[0].notes).toEqual(notes);
  });
});

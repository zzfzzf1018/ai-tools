import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { Mission } from '../../content/types';
import { createSpeech } from '../../lib/speech';
import { chineseSynth, speechEnv } from '../../test/fakeSpeech';
import { makeProfile, renderWithStore, seededStorage, storedData } from '../../test/render';
import { MissionPlayer } from './MissionPlayer';

vi.mock('../../content', async () => {
  const fixtures = await import('../../test/fixtures');
  const junior: Mission = {
    ...fixtures.validJuniorMission(),
    practices: [fixtures.scaleActivity('J-self-1-1'), fixtures.choiceActivity('J-self-1-2')],
    apply: { challenge: '今天试着停一停。', linkHelp: true },
  };
  const senior = fixtures.validSeniorMission();
  return { getMission: (id: string) => [junior, senior].find((mission) => mission.id === id) };
});

function quietProfile(progress = {}) {
  const profile = makeProfile({ progress });
  profile.settings.autoRead = false;
  return profile;
}

describe('MissionPlayer', () => {
  it('walks intro, teach, practices, apply and reward and completes once', async () => {
    const { storage } = renderWithStore(<MissionPlayer missionId="J-self-1" />, {
      storage: seededStorage([quietProfile()]),
    });
    expect(screen.getByText('第 1 / 6 步')).toBeInTheDocument();
    expect(screen.getByText('今天我们来练一练。')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '开始' }));
    expect(screen.getByText('先停一停，再做决定。')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '下一步' }));
    expect(screen.getByRole('button', { name: '下一步' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: '就是这么多' }));
    await userEvent.click(screen.getByRole('button', { name: '下一步' }));
    await userEvent.click(screen.getByRole('button', { name: '先深呼吸一下' }));
    await userEvent.click(screen.getByRole('button', { name: '下一步' }));
    expect(screen.getByText('今天试着停一停。')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '去求助站' })).toHaveAttribute('href', '#/help');
    await userEvent.click(screen.getByRole('button', { name: '下一步' }));
    expect(screen.getByText('我会先停一停。')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '有用' }));
    await userEvent.click(screen.getByRole('button', { name: '完成' }));
    const profile = storedData(storage).profiles[0];
    expect(profile.progress['J-self-1']).toMatchObject({ timesCompleted: 1, rating: 3 });
    expect(profile.progress['J-self-1'].resumeStep).toBeUndefined();
    expect(profile.collection).toEqual(['card-J-self-1']);
    expect(window.location.hash).toBe('#/area/self');
  });

  it('saves the step when leaving and resumes there', async () => {
    const storage = seededStorage([quietProfile()]);
    const first = renderWithStore(<MissionPlayer missionId="J-self-1" />, { storage });
    await userEvent.click(screen.getByRole('button', { name: '开始' }));
    await userEvent.click(screen.getByRole('button', { name: '下一步' }));
    await userEvent.click(screen.getByRole('button', { name: '先跳过' }));
    expect(screen.getByText('第 4 / 6 步')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '离开' }));
    expect(window.location.hash).toBe('#/area/self');
    first.unmount();
    renderWithStore(<MissionPlayer missionId="J-self-1" />, { storage });
    expect(screen.getByText('第 4 / 6 步')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '先深呼吸一下' })).toBeInTheDocument();
  });

  it('restarts at the first step when the saved step is out of range', () => {
    renderWithStore(<MissionPlayer missionId="J-self-1" />, {
      storage: seededStorage([quietProfile({ 'J-self-1': { timesCompleted: 0, resumeStep: 9 } })]),
    });
    expect(screen.getByText('第 1 / 6 步')).toBeInTheDocument();
  });

  it('records one completion on a double click', async () => {
    const { storage } = renderWithStore(<MissionPlayer missionId="J-self-1" />, {
      storage: seededStorage([quietProfile({ 'J-self-1': { timesCompleted: 0, resumeStep: 5 } })]),
    });
    await userEvent.dblClick(screen.getByRole('button', { name: '完成' }));
    expect(storedData(storage).profiles[0].progress['J-self-1'].timesCompleted).toBe(1);
  });

  it('reads the intro aloud when auto-read is on and stops when leaving', () => {
    const synth = chineseSynth();
    const { unmount } = renderWithStore(<MissionPlayer missionId="J-self-1" />, {
      storage: seededStorage([makeProfile()]),
      speech: createSpeech(speechEnv(synth)),
    });
    expect(synth.spoken[0]?.text).toBe('今天我们来练一练。');
    const cancelled = synth.cancelled;
    act(() => unmount());
    expect(synth.cancelled).toBeGreaterThan(cancelled);
  });

  it('adds the weekly challenge once', async () => {
    const { storage } = renderWithStore(<MissionPlayer missionId="J-self-1" />, {
      storage: seededStorage([quietProfile({ 'J-self-1': { timesCompleted: 0, resumeStep: 4 } })]),
    });
    await userEvent.click(screen.getByRole('button', { name: '加入本周挑战' }));
    expect(screen.getByText('已加入本周挑战')).toBeInTheDocument();
    expect(storedData(storage).profiles[0].challenges).toHaveLength(1);
    expect(screen.queryByRole('button', { name: '加入本周挑战' })).not.toBeInTheDocument();
  });

  it('explains when the mission does not exist', () => {
    renderWithStore(<MissionPlayer missionId="J-ghost-9" />);
    expect(screen.getByRole('heading', { name: '没有找到这一关' })).toBeInTheDocument();
  });

  it('explains when the mission belongs to the other mode', () => {
    renderWithStore(<MissionPlayer missionId="S-relate-2" />);
    expect(screen.getByRole('heading', { name: '这一关属于另一个模式' })).toBeInTheDocument();
  });
});

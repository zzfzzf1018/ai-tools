import { act, fireEvent, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { CalmPlayActivity } from '../../content/types';
import { renderActivity } from '../../test/renderActivity';
import { createLantern, lanternStep, type LanternState } from './logic';

function run(state: LanternState, event: 'press' | 'release' | 'tick', times = 1): LanternState {
  let next = state;
  for (let index = 0; index < times; index += 1) next = lanternStep(next, event);
  return next;
}

afterEach(() => {
  vi.useRealTimers();
});

describe('lanternStep', () => {
  it('advances even when released early, finishes after the rounds and never fails', () => {
    let state = createLantern(5);
    for (let round = 0; round < 5; round += 1) {
      state = run(state, 'press');
      state = run(state, 'tick', 3);
      expect(state.phase).toBe('inhale');
      state = run(state, 'release');
      expect(state.phase).toBe('exhale');
      let guard = 0;
      while (state.round === round && guard < 500) {
        state = run(state, 'tick');
        guard += 1;
      }
      expect(state.round).toBe(round + 1);
    }
    expect(state.done).toBe(true);
    expect(Object.keys(state)).not.toContain('failed');
    expect(run(state, 'press')).toEqual(state);
  });
});

describe('CalmPlayActivity', () => {
  it('lets the child hold to breathe in and finishes after the last lantern', () => {
    vi.useFakeTimers();
    const activity: CalmPlayActivity = {
      type: 'calmplay',
      id: 'cp-1',
      intro: '一起放灯笼。',
      rounds: 1,
    };
    const { onDone } = renderActivity(activity);
    const button = screen.getByRole('button', { name: '按住吸气' });
    fireEvent.pointerDown(button);
    act(() => {
      vi.advanceTimersByTime(1500);
    });
    fireEvent.pointerUp(button);
    act(() => {
      vi.advanceTimersByTime(8000);
    });
    expect(screen.getByText('已放飞 1/1 盏')).toBeInTheDocument();
    expect(onDone).toHaveBeenCalledTimes(1);
  });
});

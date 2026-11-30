import { act, fireEvent, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { BreatheActivity } from '../../content/types';
import { renderActivity } from '../../test/renderActivity';
import { breathTimeline } from './logic';

function breathe(rounds = 2): BreatheActivity {
  return {
    type: 'breathe',
    id: 'br-1',
    intro: '跟着手指慢慢呼吸。',
    pattern: {
      visual: 'finger',
      inhale: 1,
      hold: 0,
      exhale: 1,
      rounds,
      cues: { inhale: '吸气', exhale: '呼气' },
    },
  };
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('breathTimeline', () => {
  it('lists every phase and skips an empty hold', () => {
    const timeline = breathTimeline({ ...breathe().pattern, inhale: 4, exhale: 6 });
    expect(timeline).toEqual([
      { phase: 'inhale', seconds: 4 },
      { phase: 'exhale', seconds: 6 },
      { phase: 'inhale', seconds: 4 },
      { phase: 'exhale', seconds: 6 },
    ]);
    expect(breathTimeline({ ...breathe(1).pattern, hold: 2 })).toHaveLength(3);
  });
});

describe('BreatheActivity', () => {
  it('runs through every round and finishes', () => {
    const { onDone } = renderActivity(breathe());
    fireEvent.click(screen.getByRole('button', { name: '开始' }));
    expect(screen.getByText('吸气')).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByText('呼气')).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(3100);
    });
    expect(screen.getByText('做完啦。感觉怎么样？')).toBeInTheDocument();
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('finishes early when the child stops', () => {
    const { onDone } = renderActivity(breathe(5));
    fireEvent.click(screen.getByRole('button', { name: '开始' }));
    fireEvent.click(screen.getByRole('button', { name: '结束' }));
    expect(onDone).toHaveBeenCalledTimes(1);
  });
});

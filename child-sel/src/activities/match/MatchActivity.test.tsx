import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { createSpeech } from '../../lib/speech';
import { chineseSynth, speechEnv } from '../../test/fakeSpeech';
import { matchActivity } from '../../test/fixtures';
import { renderActivity } from '../../test/renderActivity';
import { isPair, matchDone } from './logic';

describe('match logic', () => {
  it('pairs equal ids and finishes when every pair is matched', () => {
    const activity = matchActivity('m-1');
    expect(isPair('p1', 'p1')).toBe(true);
    expect(isPair('p1', 'p2')).toBe(false);
    expect(matchDone(activity, new Set(['p1', 'p2']))).toBe(false);
    expect(matchDone(activity, new Set(['p1', 'p2', 'p3']))).toBe(true);
  });
});

describe('MatchActivity', () => {
  it('describes emoji cards aloud without making a selection', async () => {
    const synth = chineseSynth();
    const { onDone } = renderActivity(matchActivity('m-1'), {
      speech: createSpeech(speechEnv(synth)),
    });
    await userEvent.click(screen.getByRole('button', { name: '听左边卡片' }));
    expect(synth.spoken[0].text).toContain('开心');
    expect(onDone).not.toHaveBeenCalled();
  });

  it('pairs a left card with its right card and finishes after all pairs', async () => {
    const { onDone } = renderActivity(matchActivity('m-1'));
    for (const [left, right] of [
      ['😊', '开心'],
      ['😢', '难过'],
      ['😠', '生气'],
    ]) {
      await userEvent.click(screen.getByRole('button', { name: left }));
      await userEvent.click(screen.getByRole('button', { name: right }));
    }
    expect(screen.getAllByText('连上了')).toHaveLength(3);
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('shows a gentle hint for a pair that does not belong together', async () => {
    const { onDone } = renderActivity(matchActivity('m-1'));
    await userEvent.click(screen.getByRole('button', { name: '😊' }));
    await userEvent.click(screen.getByRole('button', { name: '生气' }));
    expect(screen.getByRole('status')).toHaveTextContent('它们好像不是一对');
    expect(screen.getByRole('button', { name: '😊' })).toHaveAttribute('aria-pressed', 'false');
    expect(onDone).not.toHaveBeenCalled();
  });
});

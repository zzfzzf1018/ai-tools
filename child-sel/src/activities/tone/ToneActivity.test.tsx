import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { createSpeech } from '../../lib/speech';
import { chineseSynth, speechEnv } from '../../test/fakeSpeech';
import { toneActivity } from '../../test/fixtures';
import { renderActivity } from '../../test/renderActivity';
import { reactionFor, toneDone } from './logic';

describe('tone logic', () => {
  it('finds reactions and finishes only after an assertive tone', () => {
    const activity = toneActivity('t-1', 'junior');
    expect(reactionFor(activity, 'l1', 'assertive')?.kind).toBe('helpful');
    expect(toneDone(new Set(['l1|passive', 'l2|aggressive']))).toBe(false);
    expect(toneDone(new Set(['l1|passive', 'l2|assertive']))).toBe(true);
  });
});

describe('ToneActivity', () => {
  it('shows the reaction for a line and tone and finishes after the assertive tone', async () => {
    const { onDone } = renderActivity(toneActivity('t-1', 'junior'));
    await userEvent.click(screen.getByRole('button', { name: '我现在不想借' }));
    await userEvent.click(screen.getByRole('button', { name: '很冲' }));
    expect(screen.getByText('他有点不明白你的意思。')).toBeInTheDocument();
    expect(onDone).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: '清楚又友好' }));
    expect(screen.getByText('他点点头说好。')).toBeInTheDocument();
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('speaks the line with the chosen tone', async () => {
    const synth = chineseSynth();
    renderActivity(toneActivity('t-1', 'junior'), { speech: createSpeech(speechEnv(synth)) });
    await userEvent.click(screen.getByRole('button', { name: '我用完再借你' }));
    await userEvent.click(screen.getByRole('button', { name: '很冲' }));
    const spoken = synth.spoken.at(-1);
    expect(spoken?.text).toBe('我用完再借你');
    expect(spoken?.rate).toBeCloseTo(1.05 * 1.3);
  });
});

import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import type { ChoiceActivity } from '../../content/types';
import { createSpeech } from '../../lib/speech';
import { chineseSynth, speechEnv } from '../../test/fakeSpeech';
import { choiceActivity } from '../../test/fixtures';
import { renderActivity } from '../../test/renderActivity';
import { choiceDone } from './logic';

describe('choiceDone', () => {
  it('needs a helpful option to have been seen', () => {
    const activity = choiceActivity('c-1');
    expect(choiceDone(activity, new Set(['b', 'c']))).toBe(false);
    expect(choiceDone(activity, new Set(['b', 'a']))).toBe(true);
  });
});

describe('ChoiceActivity', () => {
  it('lets a child listen to the answer choices without selecting them', async () => {
    const activity = choiceActivity('c-1');
    const synth = chineseSynth();
    const { onDone } = renderActivity(activity, { speech: createSpeech(speechEnv(synth)) });
    await userEvent.click(screen.getByRole('button', { name: '听选项' }));
    expect(synth.spoken[0].text).toContain(activity.options[0].text);
    synth.finishCurrent();
    expect(synth.spoken[1].text).toContain(activity.options[1].text);
    expect(onDone).not.toHaveBeenCalled();
  });

  it('shows the feedback of an unhelpful option without finishing', async () => {
    const { onDone } = renderActivity(choiceActivity('c-1'));
    await userEvent.click(screen.getByRole('button', { name: '马上大声喊' }));
    expect(screen.getByText('别人可能会被吓到。')).toBeInTheDocument();
    expect(onDone).not.toHaveBeenCalled();
    expect(document.body.textContent).not.toMatch(/错/);
  });

  it('finishes after a helpful option', async () => {
    const { onDone } = renderActivity(choiceActivity('c-1'));
    await userEvent.click(screen.getByRole('button', { name: '先深呼吸一下' }));
    expect(screen.getByText('身体慢下来，就更好想办法。')).toBeInTheDocument();
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('lets the child look at another option', async () => {
    renderActivity(choiceActivity('c-1'));
    await userEvent.click(screen.getByRole('button', { name: '马上大声喊' }));
    await userEvent.click(screen.getByRole('button', { name: '再看看别的做法' }));
    expect(screen.queryByText('别人可能会被吓到。')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '先走开一会儿' }));
    expect(screen.getByText('可以先离开，等会儿再回来说。')).toBeInTheDocument();
  });

  it('needs a submit with one helpful option for multi choice', async () => {
    const activity: ChoiceActivity = {
      ...choiceActivity('c-2'),
      multi: true,
      prompt: '这一天里，你可能有哪些心情？',
      options: [
        { id: 'a', text: '开心', kind: 'helpful', feedback: '被表扬会开心。' },
        { id: 'b', text: '有点委屈', kind: 'helpful', feedback: '被误会会委屈。' },
        { id: 'c', text: '一点感觉都没有', kind: 'mixed', feedback: '也许心情藏起来了。' },
      ],
    };
    const { onDone } = renderActivity(activity);
    await userEvent.click(screen.getByRole('button', { name: '一点感觉都没有' }));
    await userEvent.click(screen.getByRole('button', { name: '开心' }));
    expect(onDone).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: '选好了' }));
    expect(screen.getByText('被表扬会开心。')).toBeInTheDocument();
    expect(screen.getByText('也许心情藏起来了。')).toBeInTheDocument();
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('works with the keyboard', async () => {
    renderActivity(choiceActivity('c-1'));
    const option = screen.getByRole('button', { name: '先深呼吸一下' });
    while (document.activeElement !== option) await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByText('身体慢下来，就更好想办法。')).toBeInTheDocument();
  });

  it('fires onDone once even on a double click', async () => {
    const { onDone } = renderActivity(choiceActivity('c-1', 'senior'), { band: 'senior' });
    await userEvent.dblClick(screen.getByRole('button', { name: '先深呼吸一下' }));
    await userEvent.click(screen.getByRole('button', { name: '再看看别的做法' }));
    await userEvent.click(screen.getByRole('button', { name: '找朋友聊聊' }));
    expect(onDone).toHaveBeenCalledTimes(1);
  });
});

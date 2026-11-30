import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { SpeechProvider } from '../app/speech';
import { createSpeech } from '../lib/speech';
import { chineseSynth, speechEnv } from '../test/fakeSpeech';
import { SPEECH_UNAVAILABLE_HINT, SpeakButton } from './SpeakButton';

describe('SpeakButton', () => {
  it('is disabled with the hint title when speech is unsupported', () => {
    render(
      <SpeechProvider controller={createSpeech({})}>
        <SpeakButton items={[{ text: '你好' }]} />
      </SpeechProvider>,
    );
    const button = screen.getByRole('button', { name: '朗读' });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('title', SPEECH_UNAVAILABLE_HINT);
  });

  it('speaks its items when clicked', async () => {
    const synth = chineseSynth();
    render(
      <SpeechProvider controller={createSpeech(speechEnv(synth))} rate={0.8}>
        <SpeakButton items={[{ text: '一起说说看' }]} label="听这一句" />
      </SpeechProvider>,
    );
    await userEvent.click(screen.getByRole('button', { name: '听这一句' }));
    expect(synth.spoken[0].text).toBe('一起说说看');
    expect(synth.spoken[0].rate).toBeCloseTo(0.8);
  });
});

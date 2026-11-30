import { afterEach, describe, expect, it, vi } from 'vitest';
import { FakeSynth, chineseSynth, fakeVoice, speechEnv } from '../test/fakeSpeech';
import { createSpeech, speakableText } from './speech';

afterEach(() => {
  vi.useRealTimers();
});

describe('createSpeech', () => {
  it('queues items in order and reports speaking state', () => {
    const synth = chineseSynth();
    const speech = createSpeech(speechEnv(synth));
    const states: boolean[] = [];
    speech.subscribe((state) => states.push(state.speaking));
    speech.speak([{ text: '第一句' }, { text: '第二句' }]);
    expect(synth.spoken.map((utterance) => utterance.text)).toEqual(['第一句']);
    expect(speech.getState()).toMatchObject({ speaking: true, current: '第一句' });
    synth.finishCurrent();
    expect(synth.spoken.map((utterance) => utterance.text)).toEqual(['第一句', '第二句']);
    synth.finishCurrent();
    expect(speech.getState().speaking).toBe(false);
    expect(states.at(-1)).toBe(false);
  });

  it('stop cancels and ignores a late onend from the old generation', () => {
    const synth = chineseSynth();
    const speech = createSpeech(speechEnv(synth));
    speech.speak([{ text: '甲' }, { text: '乙' }]);
    speech.stop();
    expect(synth.cancelled).toBeGreaterThan(0);
    synth.spoken[0].onend?.();
    expect(synth.spoken).toHaveLength(1);
    expect(speech.getState().speaking).toBe(false);
  });

  it('picks a local zh-CN voice that only arrives after voiceschanged', () => {
    const synth = new FakeSynth();
    const speech = createSpeech(speechEnv(synth));
    expect(speech.hasChineseVoice()).toBe(false);
    synth.setVoices([
      fakeVoice('en-US', true, 'David'),
      fakeVoice('zh-CN', false, 'Online'),
      fakeVoice('zh-CN', true, 'Huihui'),
    ]);
    expect(speech.hasChineseVoice()).toBe(true);
    expect(speech.getState().chineseVoice).toBe(true);
    speech.speak([{ text: '你好' }]);
    expect(synth.spoken[0].voice?.name).toBe('Huihui');
    expect(synth.spoken[0].lang).toBe('zh-CN');
  });

  it('never uses an online-only Chinese voice', () => {
    const synth = new FakeSynth();
    synth.voices = [fakeVoice('zh-CN', false, 'Cloud')];
    expect(createSpeech(speechEnv(synth)).hasChineseVoice()).toBe(false);
  });

  it('is a safe no-op without speechSynthesis', () => {
    const speech = createSpeech({});
    expect(speech.supported).toBe(false);
    expect(() => speech.speak([{ text: '你好' }])).not.toThrow();
    expect(() => speech.stop()).not.toThrow();
    expect(speech.getState()).toEqual({ speaking: false, current: null, chineseVoice: false });
  });

  it('watchdog advances when onend never fires', () => {
    vi.useFakeTimers();
    const synth = chineseSynth();
    const speech = createSpeech(speechEnv(synth));
    speech.speak([{ text: '一' }, { text: '二' }]);
    vi.advanceTimersByTime(3400);
    expect(synth.spoken).toHaveLength(1);
    vi.advanceTimersByTime(200);
    expect(synth.spoken).toHaveLength(2);
  });

  it('applies role and tone to pitch and rate', () => {
    const synth = chineseSynth();
    const speech = createSpeech(speechEnv(synth));
    speech.speak([{ text: '嗨', role: 'kid', tone: 'aggressive' }], { rate: 1 });
    expect(synth.spoken[0].pitch).toBeCloseTo(1.43);
    expect(synth.spoken[0].rate).toBeCloseTo(1.365);
  });

  it('skips items that are empty after removing emoji', () => {
    const synth = chineseSynth();
    const speech = createSpeech(speechEnv(synth));
    speech.speak([{ text: '🌟' }, { text: '加油' }]);
    expect(synth.spoken.map((utterance) => utterance.text)).toEqual(['加油']);
  });
});

describe('speakableText', () => {
  it('removes emoji and decorative symbols', () => {
    expect(speakableText('😊开心★')).toBe('开心');
    expect(speakableText('👍🏽 好的 ▶')).toBe('好的');
  });
});

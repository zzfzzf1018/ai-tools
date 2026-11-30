import type { Speaker } from '../content/types';

export class FakeUtterance {
  text: string;
  lang = '';
  voice: SpeechSynthesisVoice | null = null;
  pitch = 1;
  rate = 1;
  onend: (() => void) | null = null;
  onerror: (() => void) | null = null;
  constructor(text: string) {
    this.text = text;
  }
}

export interface FakeVoice {
  name: string;
  lang: string;
  localService: boolean;
  default: boolean;
  voiceURI: string;
}

export function fakeVoice(lang: string, localService = true, name = `voice-${lang}`): FakeVoice {
  return { name, lang, localService, default: false, voiceURI: name };
}

export class FakeSynth {
  spoken: FakeUtterance[] = [];
  voices: FakeVoice[] = [];
  cancelled = 0;
  private listeners: (() => void)[] = [];
  getVoices() {
    return this.voices as unknown as SpeechSynthesisVoice[];
  }
  speak(utterance: FakeUtterance) {
    this.spoken.push(utterance);
  }
  cancel() {
    this.cancelled += 1;
  }
  addEventListener(_type: string, listener: () => void) {
    this.listeners.push(listener);
  }
  removeEventListener(_type: string, listener: () => void) {
    this.listeners = this.listeners.filter((entry) => entry !== listener);
  }
  setVoices(voices: FakeVoice[]) {
    this.voices = voices;
    for (const listener of this.listeners) listener();
  }
  finishCurrent() {
    this.spoken[this.spoken.length - 1]?.onend?.();
  }
}

export function speechEnv(synth: FakeSynth) {
  return {
    synth: synth as unknown as SpeechSynthesis,
    Utterance: FakeUtterance as unknown as typeof SpeechSynthesisUtterance,
  };
}

export function chineseSynth(): FakeSynth {
  const synth = new FakeSynth();
  synth.voices = [fakeVoice('zh-CN', true, 'Huihui')];
  return synth;
}

export type { Speaker };

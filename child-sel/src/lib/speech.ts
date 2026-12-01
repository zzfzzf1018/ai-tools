import { countChars } from '../content/rules';
import type { Speaker, ToneId } from '../content/types';

export type VoiceRole = Speaker;

export interface SpeakItem {
  text: string;
  role?: VoiceRole;
  tone?: ToneId;
}

export interface SpeechState {
  speaking: boolean;
  current: string | null;
  chineseVoice: boolean;
}

export interface SpeechController {
  readonly supported: boolean;
  hasChineseVoice(): boolean;
  speak(items: SpeakItem[], options?: { rate?: number }): void;
  stop(): void;
  subscribe(listener: (state: SpeechState) => void): () => void;
  getState(): SpeechState;
}

export const ROLE_VOICE: Record<VoiceRole, { pitch: number; rate: number }> = {
  guide: { pitch: 1.15, rate: 1 },
  narrator: { pitch: 1, rate: 1 },
  kid: { pitch: 1.3, rate: 1.05 },
  adult: { pitch: 0.85, rate: 0.95 },
};

export const TONE_VOICE: Record<ToneId, { pitch: number; rate: number }> = {
  passive: { pitch: 0.9, rate: 0.8 },
  aggressive: { pitch: 1.1, rate: 1.3 },
  avoidant: { pitch: 1, rate: 0.85 },
  assertive: { pitch: 1, rate: 1 },
  joking: { pitch: 1.25, rate: 1.15 },
};

const DECORATION =
  /\p{Extended_Pictographic}|[\u{1F3FB}-\u{1F3FF}]|\uFE0F|\u200D|\u20E3|[★☆●○▶►✓✔]/gu;

export function speakableText(text: string): string {
  return text.replace(DECORATION, '').replace(/\s+/g, ' ').trim();
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function isChineseVoice(voice: SpeechSynthesisVoice): boolean {
  return voice.lang.toLowerCase().replace('_', '-').startsWith('zh');
}

function pickVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  const local = voices.filter((voice) => voice.localService && isChineseVoice(voice));
  const mainland = local.find((voice) => voice.lang.toLowerCase().replace('_', '-') === 'zh-cn');
  return mainland ?? local[0] ?? null;
}

export function createSpeech(env: {
  synth?: SpeechSynthesis;
  Utterance?: typeof SpeechSynthesisUtterance;
}): SpeechController {
  const { synth, Utterance } = env;
  const supported = Boolean(synth && Utterance);
  const listeners = new Set<(state: SpeechState) => void>();
  let state: SpeechState = { speaking: false, current: null, chineseVoice: false };
  let voice: SpeechSynthesisVoice | null = null;
  let queue: SpeakItem[] = [];
  let generation = 0;
  let rate = 1;
  let watchdog: ReturnType<typeof setTimeout> | null = null;

  function emit(next: Partial<SpeechState>) {
    state = { ...state, ...next };
    for (const listener of listeners) listener(state);
  }

  function refreshVoice() {
    if (!synth) return;
    try {
      voice = pickVoice(synth.getVoices());
    } catch {
      voice = null;
    }
    if (state.chineseVoice !== Boolean(voice)) emit({ chineseVoice: Boolean(voice) });
  }

  function clearWatchdog() {
    if (watchdog !== null) clearTimeout(watchdog);
    watchdog = null;
  }

  function next(current: number) {
    if (current !== generation || !synth || !Utterance) return;
    clearWatchdog();
    const item = queue.shift();
    if (!item) {
      emit({ speaking: false, current: null });
      return;
    }
    const text = speakableText(item.text);
    if (!text) {
      next(current);
      return;
    }
    const utterance = new Utterance(text);
    utterance.lang = 'zh-CN';
    if (voice) utterance.voice = voice;
    const role = ROLE_VOICE[item.role ?? 'narrator'];
    const tone = item.tone ? TONE_VOICE[item.tone] : { pitch: 1, rate: 1 };
    utterance.pitch = clamp(role.pitch * tone.pitch, 0.1, 2);
    utterance.rate = clamp(rate * role.rate * tone.rate, 0.1, 3);
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      next(current);
    };
    utterance.onend = finish;
    utterance.onerror = finish;
    emit({ speaking: true, current: item.text });
    watchdog = setTimeout(finish, Math.max(2000, (countChars(text) * 350) / utterance.rate) + 1500);
    try {
      synth.speak(utterance);
    } catch {
      finish();
    }
  }

  function cancelAll() {
    generation += 1;
    queue = [];
    clearWatchdog();
    try {
      synth?.cancel();
    } catch {
      // 浏览器偶尔在 cancel 时抛错，忽略即可。
    }
  }

  if (synth) {
    refreshVoice();
    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', refreshVoice);
    } else {
      synth.onvoiceschanged = refreshVoice;
    }
  }

  return {
    supported,
    hasChineseVoice: () => Boolean(voice),
    speak(items, options) {
      if (!supported) return;
      cancelAll();
      rate = options?.rate ?? 1;
      queue = [...items];
      next(generation);
    },
    stop() {
      cancelAll();
      if (state.speaking || state.current) emit({ speaking: false, current: null });
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getState: () => state,
  };
}

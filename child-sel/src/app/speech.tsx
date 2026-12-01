import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import type { Line } from '../content/types';
import {
  createSpeech,
  type SpeakItem,
  type SpeechController,
  type SpeechState,
} from '../lib/speech';

interface SpeechContextValue {
  controller: SpeechController;
  rate: number;
}

const SpeechContext = createContext<SpeechContextValue | null>(null);

function browserSpeech(): SpeechController {
  if (typeof window === 'undefined') return createSpeech({});
  return createSpeech({
    synth: 'speechSynthesis' in window ? window.speechSynthesis : undefined,
    Utterance: 'SpeechSynthesisUtterance' in window ? window.SpeechSynthesisUtterance : undefined,
  });
}

export function SpeechProvider({
  controller,
  rate = 1,
  children,
}: {
  controller?: SpeechController;
  rate?: number;
  children: ReactNode;
}) {
  const [speech] = useState<SpeechController>(() => controller ?? browserSpeech());
  useEffect(() => () => speech.stop(), [speech]);
  const value = useMemo(() => ({ controller: speech, rate }), [speech, rate]);
  return <SpeechContext.Provider value={value}>{children}</SpeechContext.Provider>;
}

export interface UseSpeech {
  controller: SpeechController;
  state: SpeechState;
  ready: boolean;
  speak(items: SpeakItem[]): void;
  speakLines(lines: Line[]): void;
  stop(): void;
}

export function useSpeech(): UseSpeech {
  const context = useContext(SpeechContext);
  if (!context) throw new Error('useSpeech must be used inside SpeechProvider');
  const { controller, rate } = context;
  const state = useSyncExternalStore(
    controller.subscribe,
    controller.getState,
    controller.getState,
  );
  const speak = useCallback(
    (items: SpeakItem[]) => controller.speak(items, { rate }),
    [controller, rate],
  );
  const speakLines = useCallback(
    (lines: Line[]) =>
      controller.speak(
        lines.map((line) => ({ text: line.text, role: line.speaker ?? 'narrator' })),
        { rate },
      ),
    [controller, rate],
  );
  const stop = useCallback(() => controller.stop(), [controller]);
  return {
    controller,
    state,
    ready: controller.supported && state.chineseVoice,
    speak,
    speakLines,
    stop,
  };
}

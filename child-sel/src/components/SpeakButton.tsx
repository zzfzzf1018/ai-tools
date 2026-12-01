import { useSpeech } from '../app/speech';
import type { SpeakItem } from '../lib/speech';

export const SPEECH_UNAVAILABLE_HINT = '这台设备暂时不能朗读，可以在「设置」里查看原因';

export function SpeakButton({ items, label = '朗读' }: { items: SpeakItem[]; label?: string }) {
  const { ready, state, speak, stop } = useSpeech();
  const active = state.speaking && items.some((item) => item.text === state.current);
  return (
    <button
      type="button"
      className={`speak-button${active ? ' is-speaking' : ''}`}
      aria-label={label}
      aria-pressed={active}
      title={ready ? label : SPEECH_UNAVAILABLE_HINT}
      disabled={!ready}
      onClick={() => (active ? stop() : speak(items))}
    >
      <span aria-hidden="true">{active ? '⏸' : '🔊'}</span>
    </button>
  );
}

export function SpeakOptions({
  options,
  label = '听选项',
}: {
  options: readonly string[];
  label?: string;
}) {
  if (!options.length) return null;
  return (
    <SpeakButton
      label={label}
      items={options.map((text, index) => ({ text: `第 ${index + 1} 项。${text}` }))}
    />
  );
}

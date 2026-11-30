import type { Band } from '../lib/schema';
import { SpeakButton } from './SpeakButton';

export const GUIDES: Record<Band, { name: string; mark: string; description: string }> = {
  junior: { name: '小信', mark: '🕊️', description: '小镇的送信员，帮大家把心里话送到' },
  senior: { name: '阿青', mark: '青', description: '在小镇做志愿者的高中生' },
};

export function Guide({ band, text }: { band: Band; text: string }) {
  const guide = GUIDES[band];
  return (
    <div className={`guide guide-${band}`}>
      <span className="guide-mark" aria-hidden="true">
        {guide.mark}
      </span>
      <p className="guide-bubble">
        <span className="guide-name">{guide.name}</span>
        <span className="guide-text">{text}</span>
      </p>
      <SpeakButton items={[{ text, role: 'guide' }]} label={`听${guide.name}说`} />
    </div>
  );
}

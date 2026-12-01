import { QUADRANT_LABELS, emotionById } from '../../content/emotions';
import type { Quadrant } from '../../content/types';

export function quadrantOf(emotionId: string): Quadrant {
  const emotion = emotionById(emotionId);
  if (!emotion) throw new Error(`Unknown emotion ${emotionId}`);
  return emotion.quadrant;
}

export function placeWord(
  emotionId: string,
  quadrant: Quadrant,
): { accepted: boolean; hint: string } {
  const actual = quadrantOf(emotionId);
  if (actual === quadrant) return { accepted: true, hint: '' };
  const { energy, feel } = QUADRANT_LABELS[actual];
  return { accepted: false, hint: `它的${energy}，感觉${feel}。` };
}

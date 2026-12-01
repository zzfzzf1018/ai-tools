import { emotionById, isUnpleasant } from '../content/emotions';
import type { Band } from './schema';

export interface CheckinMood {
  emotionIds: string[];
  intensity: number;
}

export function suggestTools(input: CheckinMood, band: Band): [string, string] {
  const quadrant = emotionById(input.emotionIds[0] ?? '')?.quadrant ?? 'low-pleasant';
  switch (quadrant) {
    case 'high-unpleasant':
      return band === 'junior' ? ['soup-breath', 'move'] : ['wave-breath', 'move'];
    case 'low-unpleasant':
      return ['self-talk', 'talk'];
    case 'high-pleasant':
      return ['lantern', 'self-talk'];
    case 'low-pleasant':
      return band === 'junior' ? ['five-finger', 'lantern'] : ['grounding', 'lantern'];
  }
}

export function needsSupportCard(input: CheckinMood): boolean {
  return input.intensity === 5 && input.emotionIds.some(isUnpleasant);
}

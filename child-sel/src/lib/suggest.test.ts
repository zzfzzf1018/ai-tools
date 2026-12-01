import { describe, expect, it } from 'vitest';
import { toolById } from '../content/tools';
import { needsSupportCard, suggestTools } from './suggest';

describe('suggestTools', () => {
  it('suggests two tools available in the band for every quadrant', () => {
    const cases: [string, 'junior' | 'senior', [string, string]][] = [
      ['angry', 'junior', ['soup-breath', 'move']],
      ['anxious', 'senior', ['wave-breath', 'move']],
      ['sad', 'junior', ['self-talk', 'talk']],
      ['happy', 'senior', ['lantern', 'self-talk']],
      ['calm', 'junior', ['five-finger', 'lantern']],
      ['relaxed', 'senior', ['grounding', 'lantern']],
    ];
    for (const [emotion, band, expected] of cases) {
      const tools = suggestTools({ emotionIds: [emotion], intensity: 3 }, band);
      expect(tools).toEqual(expected);
      expect(tools.every((id) => toolById(id)?.bands.includes(band))).toBe(true);
    }
  });

  it('uses the first emotion when several are picked', () => {
    expect(suggestTools({ emotionIds: ['lonely', 'excited'], intensity: 2 }, 'senior')).toEqual([
      'self-talk',
      'talk',
    ]);
  });
});

describe('needsSupportCard', () => {
  it('shows only for an unpleasant emotion at the strongest level', () => {
    expect(needsSupportCard({ emotionIds: ['sad'], intensity: 5 })).toBe(true);
    expect(needsSupportCard({ emotionIds: ['happy', 'scared'], intensity: 5 })).toBe(true);
    expect(needsSupportCard({ emotionIds: ['sad'], intensity: 4 })).toBe(false);
    expect(needsSupportCard({ emotionIds: ['excited'], intensity: 5 })).toBe(false);
  });
});

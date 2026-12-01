import { describe, expect, it } from 'vitest';
import { AREAS } from './areas';
import { EMOTIONS, QUADRANTS, juniorEmotions } from './emotions';
import { HELP } from './help';
import { CALM_TOOLS } from './tools';
import { validateReference } from './validate';

describe('reference data', () => {
  it('has 40 unique emotions, 10 per quadrant, 12 explore emotions with 3 per quadrant', () => {
    expect(new Set(EMOTIONS.map((emotion) => emotion.id)).size).toBe(40);
    for (const quadrant of QUADRANTS) {
      expect(EMOTIONS.filter((emotion) => emotion.quadrant === quadrant)).toHaveLength(10);
      expect(juniorEmotions().filter((emotion) => emotion.quadrant === quadrant)).toHaveLength(3);
    }
    expect(
      juniorEmotions()
        .map((emotion) => emotion.id)
        .sort(),
    ).toEqual([
      'angry',
      'calm',
      'disappointed',
      'excited',
      'grateful',
      'happy',
      'nervous',
      'proud',
      'sad',
      'safe',
      'scared',
      'wronged',
    ]);
  });

  it('lists five areas in spec order', () => {
    expect(AREAS.map((area) => `${area.id}:${area.place}`)).toEqual([
      'self:心情博物馆',
      'manage:冷静公园',
      'others:换位剧场',
      'relate:友谊广场',
      'decide:选择路口',
    ]);
  });

  it('matches the calm tool band table', () => {
    const bands = Object.fromEntries(CALM_TOOLS.map((tool) => [tool.id, tool.bands.join('+')]));
    expect(bands).toEqual({
      'five-finger': 'junior+senior',
      'soup-breath': 'junior',
      'wave-breath': 'senior',
      grounding: 'junior+senior',
      muscle: 'junior+senior',
      move: 'junior+senior',
      'self-talk': 'junior+senior',
      lantern: 'junior+senior',
      talk: 'junior+senior',
    });
  });

  it('keeps the emergency numbers in one verified place', () => {
    expect(HELP.emergency.map((entry) => entry.number)).toEqual(['110', '120', '12356', '12355']);
    expect(HELP.verifiedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('passes the reference validator', () => {
    expect(validateReference()).toEqual([]);
  });
});

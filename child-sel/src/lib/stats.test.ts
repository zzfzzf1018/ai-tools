import { expect, it } from 'vitest';
import { MISSIONS } from '../content';
import { makeProfile } from '../test/render';
import type { CheckIn } from './schema';
import { intensitySeries, moodDistribution, topContexts, weekSummary } from './stats';
import { conversationStarters } from './talk';

const now = new Date(2026, 10, 30, 12);
const makeEntry = (day: number, intensity: number): CheckIn => ({
  id: `c-${day}-${intensity}`,
  at: new Date(2026, 10, day, 9).toISOString(),
  emotionIds: ['sad'],
  intensity,
  contexts: ['friends'],
});

it('aggregates recent records and never counts future days', () => {
  const entries = [makeEntry(2, 4), makeEntry(30, 1), makeEntry(30, 5), makeEntry(31, 5)];
  expect(moodDistribution(entries, 14, now)['low-unpleasant']).toBe(2);
  expect(intensitySeries(entries, 14, now).slice(-2)).toEqual([
    { day: '2026-11-29', average: null },
    { day: '2026-11-30', average: 3 },
  ]);
  expect(topContexts(entries, 14, now)).toEqual([{ context: 'friends', count: 2 }]);
  const questions = conversationStarters(makeProfile({ checkins: entries }), MISSIONS, now);
  expect(questions[1]).toContain('朋友');
  expect(questions.every((question) => question.endsWith('？'))).toBe(true);
});

it('starts the weekly summary on Monday and ignores unknown content', () => {
  const [mission] = MISSIONS;
  const completed = { timesCompleted: 1, completedAt: now.toISOString() };
  const profile = makeProfile({
    checkins: [makeEntry(29, 1), makeEntry(30, 2), makeEntry(30, 4)],
    progress: { [mission.id]: completed, 'unknown-mission': completed },
    challenges: [{ missionId: 'unknown-2', addedAt: now.toISOString() }],
  });
  expect(weekSummary(profile, MISSIONS, now)).toMatchObject({
    checkinDays: 1,
    completed: 1,
    areaCounts: { [mission.area]: 1 },
    activeChallenge: null,
  });
});

import { describe, expect, it } from 'vitest';
import type { AreaId, Mission } from '../content/types';
import { validJuniorMission } from '../test/fixtures';
import { TEST_NOW, makeProfile } from '../test/render';
import type { CheckIn, ContextId } from './schema';
import { recommendMission } from './recommend';

function mission(area: AreaId, order: 1 | 2 | 3 | 4): Mission {
  return {
    ...validJuniorMission(),
    id: `J-${area}-${order}`,
    area,
    order,
    title: `${area}-${order}`,
  };
}

const MISSIONS: Mission[] = (['self', 'manage', 'others', 'relate', 'decide'] as const).flatMap(
  (area) => ([1, 2, 3, 4] as const).map((order) => mission(area, order)),
);

function checkin(index: number, context: ContextId, daysAgo = 1): CheckIn {
  return {
    id: `c-${index}`,
    at: new Date(TEST_NOW.getTime() - daysAgo * 86_400_000).toISOString(),
    emotionIds: ['sad'],
    intensity: 3,
    contexts: [context],
  };
}

function done(...ids: string[]) {
  return Object.fromEntries(ids.map((id) => [id, { timesCompleted: 1 }]));
}

describe('recommendMission', () => {
  it('starts with the first mission of the least-practised area', () => {
    const profile = makeProfile({ progress: done('J-self-1') });
    expect(recommendMission(profile, MISSIONS, TEST_NOW)).toEqual({
      missionId: 'J-manage-1',
      reason: '这里你还没去过',
    });
  });

  it('continues an area when every area has been visited', () => {
    const profile = makeProfile({
      progress: done(
        'J-self-1',
        'J-manage-1',
        'J-others-1',
        'J-relate-1',
        'J-decide-1',
        'J-manage-2',
      ),
    });
    expect(recommendMission(profile, MISSIONS, TEST_NOW)).toEqual({
      missionId: 'J-self-2',
      reason: '接着上次的路走',
    });
  });

  it('boosts friendship missions after two friend check-ins this week', () => {
    const profile = makeProfile({
      progress: done('J-relate-1', 'J-relate-2'),
      checkins: [checkin(1, 'friends'), checkin(2, 'friends')],
    });
    expect(recommendMission(profile, MISSIONS, TEST_NOW)).toEqual({
      missionId: 'J-relate-3',
      reason: '你最近常提到朋友',
    });
  });

  it('boosts decision missions after two online check-ins this week', () => {
    const profile = makeProfile({
      progress: done('J-decide-1', 'J-decide-2'),
      checkins: [checkin(1, 'online'), checkin(2, 'online', 3)],
    });
    expect(recommendMission(profile, MISSIONS, TEST_NOW)?.reason).toBe('你最近常提到网上的事');
  });

  it('ignores check-ins older than seven days', () => {
    const profile = makeProfile({
      progress: done('J-relate-1', 'J-relate-2'),
      checkins: [checkin(1, 'friends', 9), checkin(2, 'friends', 10)],
    });
    expect(recommendMission(profile, MISSIONS, TEST_NOW)?.missionId).toBe('J-self-1');
  });

  it('suggests the least repeated mission when everything is done', () => {
    const progress = Object.fromEntries(
      MISSIONS.map((entry) => [
        entry.id,
        { timesCompleted: 2, completedAt: '2026-11-01T00:00:00Z' },
      ]),
    );
    progress['J-others-3'] = { timesCompleted: 1, completedAt: '2026-11-20T00:00:00Z' };
    const profile = makeProfile({ progress });
    expect(recommendMission(profile, MISSIONS, TEST_NOW)).toEqual({
      missionId: 'J-others-3',
      reason: '再练一次，会更熟练',
    });
  });

  it('ignores unknown mission ids and other bands', () => {
    const profile = makeProfile({ progress: done('J-ghost-1', 'S-self-1') });
    expect(recommendMission(profile, MISSIONS, TEST_NOW)?.missionId).toBe('J-self-1');
    expect(recommendMission(makeProfile({ age: 11 }), MISSIONS, TEST_NOW)).toBeNull();
  });
});

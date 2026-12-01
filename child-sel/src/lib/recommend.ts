import { AREAS } from '../content/areas';
import type { Mission } from '../content/types';
import type { Profile } from './schema';
import { isWithinDays, latestCompletionTime } from './time';

export interface Recommendation {
  missionId: string;
  reason: string;
}

function timesCompleted(profile: Profile, mission: Mission): number {
  return profile.progress[mission.id]?.timesCompleted ?? 0;
}

function completedTime(profile: Profile, mission: Mission, now: Date): number {
  return latestCompletionTime(profile.progress[mission.id], now.getTime()) ?? 0;
}

export function recommendMission(
  profile: Profile,
  missions: Mission[],
  now: Date,
): Recommendation | null {
  const band = missions.filter((mission) => mission.band === profile.band);
  if (!band.length) return null;
  const isDone = (mission: Mission) => timesCompleted(profile, mission) > 0;
  const remaining = band.filter((mission) => !isDone(mission));

  if (!remaining.length) {
    const areaIndex = (mission: Mission) => AREAS.findIndex((area) => area.id === mission.area);
    const [first] = [...band].sort(
      (a, b) =>
        timesCompleted(profile, a) - timesCompleted(profile, b) ||
        completedTime(profile, a, now) - completedTime(profile, b, now) ||
        areaIndex(a) - areaIndex(b) ||
        a.order - b.order,
    );
    return { missionId: first.id, reason: '再练一次，会更熟练' };
  }

  const recent = profile.checkins.filter((checkin) => isWithinDays(checkin.at, 7, now));
  const friends = recent.filter((checkin) => checkin.contexts.includes('friends')).length;
  const online = recent.filter((checkin) => checkin.contexts.includes('online')).length;

  const ranked = AREAS.map((area, index) => {
    const inArea = band.filter((mission) => mission.area === area.id);
    const completed = inArea.filter(isDone).length;
    let score = completed;
    let boost: string | null = null;
    if (area.id === 'relate' && friends >= 2) {
      score -= 2;
      boost = '你最近常提到朋友';
    }
    if (area.id === 'decide' && online >= 2) {
      score -= 2;
      boost = '你最近常提到网上的事';
    }
    const candidates = inArea
      .filter((mission) => !isDone(mission))
      .sort((a, b) => a.order - b.order);
    return { index, score, completed, boost, candidates };
  })
    .filter((entry) => entry.candidates.length > 0)
    .sort(
      (a, b) =>
        a.score - b.score ||
        Number(Boolean(b.boost)) - Number(Boolean(a.boost)) ||
        a.index - b.index,
    );

  const pick = ranked[0];
  const reason = pick.boost ?? (pick.completed === 0 ? '这里你还没去过' : '接着上次的路走');
  return { missionId: pick.candidates[0].id, reason };
}

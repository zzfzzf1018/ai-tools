import { AREAS } from '../content/areas';
import { emotionById } from '../content/emotions';
import { toolById } from '../content/tools';
import type { AreaId, Mission, Quadrant } from '../content/types';
import { CONTEXT_IDS, type CheckIn, type Profile, type ToolUse } from './schema';
import {
  addDays,
  dayKey,
  isWithinDays,
  lastDayKeys,
  latestCompletionTime,
  startOfDay,
  startOfWeek,
} from './time';

function areaCounts(profile: Profile, missions: Mission[], since = -Infinity, until = Infinity) {
  const counts: Record<AreaId, number> = { self: 0, manage: 0, others: 0, relate: 0, decide: 0 };
  for (const { id, area } of missions) {
    const progress = profile.progress[id];
    if (!progress?.timesCompleted) continue;
    const at = latestCompletionTime(progress, until);
    if (at === undefined) continue;
    if (since !== -Infinity && !(at >= since && at <= until)) continue;
    counts[area]++;
  }
  return counts;
}

function summarySince(profile: Profile, missions: Mission[], now: Date, start: number) {
  const end = now.getTime();
  const checkinDays = new Set(
    profile.checkins
      .filter(({ at }) => {
        const date = Date.parse(at);
        return date >= start && date <= end;
      })
      .map(({ at }) => dayKey(new Date(at))),
  ).size;
  const counts = areaCounts(profile, missions, start, end);
  return {
    checkinDays,
    completed: Object.values(counts).reduce((sum, count) => sum + count, 0),
    areaCounts: counts,
    activeChallenge:
      profile.challenges.find(
        ({ missionId, doneAt }) => !doneAt && missions.some(({ id }) => id === missionId),
      ) ?? null,
  };
}

export function weekSummary(profile: Profile, missions: Mission[], now: Date) {
  return summarySince(profile, missions, now, startOfWeek(now).getTime());
}

export function monthSummary(profile: Profile, missions: Mission[], now: Date) {
  return summarySince(profile, missions, now, addDays(startOfDay(now), -29).getTime());
}
function recent(entries: CheckIn[], days: number, now: Date) {
  return entries.filter(({ at }) => isWithinDays(at, days, now));
}

export function moodDistribution(entries: CheckIn[], days: 14 | 30, now: Date) {
  const counts: Record<Quadrant, number> = {
    'high-unpleasant': 0,
    'low-unpleasant': 0,
    'high-pleasant': 0,
    'low-pleasant': 0,
  };
  for (const { emotionIds } of recent(entries, days, now)) {
    for (const id of emotionIds) {
      const emotion = emotionById(id);
      if (emotion) counts[emotion.quadrant]++;
    }
  }
  return counts;
}

export function intensitySeries(entries: CheckIn[], days: 14 | 30, now: Date) {
  const values = recent(entries, days, now);
  return lastDayKeys(days, now).map((day) => {
    const group = values.filter(({ at }) => dayKey(new Date(at)) === day);
    return {
      day,
      average: group.length
        ? group.reduce((sum, entry) => sum + entry.intensity, 0) / group.length
        : null,
    };
  });
}

export function topContexts(entries: CheckIn[], days: 14 | 30, now: Date) {
  const values = recent(entries, days, now);
  return CONTEXT_IDS.map((context) => ({
    context,
    count: values.filter(({ contexts }) => contexts.includes(context)).length,
  }))
    .filter(({ count }) => count > 0)
    .sort((a, b) => b.count - a.count);
}

export function helpfulTools(uses: ToolUse[]) {
  const counts = new Map<string, number>();
  for (const { toolId, after } of uses) {
    if (after === 'better' && toolById(toolId)) counts.set(toolId, (counts.get(toolId) ?? 0) + 1);
  }
  return [...counts]
    .map(([toolId, count]) => ({ toolId, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 3);
}

export function leastPractisedAreas(profile: Profile, missions: Mission[], now: Date): AreaId[] {
  const counts = areaCounts(
    profile,
    missions,
    addDays(startOfDay(now), -29).getTime(),
    now.getTime(),
  );
  const min = Math.min(...Object.values(counts));
  return AREAS.filter(({ id }) => counts[id] === min).map(({ id }) => id);
}

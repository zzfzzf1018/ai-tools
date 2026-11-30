import { JUNIOR_MISSIONS } from './junior';
import { SENIOR_MISSIONS } from './senior';
import type { AreaId, Band, Mission } from './types';

export const MISSIONS: Mission[] = [...JUNIOR_MISSIONS, ...SENIOR_MISSIONS];

const BY_ID = new Map(MISSIONS.map((mission) => [mission.id, mission]));

export function getMission(id: string): Mission | undefined {
  return BY_ID.get(id);
}

export function missionsFor(band: Band, area?: AreaId): Mission[] {
  return MISSIONS.filter(
    (mission) => mission.band === band && (area === undefined || mission.area === area),
  ).sort((a, b) => a.order - b.order);
}

export function rewardMission(rewardId: string): Mission | undefined {
  return rewardId.startsWith('card-') ? getMission(rewardId.slice('card-'.length)) : undefined;
}

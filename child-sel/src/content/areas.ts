import type { Area, AreaId } from './types';

export const AREAS: Area[] = [
  {
    id: 'self',
    place: '心情博物馆',
    emoji: '🏛️',
    skill: '认识自己',
    skillEn: 'Self-awareness',
    tagline: '给感受起名字、找到它从哪来',
  },
  {
    id: 'manage',
    place: '冷静公园',
    emoji: '🌳',
    skill: '管理自己',
    skillEn: 'Self-management',
    tagline: '情绪很大时，先让身体和想法慢下来',
  },
  {
    id: 'others',
    place: '换位剧场',
    emoji: '🎭',
    skill: '理解别人',
    skillEn: 'Social awareness',
    tagline: '站到别人的位置上看一看',
  },
  {
    id: 'relate',
    place: '友谊广场',
    emoji: '⛲',
    skill: '好好相处',
    skillEn: 'Relationship skills',
    tagline: '说出来、听进去、闹僵了能和好',
  },
  {
    id: 'decide',
    place: '选择路口',
    emoji: '🚦',
    skill: '做好选择',
    skillEn: 'Responsible decision-making',
    tagline: '停一停、想几条路、选个对大家都好的',
  },
];

export const AREA_IDS: readonly AreaId[] = AREAS.map((area) => area.id);

export function areaById(id: string): Area | undefined {
  return AREAS.find((area) => area.id === id);
}

export function isAreaId(value: string): value is AreaId {
  return AREA_IDS.includes(value as AreaId);
}

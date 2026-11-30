import { describe, expect, it } from 'vitest';
import { familyCardsFor } from './family-cards';
import { JUNIOR_MISSIONS } from './junior';
import { validateMissions } from './validate';

const JUNIOR_PLAN: [string, string, string[]][] = [
  ['J-self-1', '情绪展厅', ['match', 'choice']],
  ['J-self-2', '身体会说话', ['bodymap', 'sort']],
  ['J-self-3', '心情的音量', ['scale', 'choice']],
  ['J-self-4', '心情调色盘', ['choice', 'choice']],
  ['J-manage-1', '五指呼吸', ['breathe', 'choice']],
  ['J-manage-2', '红绿灯停一停', ['order', 'choice']],
  ['J-manage-3', '柠檬挤挤', ['breathe', 'calmplay']],
  ['J-manage-4', '“还没学会”的魔法', ['sort', 'choice']],
  ['J-others-1', '看懂小信号', ['choice', 'choice']],
  ['J-others-2', '换个位置看看', ['perspective', 'choice']],
  ['J-others-3', '他需要帮忙吗', ['choice', 'order']],
  ['J-others-4', '不一样也很好', ['sort', 'choice']],
  ['J-relate-1', '我可以一起玩吗', ['order', 'choice']],
  ['J-relate-2', '把心里话说出来', ['choice', 'builder']],
  ['J-relate-3', '对不起的四个步骤', ['order', 'story']],
  ['J-relate-4', '不想要，就好好说', ['tone', 'choice']],
  ['J-decide-1', '停-想-选', ['order', 'choice']],
  ['J-decide-2', '告状还是求助', ['sort', 'choice']],
  ['J-decide-3', '网上的小秘密', ['sort', 'choice']],
  ['J-decide-4', '看到有人被欺负', ['choice', 'story']],
];

describe('explore-mode curriculum', () => {
  it('has the planned 20 missions with titles in area order', () => {
    expect(JUNIOR_MISSIONS.map((mission) => [mission.id, mission.title])).toEqual(
      JUNIOR_PLAN.map(([id, title]) => [id, title]),
    );
  });

  it('passes every content rule', () => {
    expect(validateMissions(JUNIOR_MISSIONS)).toEqual([]);
  });

  it('uses the planned engines for every practice', () => {
    expect(
      JUNIOR_MISSIONS.map((mission) => [mission.id, mission.practices.map((p) => p.type)]),
    ).toEqual(JUNIOR_PLAN.map(([id, , types]) => [id, types]));
  });

  it('marks the extension missions', () => {
    expect(
      JUNIOR_MISSIONS.filter((mission) => mission.extension).map((mission) => mission.id),
    ).toEqual([
      'J-self-2',
      'J-others-2',
      'J-relate-3',
      'J-relate-4',
      'J-decide-2',
      'J-decide-3',
      'J-decide-4',
    ]);
  });

  it('points the safety missions to the help station', () => {
    for (const id of ['J-decide-2', 'J-decide-3', 'J-decide-4']) {
      const mission = JUNIOR_MISSIONS.find((entry) => entry.id === id);
      expect(mission?.apply.challenge).toContain('求助站');
    }
  });

  it('has five explore family cards, one per area', () => {
    const cards = familyCardsFor('junior');
    expect(cards.map((card) => card.area)).toEqual([
      'self',
      'manage',
      'others',
      'relate',
      'decide',
    ]);
    expect(cards.every((card) => card.questions.length === 2)).toBe(true);
  });
});

import { describe, expect, it } from 'vitest';
import { EMOTIONS } from './emotions';
import { familyCardsFor } from './family-cards';
import { MISSIONS } from './index';
import { JUNIOR_MISSIONS } from './junior';
import { SENIOR_MISSIONS } from './senior';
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

const SENIOR_PLAN: [string, string, string[]][] = [
  ['S-self-1', '情绪地图', ['moodmap', 'choice']],
  ['S-self-2', '差一点点的情绪', ['sort', 'choice']],
  ['S-self-3', '想法 · 感受 · 行为', ['choice', 'thought']],
  ['S-self-4', '我的优势清单', ['choice', 'choice']],
  ['S-manage-1', '想法侦探', ['thought', 'thought']],
  ['S-manage-2', '考试前的我', ['order', 'choice']],
  ['S-manage-3', '冲动刹车', ['choice', 'calmplay']],
  ['S-manage-4', '时间小管家', ['order', 'sort']],
  ['S-others-1', '三个视角', ['perspective', 'choice']],
  ['S-others-2', '文字里的语气', ['choice', 'sort']],
  ['S-others-3', '被冷落的人', ['choice', 'story']],
  ['S-others-4', '不同的家，不同的规矩', ['perspective', 'choice']],
  ['S-relate-1', '友谊修复', ['choice', 'story']],
  ['S-relate-2', '同伴压力怎么说“不”', ['tone', 'choice']],
  ['S-relate-3', '四步沟通', ['choice', 'builder']],
  ['S-relate-4', '为自己说话', ['choice', 'builder']],
  ['S-decide-1', '勇敢站出来', ['choice', 'story']],
  ['S-decide-2', '群聊风波', ['story', 'choice']],
  ['S-decide-3', '真的假的', ['sort', 'choice']],
  ['S-decide-4', '好秘密和坏秘密', ['sort', 'choice']],
];

describe('advanced-mode curriculum', () => {
  it('has the planned 20 missions with titles in area order', () => {
    expect(SENIOR_MISSIONS.map((mission) => [mission.id, mission.title])).toEqual(
      SENIOR_PLAN.map(([id, title]) => [id, title]),
    );
  });

  it('passes every content rule', () => {
    expect(validateMissions(SENIOR_MISSIONS)).toEqual([]);
  });

  it('uses the planned engines for every practice', () => {
    expect(
      SENIOR_MISSIONS.map((mission) => [mission.id, mission.practices.map((p) => p.type)]),
    ).toEqual(SENIOR_PLAN.map(([id, , types]) => [id, types]));
  });

  it('marks the extension missions', () => {
    expect(
      SENIOR_MISSIONS.filter((mission) => mission.extension).map((mission) => mission.id),
    ).toEqual([
      'S-self-1',
      'S-self-2',
      'S-self-3',
      'S-manage-1',
      'S-others-1',
      'S-others-2',
      'S-relate-1',
      'S-relate-2',
      'S-relate-4',
      'S-decide-1',
      'S-decide-2',
      'S-decide-4',
    ]);
  });

  it('uses the four-step leads in 四步沟通', () => {
    const builder = SENIOR_MISSIONS.find((mission) => mission.id === 'S-relate-3')?.practices[1];
    expect(builder?.type === 'builder' && builder.slots.map((slot) => slot.lead)).toEqual([
      '我看到',
      '我感到',
      '因为我在意',
      '你愿意…吗？',
    ]);
  });

  it('points the safety missions to the help station', () => {
    for (const id of ['S-decide-1', 'S-decide-2', 'S-decide-4']) {
      const mission = SENIOR_MISSIONS.find((entry) => entry.id === id);
      expect(mission?.apply.challenge).toContain('求助站');
    }
  });

  it('has five advanced family cards, one per area', () => {
    expect(familyCardsFor('senior').map((card) => card.area)).toEqual([
      'self',
      'manage',
      'others',
      'relate',
      'decide',
    ]);
  });
});

describe('whole curriculum', () => {
  it('has 40 unique mission ids and passes every rule', () => {
    expect(new Set(MISSIONS.map((mission) => mission.id)).size).toBe(40);
    expect(validateMissions(MISSIONS)).toEqual([]);
  });

  it('keeps every explore emotion reference valid', () => {
    const refs = JUNIOR_MISSIONS.flatMap((mission) =>
      mission.practices.flatMap((activity) =>
        activity.type === 'bodymap'
          ? activity.emotionChoices
          : activity.type === 'perspective'
            ? activity.views.flatMap((view) => view.feelingChoices)
            : [],
      ),
    );
    expect(refs.length).toBeGreaterThan(0);
    expect(refs.every((id) => EMOTIONS.some((emotion) => emotion.id === id))).toBe(true);
  });
});

import { describe, expect, it } from 'vitest';
import {
  bodymapActivity,
  choiceActivity,
  moodmapActivity,
  perspectiveActivity,
  sortActivity,
  storyActivity,
  thoughtActivity,
  toneActivity,
  validJuniorMission,
  validSeniorMission,
} from '../test/fixtures';
import type { ChoiceActivity, Mission, StoryActivity, ToneActivity } from './types';
import { validateMissions } from './validate';

function issuesOf(mission: Mission): string[] {
  return validateMissions([mission]);
}

function expectIssue(mission: Mission, pattern: RegExp) {
  const issues = issuesOf(mission);
  expect(
    issues.some((issue) => pattern.test(issue)),
    issues.join('\n'),
  ).toBe(true);
  expect(issues.every((issue) => issue.startsWith(`${mission.id}:`))).toBe(true);
}

describe('validateMissions', () => {
  it('a valid fixture has no issues', () => {
    expect(issuesOf(validJuniorMission())).toEqual([]);
    expect(issuesOf(validSeniorMission())).toEqual([]);
  });

  it('flags an id that disagrees with band, area or order', () => {
    expectIssue({ ...validJuniorMission(), band: 'senior' }, /id 与模式不一致/);
    expectIssue({ ...validJuniorMission(), area: 'manage' }, /id 与区域不一致/);
    expectIssue({ ...validJuniorMission(), order: 2 }, /id 与顺序不一致/);
  });

  it('flags wrong activity ids and reward id', () => {
    const mission = validJuniorMission();
    mission.practices[1] = { ...sortActivity('wrong'), id: 'wrong' };
    expectIssue(mission, /练习 id 应为 J-self-1-2/);
    expectIssue(
      { ...validJuniorMission(), reward: { ...validJuniorMission().reward, id: 'x' } },
      /奖励 id/,
    );
  });

  it('flags practice counts outside 2–3', () => {
    const mission = validJuniorMission();
    expectIssue({ ...mission, practices: [mission.practices[0]] }, /2–3 个练习/);
  });

  it('flags a choice without a helpful option', () => {
    const mission = validJuniorMission();
    const choice = mission.practices[0] as ChoiceActivity;
    choice.options = choice.options.map((option) => ({ ...option, kind: 'mixed' }));
    expectIssue(mission, /没有 helpful 选项/);
  });

  it('flags a junior choice with four options and a multi choice with one helpful', () => {
    const mission = validJuniorMission();
    mission.practices[0] = choiceActivity('J-self-1-1', 'senior');
    expectIssue(mission, /选项数应为 2–3/);
    const multi = validJuniorMission();
    (multi.practices[0] as ChoiceActivity).multi = true;
    expectIssue(multi, /多选题至少需要 2 个 helpful/);
  });

  it('flags missing tone reactions and the wrong tone set', () => {
    const mission = validSeniorMission();
    const tone = mission.practices[0] as ToneActivity;
    tone.reactions = tone.reactions.filter((reaction) => reaction.toneId !== 'avoidant');
    expectIssue(mission, /缺少 l1\|avoidant/);
    const junior = validJuniorMission();
    junior.practices[1] = toneActivity('J-self-1-2', 'senior');
    expectIssue(junior, /语气应为 passive\/aggressive\/assertive/);
  });

  it('flags an unreachable story node and fewer than three endings', () => {
    const mission = validSeniorMission();
    const story = mission.practices[1] as StoryActivity;
    story.nodes.push({
      id: 'island',
      text: '没人来这里。',
      choices: [{ id: 'z', text: '回去', next: 'n1', kind: 'mixed' }],
    });
    expectIssue(mission, /节点 island 无法到达/);
    const few = validSeniorMission();
    const fewStory = few.practices[1] as StoryActivity;
    fewStory.nodes = fewStory.nodes.filter((node) => node.id !== 'e3');
    (fewStory.nodes[1].choices ?? [])[1].next = 'e2';
    expectIssue(few, /结局少于 3 个/);
  });

  it('flags sort accepts outside buckets', () => {
    const mission = validJuniorMission();
    const sort = sortActivity('J-self-1-2');
    sort.items[0].accept = ['nowhere'];
    mission.practices[1] = sort;
    expectIssue(mission, /accept 不合法/);
  });

  it('flags perspective view counts per band and band-only engines', () => {
    const junior = validJuniorMission();
    junior.practices[1] = perspectiveActivity('J-self-1-2', 'senior');
    expectIssue(junior, /视角数应为 2/);
    const seniorThought = validSeniorMission();
    seniorThought.practices[1] = thoughtActivity('S-relate-2-2');
    expect(issuesOf(seniorThought)).toEqual([]);
    const juniorThought = validJuniorMission();
    juniorThought.practices[1] = thoughtActivity('J-self-1-2');
    expectIssue(juniorThought, /想法侦探只用于进阶模式/);
    const seniorBody = validSeniorMission();
    seniorBody.practices[1] = bodymapActivity('S-relate-2-2');
    expectIssue(seniorBody, /身体信号地图只用于探索模式/);
  });

  it('flags unknown emotions and advanced-only emotions in explore missions', () => {
    const unknown = validSeniorMission();
    unknown.practices[1] = moodmapActivity('S-relate-2-2', ['happy', 'sad', 'calm', 'ghost']);
    expectIssue(unknown, /不存在的情绪 ghost/);
    const junior = validJuniorMission();
    junior.practices[1] = moodmapActivity('J-self-1-2', ['happy', 'sad', 'calm', 'anxious']);
    expectIssue(junior, /探索模式不能用情绪 anxious/);
  });

  it('flags banned words, allows 生病 and limits 焦虑 to advanced mode', () => {
    const mission = validJuniorMission();
    (mission.practices[0] as ChoiceActivity).options[1].feedback = '这样做有点笨。';
    expectIssue(mission, /禁用词「笨」/);
    const ill = validJuniorMission();
    ill.apply.challenge = '同学生病了，去问候他。';
    expect(issuesOf(ill)).toEqual([]);
    const worried = validJuniorMission();
    worried.parentTip = '孩子焦虑时陪着他。';
    expectIssue(worried, /禁用词「焦虑」/);
    const senior = validSeniorMission();
    senior.parentTip = '孩子焦虑时陪着他。';
    expect(issuesOf(senior)).toEqual([]);
  });

  it('flags a 26-character explore sentence', () => {
    const mission = validJuniorMission();
    mission.goal = '一二三四五六七八九十一二三四五六七八九十一二三四五六。';
    expectIssue(mission, /超过 25 字/);
  });

  it('flags a missing whenToUse for advanced skill cards', () => {
    const mission = validSeniorMission();
    mission.reward = { ...mission.reward, whenToUse: undefined };
    expectIssue(mission, /whenToUse/);
  });

  it('flags hotline numbers in mission text', () => {
    const mission = validJuniorMission();
    mission.apply.challenge = '难受时可以打 12356。';
    expectIssue(mission, /不能直接写求助号码/);
  });

  it('flags duplicate mission ids', () => {
    expect(validateMissions([validJuniorMission(), validJuniorMission()])).toContain(
      '重复的关卡 id J-self-1',
    );
  });

  it('accepts a valid story in an explore mission', () => {
    const mission = validJuniorMission();
    mission.practices[1] = storyActivity('J-self-1-2');
    expect(issuesOf(mission)).toEqual([]);
  });
});

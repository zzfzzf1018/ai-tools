import { storyGraphIssues } from '../activities/story/logic';
import { isValidDate } from '../lib/time';
import { AREAS } from './areas';
import { EMOTIONS, QUADRANTS, emotionById } from './emotions';
import { FAMILY_CARDS } from './family-cards';
import { HELP } from './help';
import {
  TEXT_LIMITS,
  allTexts,
  collectTexts,
  countChars,
  findBannedWords,
  sentences,
} from './rules';
import { CALM_TOOLS } from './tools';
import type { Activity, Band, ChoiceActivity, Mission, OptionKind, ToneId } from './types';

const MISSION_ID = /^([JS])-(self|manage|others|relate|decide)-([1-4])$/;
const HOTLINE = /(?<!\d)(110|120|12356|12355)(?!\d)/;
const JUNIOR_TONES: readonly ToneId[] = ['passive', 'aggressive', 'assertive'];
const SENIOR_TONES: readonly ToneId[] = ['passive', 'aggressive', 'avoidant', 'assertive'];

function sameSet<T>(a: readonly T[], b: readonly T[]): boolean {
  return a.length === b.length && a.every((value) => b.includes(value));
}

function duplicates(values: readonly string[]): string[] {
  const seen = new Set<string>();
  const repeated = new Set<string>();
  for (const value of values) {
    if (seen.has(value)) repeated.add(value);
    seen.add(value);
  }
  return [...repeated];
}

function countKind(items: readonly { kind: OptionKind }[], kind: OptionKind): number {
  return items.filter((item) => item.kind === kind).length;
}

function checkChoice(choice: ChoiceActivity, band: Band, report: (issue: string) => void) {
  const [min, max] = band === 'junior' ? [2, 3] : [3, 4];
  if (choice.options.length < min || choice.options.length > max) {
    report(`${choice.id} 选项数应为 ${min}–${max}`);
  }
  const helpful = countKind(choice.options, 'helpful');
  if (helpful < 1) report(`${choice.id} 没有 helpful 选项`);
  if (choice.multi && helpful < 2) report(`${choice.id} 多选题至少需要 2 个 helpful 选项`);
  for (const option of choice.options) {
    if (!option.feedback.trim()) report(`${choice.id}.${option.id} 缺少反馈`);
  }
  for (const id of duplicates(choice.options.map((option) => option.id))) {
    report(`${choice.id} 重复的选项 id ${id}`);
  }
}

function emotionRefs(activity: Activity): string[] {
  switch (activity.type) {
    case 'moodmap':
      return activity.emotionIds;
    case 'bodymap':
      return activity.emotionChoices;
    case 'perspective':
      return activity.views.flatMap((view) => [...view.feelingChoices, ...view.feelingAnswer]);
    default:
      return [];
  }
}

function checkActivity(activity: Activity, mission: Mission, report: (issue: string) => void) {
  const band = mission.band;
  switch (activity.type) {
    case 'choice':
      checkChoice(activity, band, report);
      break;
    case 'match':
      if (activity.pairs.length < 3) report(`${activity.id} 至少需要 3 组配对`);
      break;
    case 'sort': {
      const buckets = activity.buckets.map((bucket) => bucket.id);
      if (activity.buckets.length < 2) report(`${activity.id} 至少需要 2 个篮子`);
      for (const item of activity.items) {
        if (!item.accept.length || !item.accept.every((id) => buckets.includes(id))) {
          report(`${activity.id}.${item.id} 的 accept 不合法`);
        }
      }
      break;
    }
    case 'order':
      if (activity.steps.length < 3) report(`${activity.id} 至少需要 3 个步骤`);
      break;
    case 'scale':
      if (activity.max <= activity.min) report(`${activity.id} 刻度范围不合法`);
      if (activity.labels.length < 2) report(`${activity.id} 至少需要 2 个刻度标签`);
      break;
    case 'bodymap':
      if (band !== 'junior') report(`${activity.id} 身体信号地图只用于探索模式`);
      if (activity.parts.length < 2) report(`${activity.id} 至少需要 2 个身体部位`);
      for (const id of duplicates(activity.parts.map((part) => part.id))) {
        report(`${activity.id} 重复的身体部位 ${id}`);
      }
      break;
    case 'moodmap':
      if (activity.emotionIds.length < 4) report(`${activity.id} 至少需要 4 个情绪词`);
      break;
    case 'thought':
      if (band !== 'senior') report(`${activity.id} 想法侦探只用于进阶模式`);
      if (
        !activity.trapAnswer.length ||
        !activity.trapAnswer.every((id) => activity.trapChoices.includes(id))
      ) {
        report(`${activity.id} trapAnswer 必须来自 trapChoices`);
      }
      if (countKind(activity.balanced, 'helpful') < 1) {
        report(`${activity.id} 没有 helpful 的平衡想法`);
      }
      break;
    case 'perspective': {
      const expected = band === 'junior' ? 2 : 3;
      if (activity.views.length !== expected) report(`${activity.id} 视角数应为 ${expected}`);
      for (const view of activity.views) {
        if (!view.feelingAnswer.every((id) => view.feelingChoices.includes(id))) {
          report(`${activity.id}.${view.id} feelingAnswer 必须来自 feelingChoices`);
        }
        if (!view.intentChoices.some((intent) => intent.id === view.intentAnswer)) {
          report(`${activity.id}.${view.id} intentAnswer 不存在`);
        }
      }
      checkChoice(activity.final, band, report);
      break;
    }
    case 'tone': {
      const expected = band === 'junior' ? JUNIOR_TONES : SENIOR_TONES;
      if (!sameSet(activity.tones, expected)) {
        report(`${activity.id} 语气应为 ${expected.join('/')}`);
      }
      for (const line of activity.lines) {
        for (const tone of activity.tones) {
          if (!activity.reactions.some((r) => r.lineId === line.id && r.toneId === tone)) {
            report(`${activity.id} 缺少 ${line.id}|${tone} 的反应`);
          }
        }
      }
      if (!activity.reactions.some((r) => r.toneId === 'assertive' && r.kind === 'helpful')) {
        report(`${activity.id} 没有 helpful 的坚定友好反应`);
      }
      break;
    }
    case 'builder':
      if (!activity.slots.length) report(`${activity.id} 至少需要 1 个填空`);
      for (const slot of activity.slots) {
        if (!slot.chips.length && !slot.allowFree) report(`${activity.id}.${slot.id} 没有词卡`);
      }
      break;
    case 'story':
      for (const issue of storyGraphIssues(activity)) report(`${activity.id} ${issue}`);
      break;
    case 'breathe':
      if (
        activity.pattern.inhale <= 0 ||
        activity.pattern.exhale <= 0 ||
        activity.pattern.rounds <= 0
      ) {
        report(`${activity.id} 呼吸节奏不合法`);
      }
      break;
    case 'calmplay':
      if (activity.rounds <= 0) report(`${activity.id} 轮数不合法`);
      break;
  }
  for (const id of emotionRefs(activity)) {
    const emotion = emotionById(id);
    if (!emotion) report(`${activity.id} 引用了不存在的情绪 ${id}`);
    else if (band === 'junior' && !emotion.junior)
      report(`${activity.id} 探索模式不能用情绪 ${id}`);
  }
}

function checkTexts(mission: Mission, report: (issue: string) => void) {
  const limits = TEXT_LIMITS[mission.band];
  for (const entry of collectTexts(mission)) {
    const length = countChars(entry.text);
    if (length > limits[entry.field]) {
      report(`${entry.where} 有 ${length} 字，超过 ${entry.field} 上限 ${limits[entry.field]}`);
    }
    for (const sentence of sentences(entry.text)) {
      if (countChars(sentence) > limits.sentence) {
        report(`${entry.where} 的句子「${sentence}」超过 ${limits.sentence} 字`);
      }
    }
  }
  for (const text of allTexts(mission)) {
    for (const word of findBannedWords(text, mission.band)) {
      report(`出现禁用词「${word}」：${text}`);
    }
    if (HOTLINE.test(text)) report(`关卡文字里不能直接写求助号码：${text}`);
  }
}

export function validateMission(mission: Mission): string[] {
  const issues: string[] = [];
  const report = (issue: string) => issues.push(`${mission.id}: ${issue}`);
  const match = MISSION_ID.exec(mission.id);
  if (!match) report('id 格式不正确');
  else {
    if ((match[1] === 'J') !== (mission.band === 'junior')) report('id 与模式不一致');
    if (match[2] !== mission.area) report('id 与区域不一致');
    if (Number(match[3]) !== mission.order) report('id 与顺序不一致');
  }
  if (mission.intro.length < 1 || mission.intro.length > 3) report('开场应有 1–3 句');
  if (mission.teach.points.length < 1 || mission.teach.points.length > 3) {
    report('学一学应有 1–3 条要点');
  }
  if (mission.practices.length < 2 || mission.practices.length > 3) report('练一练应有 2–3 个练习');
  mission.practices.forEach((activity, index) => {
    if (activity.id !== `${mission.id}-${index + 1}`)
      report(`第 ${index + 1} 个练习 id 应为 ${mission.id}-${index + 1}`);
    checkActivity(activity, mission, report);
  });
  if (!mission.goal.trim() || !mission.apply.challenge.trim() || !mission.parentTip.trim()) {
    report('goal / apply / parentTip 不能为空');
  }
  if (mission.reward.id !== `card-${mission.id}`) report(`奖励 id 应为 card-${mission.id}`);
  if (mission.band === 'senior' && !mission.reward.whenToUse?.trim()) {
    report('进阶模式的技能卡需要 whenToUse');
  }
  checkTexts(mission, report);
  return issues;
}

export function validateMissions(missions: Mission[]): string[] {
  const issues: string[] = [];
  for (const id of duplicates(missions.map((mission) => mission.id))) {
    issues.push(`重复的关卡 id ${id}`);
  }
  for (const mission of missions) issues.push(...validateMission(mission));
  return issues;
}

export function validateReference(): string[] {
  const issues: string[] = [];
  if (EMOTIONS.length !== 40) issues.push(`情绪词应有 40 个，现在 ${EMOTIONS.length} 个`);
  for (const id of duplicates(EMOTIONS.map((emotion) => emotion.id))) {
    issues.push(`重复的情绪 id ${id}`);
  }
  for (const quadrant of QUADRANTS) {
    const inQuadrant = EMOTIONS.filter((emotion) => emotion.quadrant === quadrant);
    if (inQuadrant.length !== 10) issues.push(`${quadrant} 应有 10 个情绪词`);
    if (inQuadrant.filter((emotion) => emotion.junior).length !== 3) {
      issues.push(`${quadrant} 应有 3 个探索模式情绪词`);
    }
  }
  if (AREAS.map((area) => area.id).join(',') !== 'self,manage,others,relate,decide') {
    issues.push('区域顺序不正确');
  }
  for (const id of duplicates(CALM_TOOLS.map((tool) => tool.id))) {
    issues.push(`重复的工具 id ${id}`);
  }
  for (const tool of CALM_TOOLS) {
    if (!tool.bands.length) issues.push(`${tool.id} 没有适用模式`);
    if (tool.kind === 'breath' && !tool.pattern) issues.push(`${tool.id} 缺少呼吸节奏`);
    if (!tool.steps.length) issues.push(`${tool.id} 没有步骤`);
  }
  const numbers = HELP.emergency.map((entry) => entry.number).join(',');
  if (numbers !== '110,120,12356,12355') issues.push(`求助号码不正确：${numbers}`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(HELP.verifiedAt) || !isValidDate(HELP.verifiedAt)) {
    issues.push('求助号码核对日期不正确');
  }
  for (const id of duplicates(FAMILY_CARDS.map((card) => card.id))) {
    issues.push(`重复的家庭任务卡 ${id}`);
  }
  for (const card of FAMILY_CARDS) {
    if (card.id !== `fc-${card.band}-${card.area}`) issues.push(`家庭任务卡 id 不正确：${card.id}`);
    if (card.questions.length !== 2 || card.questions.some((question) => !question.trim())) {
      issues.push(`${card.id} 需要 2 个问题`);
    }
    for (const text of [card.practice, ...card.questions, card.parentTip]) {
      for (const word of findBannedWords(text, card.band))
        issues.push(`${card.id} 出现禁用词「${word}」`);
    }
  }
  return issues;
}

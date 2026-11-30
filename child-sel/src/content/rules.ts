import type { Band, Mission } from './types';

export const BANNED: readonly string[] = [
  '抑郁症',
  '焦虑症',
  '多动症',
  '自闭症',
  '障碍',
  '治疗',
  '矫正',
  '病',
  '笨',
  '蠢',
  '丢人',
  '胆小鬼',
  '坏孩子',
  '答错',
  '错误',
  '你错了',
];
export const ALLOWED_PHRASES: readonly string[] = ['生病', '看病'];
export const SENIOR_ONLY_WORDS: readonly string[] = ['焦虑'];

export type TextField =
  'sentence' | 'intro' | 'teach' | 'prompt' | 'option' | 'feedback' | 'reward';
export type BlockField = Exclude<TextField, 'sentence'>;

export const TEXT_LIMITS: Record<Band, Record<TextField, number>> = {
  junior: {
    sentence: 25,
    intro: 60,
    teach: 60,
    prompt: 60,
    option: 16,
    feedback: 40,
    reward: 30,
  },
  senior: {
    sentence: Number.POSITIVE_INFINITY,
    intro: 150,
    teach: 150,
    prompt: 150,
    option: 40,
    feedback: 80,
    reward: 60,
  },
};

const COUNTED = /[\p{Script=Han}\p{L}\p{N}]/u;

export function countChars(text: string): number {
  let count = 0;
  for (const character of text) if (COUNTED.test(character)) count += 1;
  return count;
}

export function sentences(text: string): string[] {
  return text
    .split(/[。！？!?；;\n]/)
    .map((part) => part.trim())
    .filter(Boolean);
}

export interface CollectedText {
  field: BlockField;
  text: string;
  where: string;
}

export function collectTexts(mission: Mission): CollectedText[] {
  const texts: CollectedText[] = [];
  const add = (field: BlockField, text: string | undefined, where: string) => {
    if (text) texts.push({ field, text, where });
  };
  add('option', mission.title, 'title');
  add('prompt', mission.goal, 'goal');
  add('intro', mission.intro.map((line) => line.text).join(''), 'intro');
  add('teach', [mission.teach.idea, ...mission.teach.points].join(''), 'teach');
  add('prompt', mission.apply.challenge, 'apply');
  add('option', mission.reward.title, 'reward.title');
  add('reward', mission.reward.text, 'reward.text');
  add('reward', mission.reward.whenToUse, 'reward.whenToUse');
  for (const activity of mission.practices) {
    const at = (suffix: string) => `${activity.id}.${suffix}`;
    switch (activity.type) {
      case 'choice':
        add('prompt', activity.prompt, at('prompt'));
        for (const option of activity.options) {
          add('option', option.text, at(option.id));
          add('feedback', option.feedback, at(`${option.id}.feedback`));
        }
        break;
      case 'match':
        add('prompt', activity.prompt, at('prompt'));
        for (const pair of activity.pairs) {
          add('option', pair.left, at(`${pair.id}.left`));
          add('option', pair.right, at(`${pair.id}.right`));
        }
        break;
      case 'sort':
        add('prompt', activity.prompt, at('prompt'));
        for (const bucket of activity.buckets) add('option', bucket.label, at(bucket.id));
        for (const item of activity.items) {
          add('option', item.text, at(item.id));
          add('feedback', item.hint, at(`${item.id}.hint`));
        }
        break;
      case 'order':
        add('prompt', activity.prompt, at('prompt'));
        for (const step of activity.steps) add('option', step.text, at(step.id));
        add('feedback', activity.hint, at('hint'));
        break;
      case 'scale':
        add('prompt', activity.prompt, at('prompt'));
        activity.labels.forEach((label, index) => add('option', label, at(`label${index}`)));
        add('feedback', activity.explain, at('explain'));
        break;
      case 'bodymap':
        add('prompt', activity.prompt, at('prompt'));
        for (const part of activity.parts) {
          part.sensations.forEach((text, index) => add('option', text, at(`${part.id}${index}`)));
        }
        add('feedback', activity.explain, at('explain'));
        break;
      case 'moodmap':
        add('prompt', activity.prompt, at('prompt'));
        add('feedback', activity.explain, at('explain'));
        break;
      case 'thought':
        add('prompt', activity.event, at('event'));
        add('prompt', activity.autoThought, at('autoThought'));
        for (const option of activity.balanced) {
          add('option', option.text, at(option.id));
          add('feedback', option.feedback, at(`${option.id}.feedback`));
        }
        add('option', activity.before.feeling, at('before.feeling'));
        add('option', activity.before.action, at('before.action'));
        add('option', activity.after.feeling, at('after.feeling'));
        add('option', activity.after.action, at('after.action'));
        activity.template?.forEach((text, index) => add('option', text, at(`template${index}`)));
        break;
      case 'perspective':
        add('prompt', activity.scene, at('scene'));
        for (const view of activity.views) {
          add('option', view.who, at(`${view.id}.who`));
          for (const intent of view.intentChoices) add('option', intent.text, at(intent.id));
          add('feedback', view.inner, at(`${view.id}.inner`));
        }
        add('prompt', activity.final.prompt, at('final.prompt'));
        for (const option of activity.final.options) {
          add('option', option.text, at(`final.${option.id}`));
          add('feedback', option.feedback, at(`final.${option.id}.feedback`));
        }
        break;
      case 'tone':
        add('prompt', activity.scene, at('scene'));
        for (const line of activity.lines) add('option', line.text, at(line.id));
        for (const reaction of activity.reactions) {
          add('feedback', reaction.reaction, at(`${reaction.lineId}|${reaction.toneId}`));
        }
        break;
      case 'builder':
        add('prompt', activity.scene, at('scene'));
        for (const slot of activity.slots) {
          add('option', slot.lead, at(`${slot.id}.lead`));
          slot.chips.forEach((chip, index) => add('option', chip, at(`${slot.id}.${index}`)));
        }
        add('feedback', activity.example, at('example'));
        break;
      case 'story':
        add('option', activity.title, at('title'));
        for (const node of activity.nodes) {
          add('prompt', node.text, at(node.id));
          for (const choice of node.choices ?? []) add('option', choice.text, at(choice.id));
          if (node.ending) {
            add('option', node.ending.title, at(`${node.id}.ending`));
            add('feedback', node.ending.reflection, at(`${node.id}.reflection`));
          }
        }
        break;
      case 'breathe':
        add('prompt', activity.intro, at('intro'));
        add('option', activity.pattern.cues.inhale, at('cue.inhale'));
        add('option', activity.pattern.cues.hold, at('cue.hold'));
        add('option', activity.pattern.cues.exhale, at('cue.exhale'));
        break;
      case 'calmplay':
        add('prompt', activity.intro, at('intro'));
        break;
    }
  }
  return texts;
}

export function allTexts(mission: Mission): string[] {
  return [...collectTexts(mission).map((entry) => entry.text), mission.parentTip];
}

export function findBannedWords(text: string, band: Band): string[] {
  let scrubbed = text;
  for (const phrase of ALLOWED_PHRASES) scrubbed = scrubbed.split(phrase).join('');
  const found = BANNED.filter((word) => scrubbed.includes(word));
  if (band === 'junior') {
    found.push(...SENIOR_ONLY_WORDS.filter((word) => scrubbed.includes(word)));
  }
  return found;
}

import type { Emotion, Quadrant } from './types';

export const QUADRANT_LABELS: Record<Quadrant, { energy: string; feel: string; label: string }> = {
  'high-unpleasant': { energy: '能量高', feel: '不太舒服', label: '能量高 · 不愉快' },
  'high-pleasant': { energy: '能量高', feel: '舒服', label: '能量高 · 愉快' },
  'low-unpleasant': { energy: '能量低', feel: '不太舒服', label: '能量低 · 不愉快' },
  'low-pleasant': { energy: '能量低', feel: '舒服', label: '能量低 · 愉快' },
};

export const QUADRANTS: readonly Quadrant[] = [
  'high-unpleasant',
  'high-pleasant',
  'low-unpleasant',
  'low-pleasant',
];

export const EMOTIONS: Emotion[] = [
  // 能量高 · 不愉快
  {
    id: 'angry',
    name: '生气',
    emoji: '😠',
    quadrant: 'high-unpleasant',
    junior: true,
    explain: '觉得不公平或被冒犯，心里冒火。',
  },
  {
    id: 'scared',
    name: '害怕',
    emoji: '😨',
    quadrant: 'high-unpleasant',
    junior: true,
    explain: '觉得有危险，想躲开或找人帮忙。',
  },
  {
    id: 'nervous',
    name: '紧张',
    emoji: '😬',
    quadrant: 'high-unpleasant',
    junior: true,
    explain: '要做一件重要的事，心怦怦跳。',
  },
  {
    id: 'irritated',
    name: '烦躁',
    emoji: '😤',
    quadrant: 'high-unpleasant',
    junior: false,
    explain: '小事一件接一件，心里像有小虫子乱爬。',
  },
  {
    id: 'furious',
    name: '愤怒',
    emoji: '😡',
    quadrant: 'high-unpleasant',
    junior: false,
    explain: '非常生气，火气大到快要压不住。',
  },
  {
    id: 'anxious',
    name: '焦虑',
    emoji: '😰',
    quadrant: 'high-unpleasant',
    junior: false,
    explain: '担心的事一直在脑子里打转，停不下来。',
  },
  {
    id: 'panicked',
    name: '慌张',
    emoji: '😵',
    quadrant: 'high-unpleasant',
    junior: false,
    explain: '事情突然发生，脑子一下子乱了。',
  },
  {
    id: 'jealous',
    name: '嫉妒',
    emoji: '😒',
    quadrant: 'high-unpleasant',
    junior: false,
    explain: '看到别人拥有你想要的，心里酸酸的。',
  },
  {
    id: 'embarrassed',
    name: '尴尬',
    emoji: '😳',
    quadrant: 'high-unpleasant',
    junior: false,
    explain: '在别人面前出了状况，想找个地方躲起来。',
  },
  {
    id: 'stressed',
    name: '有压力',
    emoji: '😣',
    quadrant: 'high-unpleasant',
    junior: false,
    explain: '要做的事又多又难，像背着很重的书包。',
  },
  // 能量高 · 愉快
  {
    id: 'happy',
    name: '开心',
    emoji: '😊',
    quadrant: 'high-pleasant',
    junior: true,
    explain: '心里亮亮的，想笑，想跟人分享。',
  },
  {
    id: 'excited',
    name: '兴奋',
    emoji: '🤩',
    quadrant: 'high-pleasant',
    junior: true,
    explain: '特别期待，身体好像停不下来。',
  },
  {
    id: 'proud',
    name: '自豪',
    emoji: '🏅',
    quadrant: 'high-pleasant',
    junior: true,
    explain: '做成了一件不容易的事，想让别人看看。',
  },
  {
    id: 'thrilled',
    name: '激动',
    emoji: '😆',
    quadrant: 'high-pleasant',
    junior: false,
    explain: '好事就在眼前，心跳得快快的。',
  },
  {
    id: 'hopeful',
    name: '期待',
    emoji: '🌟',
    quadrant: 'high-pleasant',
    junior: false,
    explain: '想到接下来的事，就忍不住盼着。',
  },
  {
    id: 'curious',
    name: '好奇',
    emoji: '🤔',
    quadrant: 'high-pleasant',
    junior: false,
    explain: '很想知道答案，想去试试看。',
  },
  {
    id: 'surprised',
    name: '惊喜',
    emoji: '😲',
    quadrant: 'high-pleasant',
    junior: false,
    explain: '没想到的好事突然出现了。',
  },
  {
    id: 'energized',
    name: '充满干劲',
    emoji: '💪',
    quadrant: 'high-pleasant',
    junior: false,
    explain: '浑身有力气，想马上动手去做。',
  },
  {
    id: 'confident',
    name: '自信',
    emoji: '😎',
    quadrant: 'high-pleasant',
    junior: false,
    explain: '相信自己能做到，敢去试一试。',
  },
  {
    id: 'amused',
    name: '好笑',
    emoji: '😂',
    quadrant: 'high-pleasant',
    junior: false,
    explain: '看到有趣的事，忍不住笑出声。',
  },
  // 能量低 · 不愉快
  {
    id: 'sad',
    name: '难过',
    emoji: '😢',
    quadrant: 'low-unpleasant',
    junior: true,
    explain: '失去了什么或事情不如意，想哭。',
  },
  {
    id: 'disappointed',
    name: '失望',
    emoji: '😞',
    quadrant: 'low-unpleasant',
    junior: true,
    explain: '本来很期待，结果没有发生。',
  },
  {
    id: 'wronged',
    name: '委屈',
    emoji: '🥺',
    quadrant: 'low-unpleasant',
    junior: true,
    explain: '明明不怪你，却被误会或被批评。',
  },
  {
    id: 'lonely',
    name: '孤单',
    emoji: '😔',
    quadrant: 'low-unpleasant',
    junior: false,
    explain: '身边好像没有人懂你、陪你。',
  },
  {
    id: 'frustrated',
    name: '沮丧',
    emoji: '😩',
    quadrant: 'low-unpleasant',
    junior: false,
    explain: '努力了还是不行，有点想放弃。',
  },
  {
    id: 'regretful',
    name: '懊恼',
    emoji: '🤦',
    quadrant: 'low-unpleasant',
    junior: false,
    explain: '后悔自己刚才那样做，想重来一次。',
  },
  {
    id: 'guilty',
    name: '内疚',
    emoji: '😖',
    quadrant: 'low-unpleasant',
    junior: false,
    explain: '觉得自己让别人受了委屈，心里过意不去。',
  },
  {
    id: 'bored',
    name: '无聊',
    emoji: '🥱',
    quadrant: 'low-unpleasant',
    junior: false,
    explain: '没什么想做的，时间过得好慢。',
  },
  {
    id: 'tired',
    name: '疲惫',
    emoji: '😪',
    quadrant: 'low-unpleasant',
    junior: false,
    explain: '身体和心都累了，只想休息。',
  },
  {
    id: 'lost',
    name: '失落',
    emoji: '😶',
    quadrant: 'low-unpleasant',
    junior: false,
    explain: '好像少了点什么，心里空空的。',
  },
  // 能量低 · 愉快
  {
    id: 'calm',
    name: '平静',
    emoji: '😌',
    quadrant: 'low-pleasant',
    junior: true,
    explain: '心里静静的，呼吸慢慢的。',
  },
  {
    id: 'safe',
    name: '安心',
    emoji: '🤗',
    quadrant: 'low-pleasant',
    junior: true,
    explain: '知道有人在、没事了，心放下来了。',
  },
  {
    id: 'grateful',
    name: '感激',
    emoji: '🙏',
    quadrant: 'low-pleasant',
    junior: true,
    explain: '别人帮了你，心里暖暖的想说谢谢。',
  },
  {
    id: 'relaxed',
    name: '放松',
    emoji: '😮‍💨',
    quadrant: 'low-pleasant',
    junior: false,
    explain: '肩膀松下来，身体软软的。',
  },
  {
    id: 'content',
    name: '满足',
    emoji: '😋',
    quadrant: 'low-pleasant',
    junior: false,
    explain: '觉得刚刚好，不再想要更多。',
  },
  {
    id: 'comfortable',
    name: '舒服',
    emoji: '🛋️',
    quadrant: 'low-pleasant',
    junior: false,
    explain: '身体和心都很舒适。',
  },
  {
    id: 'at-ease',
    name: '自在',
    emoji: '🍃',
    quadrant: 'low-pleasant',
    junior: false,
    explain: '不用装，做自己就很好。',
  },
  {
    id: 'warm',
    name: '温暖',
    emoji: '☀️',
    quadrant: 'low-pleasant',
    junior: false,
    explain: '被关心、被照顾，心里热乎乎的。',
  },
  {
    id: 'steady',
    name: '踏实',
    emoji: '🧱',
    quadrant: 'low-pleasant',
    junior: false,
    explain: '准备好了，心里有底。',
  },
  {
    id: 'understood',
    name: '被理解',
    emoji: '🤝',
    quadrant: 'low-pleasant',
    junior: false,
    explain: '有人明白你的感受，不用多解释。',
  },
];

const BY_ID = new Map(EMOTIONS.map((emotion) => [emotion.id, emotion]));

export function emotionById(id: string): Emotion | undefined {
  return BY_ID.get(id);
}

export function juniorEmotions(): Emotion[] {
  return EMOTIONS.filter((emotion) => emotion.junior);
}

export function emotionsFor(band: 'junior' | 'senior'): Emotion[] {
  return band === 'junior' ? juniorEmotions() : EMOTIONS;
}

export function isUnpleasant(id: string): boolean {
  const quadrant = emotionById(id)?.quadrant;
  return quadrant === 'high-unpleasant' || quadrant === 'low-unpleasant';
}

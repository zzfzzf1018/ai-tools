import type { ThoughtActivity, TrapId } from '../../content/types';

export type ThoughtStep = 'event' | 'trap' | 'balanced' | 'compare';

export const TRAP_LABELS: Record<TrapId, { name: string; explain: string }> = {
  'mind-reading': { name: '读心术', explain: '以为自己知道别人在想什么。' },
  catastrophizing: { name: '灾难化', explain: '把事情往最坏的方向想。' },
  'all-or-nothing': { name: '全或无', explain: '不是全好就是全坏，没有中间。' },
  labeling: { name: '给自己贴标签', explain: '因为一件事，就给自己下结论。' },
  'only-negative': { name: '只看坏的', explain: '只看到不好的部分，忽略了好的。' },
};

export function trapFeedback(
  activity: ThoughtActivity,
  picked: readonly TrapId[],
): { matched: TrapId[]; missed: TrapId[] } {
  return {
    matched: activity.trapAnswer.filter((trap) => picked.includes(trap)),
    missed: activity.trapAnswer.filter((trap) => !picked.includes(trap)),
  };
}

export function trapNames(traps: readonly TrapId[]): string {
  return traps.map((trap) => TRAP_LABELS[trap].name).join('、');
}

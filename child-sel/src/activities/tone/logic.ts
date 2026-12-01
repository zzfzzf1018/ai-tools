import type { ToneActivity, ToneId, ToneReaction } from '../../content/types';

export const TONE_LABELS: Record<ToneId, string> = {
  passive: '小声含糊',
  aggressive: '很冲',
  avoidant: '躲开不说',
  assertive: '清楚又友好',
  joking: '开玩笑带过',
};

export function reactionFor(
  activity: ToneActivity,
  lineId: string,
  toneId: ToneId,
): ToneReaction | undefined {
  return activity.reactions.find(
    (reaction) => reaction.lineId === lineId && reaction.toneId === toneId,
  );
}

export function toneDone(seen: ReadonlySet<string>): boolean {
  return [...seen].some((key) => key.endsWith('|assertive'));
}

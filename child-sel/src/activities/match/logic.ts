import type { MatchActivity } from '../../content/types';

export function isPair(leftId: string, rightId: string): boolean {
  return leftId === rightId;
}

export function matchDone(activity: MatchActivity, matched: ReadonlySet<string>): boolean {
  return activity.pairs.every((pair) => matched.has(pair.id));
}

import type { ChoiceActivity } from '../../content/types';

export function choiceDone(activity: ChoiceActivity, seen: ReadonlySet<string>): boolean {
  return activity.options.some((option) => option.kind === 'helpful' && seen.has(option.id));
}

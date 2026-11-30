import type { OrderActivity } from '../../content/types';

export function placeNext(
  activity: OrderActivity,
  placed: readonly string[],
  stepId: string,
): { accepted: boolean; hint?: string } {
  return activity.steps[placed.length]?.id === stepId
    ? { accepted: true }
    : { accepted: false, hint: activity.hint };
}

export function orderDone(activity: OrderActivity, placed: readonly string[]): boolean {
  return (
    placed.length === activity.steps.length &&
    activity.steps.every((step, index) => placed[index] === step.id)
  );
}

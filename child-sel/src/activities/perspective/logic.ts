import type { PerspectiveActivity } from '../../content/types';

export function perspectiveDone(
  viewed: ReadonlySet<string>,
  finalDone: boolean,
  activity: PerspectiveActivity,
): boolean {
  return finalDone && activity.views.every((view) => viewed.has(view.id));
}

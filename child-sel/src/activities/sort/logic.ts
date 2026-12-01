import type { SortActivity } from '../../content/types';

export function placeItem(
  activity: SortActivity,
  itemId: string,
  bucketId: string,
): { accepted: boolean; hint?: string } {
  const item = activity.items.find((entry) => entry.id === itemId);
  if (!item) return { accepted: false };
  return item.accept.includes(bucketId) ? { accepted: true } : { accepted: false, hint: item.hint };
}

export function sortDone(
  activity: SortActivity,
  placed: Readonly<Record<string, string>>,
): boolean {
  return activity.items.every((item) => item.accept.includes(placed[item.id]));
}

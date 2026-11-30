import type { BodyPartId } from '../../lib/schema';

export function bodymapDone(marked: Readonly<Partial<Record<BodyPartId, string>>>): boolean {
  return Object.values(marked).filter(Boolean).length >= 2;
}

// 人形图上热点的位置（百分比）。
export const PART_POSITIONS: Record<BodyPartId, { x: number; y: number }> = {
  head: { x: 50, y: 5 },
  face: { x: 50, y: 14 },
  throat: { x: 50, y: 23 },
  shoulders: { x: 24, y: 29 },
  chest: { x: 50, y: 37 },
  belly: { x: 50, y: 50 },
  hands: { x: 85, y: 55 },
  legs: { x: 50, y: 78 },
};

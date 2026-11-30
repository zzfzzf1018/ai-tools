import type { BuilderActivity } from '../../content/types';
import { LIMITS } from '../../lib/schema';

export function clampFree(text: string): string {
  return Array.from(text.trim()).slice(0, LIMITS.freeTextChars).join('').trim();
}

export function composeSentence(
  activity: BuilderActivity,
  picks: Readonly<Record<string, string>>,
): string {
  const parts = activity.slots.map((slot) => {
    const value = picks[slot.id]?.trim() || '___';
    return slot.lead.includes('…') ? slot.lead.replace('…', value) : `${slot.lead}${value}`;
  });
  const sentence = parts.join('，');
  return /[。！？!?]$/.test(sentence) ? sentence : `${sentence}。`;
}

export function builderComplete(
  activity: BuilderActivity,
  picks: Readonly<Record<string, string>>,
): boolean {
  return activity.slots.every((slot) => Boolean(picks[slot.id]?.trim()));
}

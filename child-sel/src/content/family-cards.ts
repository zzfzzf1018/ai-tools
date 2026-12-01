import { JUNIOR_FAMILY_CARDS } from './junior/family';
import { SENIOR_FAMILY_CARDS } from './senior/family';
import type { AreaId, Band, FamilyCard } from './types';

export const FAMILY_CARDS: FamilyCard[] = [...JUNIOR_FAMILY_CARDS, ...SENIOR_FAMILY_CARDS];

export function familyCardsFor(band: Band): FamilyCard[] {
  return FAMILY_CARDS.filter((card) => card.band === band);
}

export function familyCardFor(band: Band, area: AreaId): FamilyCard | undefined {
  return FAMILY_CARDS.find((card) => card.band === band && card.area === area);
}

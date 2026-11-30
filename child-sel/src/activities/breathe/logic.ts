import type { BreathPattern } from '../../content/types';

export type BreathPhase = 'inhale' | 'hold' | 'exhale';

export function breathTimeline(pattern: BreathPattern): { phase: BreathPhase; seconds: number }[] {
  const round: { phase: BreathPhase; seconds: number }[] = [
    { phase: 'inhale', seconds: pattern.inhale },
    { phase: 'hold', seconds: pattern.hold },
    { phase: 'exhale', seconds: pattern.exhale },
  ];
  const phases = round.filter((entry) => entry.seconds > 0);
  return Array.from({ length: pattern.rounds }, () => phases).flat();
}

export function cueFor(pattern: BreathPattern, phase: BreathPhase): string {
  if (phase === 'inhale') return pattern.cues.inhale;
  if (phase === 'exhale') return pattern.cues.exhale;
  return pattern.cues.hold ?? '停一停';
}

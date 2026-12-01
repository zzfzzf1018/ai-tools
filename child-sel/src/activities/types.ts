import type { Activity, Band } from '../content/types';

export type ActivityEvent =
  { type: 'story-ending'; storyId: string; endingId: string } | { type: 'say-it' };

export interface ActivityProps<A extends Activity> {
  activity: A;
  band: Band;
  onDone(): void;
  onEvent?(event: ActivityEvent): void;
}

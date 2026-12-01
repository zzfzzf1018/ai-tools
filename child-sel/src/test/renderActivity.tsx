import { render } from '@testing-library/react';
import { vi } from 'vitest';
import { ActivityHost } from '../activities/ActivityHost';
import type { ActivityEvent } from '../activities/types';
import { SpeechProvider } from '../app/speech';
import type { Activity, Band } from '../content/types';
import { createSpeech, type SpeechController } from '../lib/speech';

export function renderActivity(
  activity: Activity,
  {
    band = 'junior',
    speech = createSpeech({}),
    endingsSeen,
  }: { band?: Band; speech?: SpeechController; endingsSeen?: readonly string[] } = {},
) {
  const onDone = vi.fn();
  const events: ActivityEvent[] = [];
  const result = render(
    <SpeechProvider controller={speech}>
      <ActivityHost
        activity={activity}
        band={band}
        onDone={onDone}
        onEvent={(event) => events.push(event)}
        endingsSeen={endingsSeen}
      />
    </SpeechProvider>,
  );
  return { ...result, onDone, events };
}

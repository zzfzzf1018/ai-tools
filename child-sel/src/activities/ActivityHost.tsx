import { useCallback, useRef, type ReactNode } from 'react';
import type { Activity, Band } from '../content/types';
import { BodyMapActivity } from './bodymap/BodyMapActivity';
import { BreatheActivity } from './breathe/BreatheActivity';
import { BuilderActivity } from './builder/BuilderActivity';
import { CalmPlayActivity } from './calmplay/CalmPlayActivity';
import { ChoiceActivity } from './choice/ChoiceActivity';
import { MatchActivity } from './match/MatchActivity';
import { MoodMapActivity } from './moodmap/MoodMapActivity';
import { OrderActivity } from './order/OrderActivity';
import { PerspectiveActivity } from './perspective/PerspectiveActivity';
import { ScaleActivity } from './scale/ScaleActivity';
import { SortActivity } from './sort/SortActivity';
import { StoryActivity } from './story/StoryActivity';
import { ThoughtActivity } from './thought/ThoughtActivity';
import { ToneActivity } from './tone/ToneActivity';
import type { ActivityEvent } from './types';

export interface ActivityHostProps {
  activity: Activity;
  band: Band;
  onDone(): void;
  onEvent?(event: ActivityEvent): void;
  endingsSeen?: readonly string[];
}

export function ActivityHost({ activity, band, onDone, onEvent, endingsSeen }: ActivityHostProps) {
  const finished = useRef(false);
  const done = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    onDone();
  }, [onDone]);
  const shared = { band, onDone: done, onEvent };

  let content: ReactNode;
  switch (activity.type) {
    case 'choice':
      content = <ChoiceActivity activity={activity} {...shared} />;
      break;
    case 'match':
      content = <MatchActivity activity={activity} {...shared} />;
      break;
    case 'sort':
      content = <SortActivity activity={activity} {...shared} />;
      break;
    case 'order':
      content = <OrderActivity activity={activity} {...shared} />;
      break;
    case 'scale':
      content = <ScaleActivity activity={activity} {...shared} />;
      break;
    case 'bodymap':
      content = <BodyMapActivity activity={activity} {...shared} />;
      break;
    case 'moodmap':
      content = <MoodMapActivity activity={activity} {...shared} />;
      break;
    case 'thought':
      content = <ThoughtActivity activity={activity} {...shared} />;
      break;
    case 'perspective':
      content = <PerspectiveActivity activity={activity} {...shared} />;
      break;
    case 'tone':
      content = <ToneActivity activity={activity} {...shared} />;
      break;
    case 'builder':
      content = <BuilderActivity activity={activity} {...shared} />;
      break;
    case 'story':
      content = <StoryActivity activity={activity} {...shared} endingsSeen={endingsSeen} />;
      break;
    case 'breathe':
      content = <BreatheActivity activity={activity} {...shared} />;
      break;
    case 'calmplay':
      content = <CalmPlayActivity activity={activity} {...shared} />;
      break;
  }

  return (
    <div className="activity" data-activity-type={activity.type}>
      {content}
    </div>
  );
}

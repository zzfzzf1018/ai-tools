import { useCallback, useRef, type ReactNode } from 'react';
import type { Activity, Band } from '../content/types';
import { BodyMapActivity } from './bodymap/BodyMapActivity';
import { ChoiceActivity } from './choice/ChoiceActivity';
import { MatchActivity } from './match/MatchActivity';
import { MoodMapActivity } from './moodmap/MoodMapActivity';
import { OrderActivity } from './order/OrderActivity';
import { PerspectiveActivity } from './perspective/PerspectiveActivity';
import { ScaleActivity } from './scale/ScaleActivity';
import { SortActivity } from './sort/SortActivity';
import { ThoughtActivity } from './thought/ThoughtActivity';
import type { ActivityEvent } from './types';

export interface ActivityHostProps {
  activity: Activity;
  band: Band;
  onDone(): void;
  onEvent?(event: ActivityEvent): void;
  endingsSeen?: readonly string[];
}

export function ActivityHost({ activity, band, onDone, onEvent }: ActivityHostProps) {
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
    default:
      content = (
        <>
          <p>这个练习还在准备中。</p>
          <button type="button" className="btn btn-secondary" onClick={done}>
            先跳过
          </button>
        </>
      );
  }

  return (
    <div className="activity" data-activity-type={activity.type}>
      {content}
    </div>
  );
}

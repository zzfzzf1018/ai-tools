import { useState } from 'react';
import type { MoodMapActivity as MoodMapData } from '../../content/types';
import { ActivityPrompt, FeedbackCard } from '../common';
import type { ActivityProps } from '../types';
import { MoodMap } from './MoodMap';

export function MoodMapActivity({ activity, onDone }: ActivityProps<MoodMapData>) {
  const [finished, setFinished] = useState(false);
  return (
    <>
      <ActivityPrompt text={activity.prompt} />
      <p className="activity-hint">先点一个词，再点它属于的区域。</p>
      <MoodMap
        mode="place"
        emotionIds={activity.emotionIds}
        seed={activity.id}
        onDone={() => {
          setFinished(true);
          onDone();
        }}
      />
      {finished && <FeedbackCard text={activity.explain} />}
    </>
  );
}

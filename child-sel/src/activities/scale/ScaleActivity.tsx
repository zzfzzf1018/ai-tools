import { useId, useState } from 'react';
import type { ScaleActivity as Scale } from '../../content/types';
import { ActivityPrompt, FeedbackCard } from '../common';
import type { ActivityProps } from '../types';

export function ScaleActivity({ activity, onDone }: ActivityProps<Scale>) {
  const [value, setValue] = useState(Math.round((activity.min + activity.max) / 2));
  const [submitted, setSubmitted] = useState(false);
  const promptId = useId();
  const outputId = useId();

  return (
    <>
      <ActivityPrompt text={activity.prompt} id={promptId} />
      <div className="scale">
        <input
          type="range"
          min={activity.min}
          max={activity.max}
          step={1}
          value={value}
          aria-labelledby={promptId}
          aria-describedby={outputId}
          onChange={(event) => {
            setValue(Number(event.target.value));
            setSubmitted(false);
          }}
        />
        <output id={outputId} className="scale-value">
          {value}
        </output>
        <div className="scale-labels" aria-hidden="true">
          {activity.labels.map((label) => (
            <span key={label}>{label}</span>
          ))}
        </div>
      </div>
      <button
        type="button"
        className="btn btn-primary"
        onClick={() => {
          setSubmitted(true);
          onDone();
        }}
      >
        就是这么多
      </button>
      {submitted && <FeedbackCard text={activity.explain} />}
    </>
  );
}

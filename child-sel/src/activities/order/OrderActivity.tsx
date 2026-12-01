import { useMemo, useState } from 'react';
import { SpeakOptions } from '../../components/SpeakButton';
import type { OrderActivity as Order } from '../../content/types';
import { shuffle } from '../../lib/shuffle';
import { ActivityPrompt, StatusLine } from '../common';
import type { ActivityProps } from '../types';
import { orderDone, placeNext } from './logic';

export function OrderActivity({ activity, onDone }: ActivityProps<Order>) {
  const pool = useMemo(() => shuffle(activity.steps, activity.id), [activity.steps, activity.id]);
  const [placed, setPlaced] = useState<readonly string[]>([]);
  const [message, setMessage] = useState('');

  function pick(stepId: string) {
    const result = placeNext(activity, placed, stepId);
    if (!result.accepted) {
      setMessage(result.hint ?? '再想一想。');
      return;
    }
    const next = [...placed, stepId];
    setPlaced(next);
    setMessage(next.length === activity.steps.length ? '排好啦。' : '接着排下一步。');
    if (orderDone(activity, next)) onDone();
  }

  return (
    <>
      <ActivityPrompt text={activity.prompt} />
      <p className="activity-hint">按顺序一步一步点。</p>
      <SpeakOptions
        label="听还没排的步骤"
        options={pool.filter((step) => !placed.includes(step.id)).map(({ text }) => text)}
      />
      <ol className="order-sequence" aria-label="排好的顺序">
        {placed.map((id, index) => (
          <li key={id} className="order-step">
            <span className="order-number" aria-hidden="true">
              {index + 1}
            </span>
            {activity.steps.find((step) => step.id === id)?.text}
          </li>
        ))}
      </ol>
      {placed.length < activity.steps.length && (
        <ul className="card-pool" aria-label="还没排的步骤">
          {pool
            .filter((step) => !placed.includes(step.id))
            .map((step) => (
              <li key={step.id}>
                <button type="button" className="option option-card" onClick={() => pick(step.id)}>
                  {step.text}
                </button>
              </li>
            ))}
        </ul>
      )}
      <StatusLine message={message} />
    </>
  );
}

import { useMemo, useState } from 'react';
import { SpeakOptions } from '../../components/SpeakButton';
import type { SortActivity as Sort } from '../../content/types';
import { shuffle } from '../../lib/shuffle';
import { ActivityPrompt, StatusLine } from '../common';
import type { ActivityProps } from '../types';
import { placeItem, sortDone } from './logic';

export function SortActivity({ activity, onDone }: ActivityProps<Sort>) {
  const order = useMemo(() => shuffle(activity.items, activity.id), [activity.items, activity.id]);
  const [selected, setSelected] = useState<string | null>(null);
  const [placed, setPlaced] = useState<Readonly<Record<string, string>>>({});
  const [message, setMessage] = useState('');
  const pool = order.filter((item) => !placed[item.id]);

  function drop(bucketId: string) {
    if (!selected) {
      setMessage('先点一张卡片，再点篮子。');
      return;
    }
    const result = placeItem(activity, selected, bucketId);
    setSelected(null);
    if (!result.accepted) {
      setMessage(result.hint ?? '再想一想。');
      return;
    }
    const next = { ...placed, [selected]: bucketId };
    setPlaced(next);
    setMessage('放好了。');
    if (sortDone(activity, next)) onDone();
  }

  return (
    <>
      <ActivityPrompt text={activity.prompt} />
      <p className="activity-hint">先点一张卡片，再点它该去的篮子。</p>
      <div className="choice-row">
        <SpeakOptions label="听待分的卡片" options={pool.map(({ text }) => text)} />
        <SpeakOptions label="听篮子的名字" options={activity.buckets.map(({ label }) => label)} />
      </div>
      {pool.length > 0 && (
        <ul className="card-pool" aria-label="待分的卡片">
          {pool.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                className="option option-card"
                aria-pressed={selected === item.id}
                onClick={() => setSelected(selected === item.id ? null : item.id)}
              >
                {item.text}
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="bucket-row">
        {activity.buckets.map((bucket) => (
          <div key={bucket.id} className="bucket" role="group" aria-label={bucket.label}>
            <button
              type="button"
              className="bucket-target"
              aria-label={`放进「${bucket.label}」`}
              onClick={() => drop(bucket.id)}
            >
              <span className="bucket-label">{bucket.label}</span>
              <span className="bucket-action" aria-hidden="true">
                放到这里
              </span>
            </button>
            <ul className="bucket-items">
              {activity.items
                .filter((item) => placed[item.id] === bucket.id)
                .map((item) => (
                  <li key={item.id}>{item.text}</li>
                ))}
            </ul>
          </div>
        ))}
      </div>
      <StatusLine message={message} />
    </>
  );
}

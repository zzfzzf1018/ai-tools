import { useMemo, useState } from 'react';
import { SpeakOptions } from '../../components/SpeakButton';
import { EMOTIONS } from '../../content/emotions';
import type { MatchActivity as Match } from '../../content/types';
import { shuffle } from '../../lib/shuffle';
import { ActivityPrompt, StatusLine } from '../common';
import type { ActivityProps } from '../types';
import { isPair, matchDone } from './logic';

export function MatchActivity({ activity, onDone }: ActivityProps<Match>) {
  const rights = useMemo(
    () => shuffle(activity.pairs, `${activity.id}-right`),
    [activity.pairs, activity.id],
  );
  const [left, setLeft] = useState<string | null>(null);
  const [right, setRight] = useState<string | null>(null);
  const [matched, setMatched] = useState<ReadonlySet<string>>(new Set());
  const [message, setMessage] = useState('');

  function attempt(leftId: string, rightId: string) {
    setLeft(null);
    setRight(null);
    if (!isPair(leftId, rightId)) {
      setMessage('再看看：它们好像不是一对。');
      return;
    }
    const next = new Set(matched).add(leftId);
    setMatched(next);
    setMessage('对上啦。');
    if (matchDone(activity, next)) onDone();
  }

  return (
    <>
      <ActivityPrompt text={activity.prompt} />
      <p className="activity-hint">先点左边一张，再点右边和它配对的一张。</p>
      <div className="choice-row">
        <SpeakOptions
          label="听左边卡片"
          options={activity.pairs.map(
            ({ left }) => EMOTIONS.find(({ emoji }) => emoji === left)?.name ?? left,
          )}
        />
        <SpeakOptions label="听右边卡片" options={rights.map(({ right }) => right)} />
      </div>
      <div className="match-board">
        <ul className="match-column" aria-label="左边">
          {activity.pairs.map((pair) => (
            <li key={pair.id} className="match-cell">
              <button
                type="button"
                className="option option-card"
                aria-pressed={left === pair.id}
                disabled={matched.has(pair.id)}
                onClick={() => (right ? attempt(pair.id, right) : setLeft(pair.id))}
              >
                {pair.left}
              </button>
              {matched.has(pair.id) && <span className="match-done">连上了</span>}
            </li>
          ))}
        </ul>
        <ul className="match-column" aria-label="右边">
          {rights.map((pair) => (
            <li key={pair.id} className="match-cell">
              <button
                type="button"
                className="option option-card"
                aria-pressed={right === pair.id}
                disabled={matched.has(pair.id)}
                onClick={() => (left ? attempt(left, pair.id) : setRight(pair.id))}
              >
                {pair.right}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <StatusLine message={message} />
    </>
  );
}

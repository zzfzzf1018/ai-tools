import { useEffect, useMemo, useRef, useState } from 'react';
import type { BreathPattern, BreatheActivity as Breathe } from '../../content/types';
import { ActivityPrompt } from '../common';
import type { ActivityProps } from '../types';
import { breathTimeline, cueFor } from './logic';

const VISUAL_MARK: Record<BreathPattern['visual'], string> = {
  finger: '🖐️',
  wave: '🌊',
  lemon: '🍋',
  soup: '🍜',
};

interface Position {
  index: number;
  remaining: number;
}

export function BreathPacer({ pattern, onFinish }: { pattern: BreathPattern; onFinish(): void }) {
  const timeline = useMemo(() => breathTimeline(pattern), [pattern]);
  const [position, setPosition] = useState<Position | null>(null);
  const [finished, setFinished] = useState(false);
  const latest = useRef<Position | null>(null);
  const finishRef = useRef(onFinish);
  const running = position !== null;
  const perRound = timeline.length / Math.max(1, pattern.rounds);

  useEffect(() => {
    finishRef.current = onFinish;
  });

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      const current = latest.current;
      if (!current) return;
      let next: Position | null = null;
      if (current.remaining > 1) next = { ...current, remaining: current.remaining - 1 };
      else if (current.index + 1 < timeline.length) {
        next = { index: current.index + 1, remaining: timeline[current.index + 1].seconds };
      }
      latest.current = next;
      setPosition(next);
      if (!next) {
        setFinished(true);
        finishRef.current();
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [running, timeline]);

  function start() {
    const first = { index: 0, remaining: timeline[0]?.seconds ?? 1 };
    latest.current = first;
    setFinished(false);
    setPosition(first);
  }

  function stop() {
    latest.current = null;
    setPosition(null);
    setFinished(true);
    finishRef.current();
  }

  const current = position ? timeline[position.index] : null;
  return (
    <div className="breath">
      <div
        className="breath-circle"
        data-phase={current?.phase ?? 'idle'}
        style={{ transitionDuration: `${current?.seconds ?? 0.3}s` }}
        aria-hidden="true"
      >
        <span>{VISUAL_MARK[pattern.visual]}</span>
      </div>
      <div className="breath-status" aria-live="polite">
        {current && position ? (
          <>
            <p className="breath-cue">{cueFor(pattern, current.phase)}</p>
            <p className="breath-meta">
              <span className="breath-count">{position.remaining}</span>
              {` 第 ${Math.floor(position.index / perRound) + 1}/${pattern.rounds} 轮`}
            </p>
          </>
        ) : (
          <p className="breath-cue">{finished ? '做完啦。感觉怎么样？' : '准备好就开始。'}</p>
        )}
      </div>
      <div className="choice-row">
        {!position && (
          <button type="button" className="btn btn-primary" onClick={start}>
            {finished ? '再来一次' : '开始'}
          </button>
        )}
        {position && (
          <button type="button" className="btn btn-secondary" onClick={stop}>
            结束
          </button>
        )}
      </div>
    </div>
  );
}

export function BreatheActivity({ activity, onDone }: ActivityProps<Breathe>) {
  return (
    <>
      <ActivityPrompt text={activity.intro} />
      <BreathPacer pattern={activity.pattern} onFinish={onDone} />
    </>
  );
}

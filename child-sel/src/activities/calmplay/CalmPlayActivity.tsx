import { useCallback, useEffect, useRef, useState } from 'react';
import type { CalmPlayActivity as CalmPlay } from '../../content/types';
import { ActivityPrompt } from '../common';
import type { ActivityProps } from '../types';
import { TICK_MS, createLantern, lanternStep, type LanternState } from './logic';

const PHASE_TEXT: Record<LanternState['phase'], string> = {
  idle: '按住按钮，慢慢吸气。',
  inhale: '吸气，灯笼在变大……松开就开始呼气。',
  exhale: '慢慢呼气，灯笼升起来了。',
};

export function LanternGame({ rounds, onFinish }: { rounds: number; onFinish(): void }) {
  const [state, setState] = useState(() => createLantern(rounds));
  const latest = useRef(state);

  const apply = useCallback(
    (event: 'press' | 'release' | 'tick') => {
      const current = latest.current;
      const next = lanternStep(current, event);
      if (next === current) return;
      latest.current = next;
      setState(next);
      if (next.done && !current.done) onFinish();
    },
    [onFinish],
  );

  useEffect(() => {
    if (state.phase === 'idle' || state.done) return;
    const timer = setInterval(() => apply('tick'), TICK_MS);
    return () => clearInterval(timer);
  }, [state.phase, state.done, apply]);

  return (
    <div className="lantern-game">
      <div className="lantern-sky" aria-hidden="true">
        <span
          className="lantern"
          style={{
            transform: `translateY(${-state.height * 140}px) scale(${0.7 + state.size * 0.5})`,
          }}
        >
          🏮
        </span>
      </div>
      <p className="lantern-status" aria-live="polite">
        {state.done ? `${state.rounds} 盏灯笼都飞上天了。` : PHASE_TEXT[state.phase]}
      </p>
      <p className="lantern-count">{`已放飞 ${state.round}/${state.rounds} 盏`}</p>
      <div className="choice-row">
        {!state.done && (
          <button
            type="button"
            className="btn btn-primary btn-large lantern-button"
            aria-label="按住吸气"
            onPointerDown={() => apply('press')}
            onPointerUp={() => apply('release')}
            onPointerLeave={() => apply('release')}
            onPointerCancel={() => apply('release')}
            onKeyDown={(event) => {
              if ((event.key === ' ' || event.key === 'Enter') && !event.repeat) {
                event.preventDefault();
                apply('press');
              }
            }}
            onKeyUp={(event) => {
              if (event.key === ' ' || event.key === 'Enter') apply('release');
            }}
          >
            按住吸气
          </button>
        )}
        {!state.done && state.round > 0 && (
          <button type="button" className="btn btn-quiet" onClick={onFinish}>
            结束
          </button>
        )}
      </div>
    </div>
  );
}

export function CalmPlayActivity({ activity, onDone }: ActivityProps<CalmPlay>) {
  return (
    <>
      <ActivityPrompt text={activity.intro} />
      <LanternGame rounds={activity.rounds} onFinish={onDone} />
    </>
  );
}

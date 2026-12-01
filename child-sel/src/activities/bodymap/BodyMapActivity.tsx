import { useState } from 'react';
import { SpeakOptions } from '../../components/SpeakButton';
import { emotionById } from '../../content/emotions';
import type { BodyMapActivity as BodyMap } from '../../content/types';
import { BODY_PART_IDS, BODY_PART_LABELS, type BodyPartId } from '../../lib/schema';
import { ActivityPrompt, FeedbackCard } from '../common';
import type { ActivityProps } from '../types';
import { PART_POSITIONS, bodymapDone } from './logic';

function Figure() {
  return (
    <svg className="body-figure" viewBox="0 0 200 360" aria-hidden="true" focusable="false">
      <circle cx="100" cy="42" r="32" />
      <rect x="88" y="72" width="24" height="18" rx="6" />
      <rect x="54" y="88" width="92" height="132" rx="30" />
      <rect x="22" y="96" width="26" height="120" rx="13" />
      <rect x="152" y="96" width="26" height="120" rx="13" />
      <rect x="62" y="212" width="32" height="140" rx="16" />
      <rect x="106" y="212" width="32" height="140" rx="16" />
    </svg>
  );
}

export function BodyMapActivity({ activity, onDone }: ActivityProps<BodyMap>) {
  const [active, setActive] = useState<BodyPartId | null>(null);
  const [marked, setMarked] = useState<Partial<Record<BodyPartId, string>>>({});
  const [emotion, setEmotion] = useState<string | null>(null);
  const available = new Map(activity.parts.map((part) => [part.id, part.sensations]));
  const ready = bodymapDone(marked);

  return (
    <>
      <ActivityPrompt text={activity.prompt} />
      <p className="activity-hint">点一点身体的部位，再选一种感觉。</p>
      <SpeakOptions
        label="听可以选择的身体部位"
        options={activity.parts.map(({ id }) => BODY_PART_LABELS[id])}
      />
      <div className="bodymap">
        <div className="body-stage">
          <Figure />
          {BODY_PART_IDS.map((part) => {
            const label = BODY_PART_LABELS[part];
            const sensation = marked[part];
            return (
              <button
                key={part}
                type="button"
                className={`body-spot${sensation ? ' is-marked' : ''}`}
                style={{ left: `${PART_POSITIONS[part].x}%`, top: `${PART_POSITIONS[part].y}%` }}
                disabled={!available.has(part)}
                aria-pressed={active === part}
                aria-label={sensation ? `${label}：${sensation}` : label}
                onClick={() => setActive(part)}
              >
                {label}
              </button>
            );
          })}
        </div>
        <div className="body-panel">
          {active && (
            <>
              <p className="body-question">{BODY_PART_LABELS[active]}有什么感觉？</p>
              <SpeakOptions label="听身体感觉选项" options={available.get(active) ?? []} />
              <div className="choice-row">
                {(available.get(active) ?? []).map((sensation) => (
                  <button
                    key={sensation}
                    type="button"
                    className="chip"
                    aria-pressed={marked[active] === sensation}
                    onClick={() => {
                      setMarked({ ...marked, [active]: sensation });
                      setActive(null);
                    }}
                  >
                    {sensation}
                  </button>
                ))}
              </div>
            </>
          )}
          {ready && (
            <>
              <p className="body-question">这些感觉可能是哪种心情？</p>
              <SpeakOptions
                label="听心情选项"
                options={activity.emotionChoices.map((id) => emotionById(id)?.name ?? id)}
              />
              <div className="choice-row">
                {activity.emotionChoices.map((id) => {
                  const entry = emotionById(id);
                  return (
                    <button
                      key={id}
                      type="button"
                      className="chip"
                      aria-pressed={emotion === id}
                      onClick={() => {
                        setEmotion(id);
                        onDone();
                      }}
                    >
                      <span aria-hidden="true">{entry?.emoji}</span> {entry?.name ?? id}
                    </button>
                  );
                })}
              </div>
            </>
          )}
          {emotion && <FeedbackCard text={activity.explain} />}
        </div>
      </div>
    </>
  );
}

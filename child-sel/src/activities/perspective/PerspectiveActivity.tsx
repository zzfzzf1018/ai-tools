import { useId, useState } from 'react';
import { SpeakOptions } from '../../components/SpeakButton';
import { emotionById } from '../../content/emotions';
import type { PerspectiveActivity as Perspective, PerspectiveView } from '../../content/types';
import { ChoiceActivity } from '../choice/ChoiceActivity';
import { ActivityPrompt } from '../common';
import type { ActivityProps } from '../types';

interface ViewProgress {
  feeling?: string;
  intent?: string;
}

function names(ids: readonly string[]): string {
  return ids.map((id) => emotionById(id)?.name ?? id).join('、');
}

function ViewPanel({
  view,
  progress,
  onChange,
}: {
  view: PerspectiveView;
  progress: ViewProgress;
  onChange(next: ViewProgress): void;
}) {
  const answer = view.intentChoices.find((intent) => intent.id === view.intentAnswer);
  return (
    <div className="perspective-panel">
      <p className="perspective-question">{view.who}可能是什么心情？</p>
      <SpeakOptions
        label="听心情选项"
        options={view.feelingChoices.map((id) => emotionById(id)?.name ?? id)}
      />
      <div className="choice-row">
        {view.feelingChoices.map((id) => {
          const emotion = emotionById(id);
          return (
            <button
              key={id}
              type="button"
              className="chip"
              aria-pressed={progress.feeling === id}
              onClick={() => onChange({ ...progress, feeling: id })}
            >
              <span aria-hidden="true">{emotion?.emoji}</span> {emotion?.name ?? id}
            </button>
          );
        })}
      </div>
      {progress.feeling && (
        <>
          <p className="perspective-reveal">{`${view.who}当时的心情：${names(view.feelingAnswer)}`}</p>
          <p className="perspective-question">{view.who}心里是怎么想的？</p>
          <SpeakOptions label="听想法选项" options={view.intentChoices.map(({ text }) => text)} />
          <div className="option-list">
            {view.intentChoices.map((intent) => (
              <button
                key={intent.id}
                type="button"
                className="option"
                aria-pressed={progress.intent === intent.id}
                onClick={() => onChange({ ...progress, intent: intent.id })}
              >
                {intent.text}
              </button>
            ))}
          </div>
        </>
      )}
      {progress.intent && (
        <div className="inner-voice">
          <span className="inner-voice-label">
            {view.who}的心里话{answer ? `（${answer.text}）` : ''}
          </span>
          <p>{view.inner}</p>
        </div>
      )}
    </div>
  );
}

export function PerspectiveActivity({
  activity,
  band,
  onDone,
  onEvent,
}: ActivityProps<Perspective>) {
  const [active, setActive] = useState(activity.views[0]?.id ?? '');
  const [progress, setProgress] = useState<Readonly<Record<string, ViewProgress>>>({});
  const tabsId = useId();
  const viewed = activity.views.every((view) => progress[view.id]?.intent);
  const current = activity.views.find((view) => view.id === active);

  return (
    <>
      <ActivityPrompt text={activity.scene} />
      <SpeakOptions label="听人物视角" options={activity.views.map(({ who }) => who)} />
      <div className="perspective-tabs" role="tablist" aria-label="换个位置看看">
        {activity.views.map((view) => (
          <button
            key={view.id}
            type="button"
            role="tab"
            id={`${tabsId}-${view.id}`}
            aria-selected={active === view.id}
            aria-controls={`${tabsId}-panel`}
            className={`tab${progress[view.id]?.intent ? ' is-seen' : ''}`}
            onClick={() => setActive(view.id)}
          >
            {view.who}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`${tabsId}-panel`} aria-labelledby={`${tabsId}-${active}`}>
        {current && (
          <ViewPanel
            key={current.id}
            view={current}
            progress={progress[current.id] ?? {}}
            onChange={(next) => setProgress({ ...progress, [current.id]: next })}
          />
        )}
      </div>
      {viewed ? (
        <div className="perspective-final">
          <ChoiceActivity activity={activity.final} band={band} onDone={onDone} onEvent={onEvent} />
        </div>
      ) : (
        <p className="activity-hint">看完每个人的想法，再回答最后一个问题。</p>
      )}
    </>
  );
}

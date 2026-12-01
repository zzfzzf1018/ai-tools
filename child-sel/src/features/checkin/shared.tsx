import { useRef, useState } from 'react';
import { useAppStore } from '../../app/store';
import { SpeakOptions } from '../../components/SpeakButton';
import { toolById } from '../../content/tools';
import { newId } from '../../lib/ids';
import { CONTEXT_IDS, CONTEXT_LABELS, type BodyPartId, type ContextId } from '../../lib/schema';
import { needsSupportCard, suggestTools } from '../../lib/suggest';
import { ToolRunner } from '../tools/ToolRunner';

export function ContextPicker({
  value,
  onChange,
}: {
  value: ContextId[];
  onChange(next: ContextId[]): void;
}) {
  return (
    <div className="choice-row">
      {CONTEXT_IDS.map((context) => (
        <button
          key={context}
          type="button"
          className="chip"
          aria-pressed={value.includes(context)}
          onClick={() =>
            onChange(
              value.includes(context)
                ? value.filter((entry) => entry !== context)
                : [...value, context],
            )
          }
        >
          {CONTEXT_LABELS[context]}
        </button>
      ))}
      <SpeakOptions
        label="听场景选项"
        options={CONTEXT_IDS.map((context) => CONTEXT_LABELS[context])}
      />
    </div>
  );
}

export function SupportCard() {
  return (
    <div className="support-card" role="note">
      <p>心里很难受的时候，找一个信任的大人聊聊。</p>
      <a className="btn btn-secondary" href="#/help">
        去求助站
      </a>
    </div>
  );
}

export function ToolSuggestions({
  emotionIds,
  intensity,
}: {
  emotionIds: string[];
  intensity: number;
}) {
  const { profile } = useAppStore();
  const [active, setActive] = useState<string | null>(null);
  if (!profile) return null;
  const suggestions = suggestTools({ emotionIds, intensity }, profile.band);
  return (
    <div className="tool-suggestions">
      {needsSupportCard({ emotionIds, intensity }) && <SupportCard />}
      <p className="checkin-question">可以试试这些方法：</p>
      <div className="choice-row">
        {suggestions.map((id) => {
          const tool = toolById(id);
          return (
            <button
              key={id}
              type="button"
              className="chip"
              aria-pressed={active === id}
              onClick={() => setActive(active === id ? null : id)}
            >
              <span aria-hidden="true">{tool?.emoji}</span> 去试试：{tool?.name}
            </button>
          );
        })}
      </div>
      {active && <ToolRunner key={active} toolId={active} />}
    </div>
  );
}

export function useCheckinSaver() {
  const { dispatch, now } = useAppStore();
  const [id] = useState(() => newId('c'));
  const saved = useRef(false);
  return (input: {
    emotionIds: string[];
    intensity: number;
    contexts: ContextId[];
    bodyParts?: BodyPartId[];
    note?: string;
  }) => {
    if (saved.current) return;
    saved.current = true;
    const at = now().toISOString();
    dispatch({
      type: 'checkin/add',
      checkin: {
        id,
        at,
        emotionIds: input.emotionIds,
        intensity: input.intensity,
        contexts: input.contexts,
        ...(input.bodyParts?.length ? { bodyParts: input.bodyParts } : {}),
      },
    });
    if (input.note?.trim()) {
      dispatch({ type: 'note/add', note: { id: newId('n'), at, text: input.note } });
    }
  };
}

import { useState } from 'react';
import { useSpeech } from '../../app/speech';
import { SpeakOptions } from '../../components/SpeakButton';
import type { ToneActivity as Tone, ToneId } from '../../content/types';
import { ActivityPrompt, FeedbackCard } from '../common';
import type { ActivityProps } from '../types';
import { TONE_LABELS, reactionFor, toneDone } from './logic';

export function ToneActivity({ activity, onDone }: ActivityProps<Tone>) {
  const { ready, speak } = useSpeech();
  const [lineId, setLineId] = useState<string | null>(null);
  const [toneId, setToneId] = useState<ToneId | null>(null);
  const [seen, setSeen] = useState<ReadonlySet<string>>(new Set());
  const line = activity.lines.find((entry) => entry.id === lineId);
  const reaction = lineId && toneId ? reactionFor(activity, lineId, toneId) : undefined;

  function pickTone(tone: ToneId) {
    if (!line) return;
    setToneId(tone);
    const next = new Set(seen).add(`${line.id}|${tone}`);
    setSeen(next);
    if (ready) speak([{ text: line.text, role: 'kid', tone }]);
    if (toneDone(next)) onDone();
  }

  return (
    <>
      <ActivityPrompt text={activity.scene} />
      <p className="tone-step">第一步：你想说什么？</p>
      <SpeakOptions label="听说话选项" options={activity.lines.map(({ text }) => text)} />
      <div className="option-list">
        {activity.lines.map((entry) => (
          <button
            key={entry.id}
            type="button"
            className="option"
            aria-pressed={lineId === entry.id}
            onClick={() => {
              setLineId(entry.id);
              setToneId(null);
            }}
          >
            {entry.text}
          </button>
        ))}
      </div>
      {line && (
        <>
          <p className="tone-step">第二步：用什么语气说？</p>
          <SpeakOptions
            label="听语气选项"
            options={activity.tones.map((tone) => TONE_LABELS[tone])}
          />
          <div className="choice-row">
            {activity.tones.map((tone) => (
              <button
                key={tone}
                type="button"
                className="chip"
                aria-pressed={toneId === tone}
                data-tried={seen.has(`${line.id}|${tone}`) || undefined}
                onClick={() => pickTone(tone)}
              >
                {TONE_LABELS[tone]}
              </button>
            ))}
          </div>
        </>
      )}
      {reaction && (
        <div className="activity-result">
          <FeedbackCard kind={reaction.kind} text={reaction.reaction} />
          <div className="choice-row">
            <button type="button" className="btn btn-quiet" onClick={() => setToneId(null)}>
              换个语气试试
            </button>
            <button
              type="button"
              className="btn btn-quiet"
              onClick={() => {
                setLineId(null);
                setToneId(null);
              }}
            >
              换句话说
            </button>
          </div>
        </div>
      )}
    </>
  );
}

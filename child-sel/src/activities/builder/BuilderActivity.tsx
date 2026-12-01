import { useState } from 'react';
import { useSpeech } from '../../app/speech';
import { SPEECH_UNAVAILABLE_HINT, SpeakOptions } from '../../components/SpeakButton';
import type { BuilderActivity as Builder } from '../../content/types';
import { LIMITS } from '../../lib/schema';
import { ActivityPrompt, FeedbackCard } from '../common';
import type { ActivityProps } from '../types';
import { builderComplete, clampFree, composeSentence } from './logic';

export function BuilderActivity({ activity, onDone, onEvent }: ActivityProps<Builder>) {
  const { ready, speak } = useSpeech();
  const [picks, setPicks] = useState<Readonly<Record<string, string>>>({});
  const [free, setFree] = useState<Readonly<Record<string, string>>>({});
  const [showExample, setShowExample] = useState(false);
  const [saidIt, setSaidIt] = useState(false);
  const complete = builderComplete(activity, picks);
  const sentence = composeSentence(activity, picks);

  function choose(slotId: string, value: string) {
    setPicks({ ...picks, [slotId]: value });
    setFree({ ...free, [slotId]: '' });
  }

  return (
    <>
      <ActivityPrompt text={activity.scene} />
      <div className="builder-slots">
        {activity.slots.map((slot) => (
          <fieldset key={slot.id} className="builder-slot">
            <legend className="builder-lead">{slot.lead}</legend>
            <SpeakOptions label={`听「${slot.lead}」的选项`} options={slot.chips} />
            <div className="choice-row">
              {slot.chips.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  className="chip"
                  aria-pressed={picks[slot.id] === chip}
                  onClick={() => choose(slot.id, chip)}
                >
                  {chip}
                </button>
              ))}
            </div>
            {slot.allowFree && (
              <label className="field builder-free">
                <span className="field-hint">也可以自己写</span>
                <input
                  aria-label={`自己写：${slot.lead}`}
                  value={free[slot.id] ?? ''}
                  maxLength={LIMITS.freeTextChars}
                  onChange={(event) => {
                    const raw = event.target.value;
                    setFree({ ...free, [slot.id]: raw });
                    setPicks({ ...picks, [slot.id]: clampFree(raw) });
                  }}
                />
              </label>
            )}
          </fieldset>
        ))}
      </div>
      <div className="builder-sentence" aria-live="polite">
        <span className="builder-sentence-label">拼好的话</span>
        <p data-testid="builder-sentence">{sentence}</p>
      </div>
      <div className="choice-row">
        <button
          type="button"
          className="btn btn-secondary"
          disabled={!complete || !ready}
          title={ready ? undefined : SPEECH_UNAVAILABLE_HINT}
          onClick={() => {
            speak([{ text: sentence, role: 'kid' }]);
            onDone();
          }}
        >
          大声读出来
        </button>
        <button
          type="button"
          className="btn btn-primary"
          disabled={!complete}
          onClick={() => {
            setSaidIt(true);
            onEvent?.({ type: 'say-it' });
            onDone();
          }}
        >
          我说出来啦
        </button>
        <button
          type="button"
          className="btn btn-quiet"
          onClick={() => setShowExample(!showExample)}
        >
          {showExample ? '收起示范' : '看看示范'}
        </button>
      </div>
      {showExample && <FeedbackCard text={activity.example} />}
      {saidIt && (
        <p className="activity-status">
          说出来了。把感受说清楚，别人才知道怎么帮你。这里不会录音。
        </p>
      )}
    </>
  );
}

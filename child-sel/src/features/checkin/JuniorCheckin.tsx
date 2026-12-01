import { useState } from 'react';
import { useAppStore } from '../../app/store';
import { Guide } from '../../components/Guide';
import { SpeakButton, SpeakOptions } from '../../components/SpeakButton';
import { juniorEmotions } from '../../content/emotions';
import { BODY_PART_IDS, BODY_PART_LABELS, type BodyPartId, type ContextId } from '../../lib/schema';
import { ContextPicker, ToolSuggestions, useCheckinSaver } from './shared';

type Step = 'face' | 'size' | 'body' | 'context' | 'tools' | 'done';

export const JUNIOR_SIZES: { value: 1 | 3 | 5; label: string; hint: string }[] = [
  { value: 1, label: '小', hint: '一点点' },
  { value: 3, label: '中', hint: '有一些' },
  { value: 5, label: '大', hint: '很大很大' },
];

const BACK: Partial<Record<Step, Step>> = {
  size: 'face',
  body: 'size',
  context: 'body',
  tools: 'context',
};

export function JuniorCheckin() {
  const { profile } = useAppStore();
  const save = useCheckinSaver();
  const [step, setStep] = useState<Step>('face');
  const [emotion, setEmotion] = useState<string | null>(null);
  const [intensity, setIntensity] = useState<number>(3);
  const [body, setBody] = useState<BodyPartId[]>([]);
  const [contexts, setContexts] = useState<ContextId[]>([]);
  const emotions = juniorEmotions();
  const picked = emotions.find((entry) => entry.id === emotion);

  return (
    <section className="page page-narrow checkin checkin-junior">
      <h1>记一记心情</h1>
      {step === 'face' && (
        <>
          <Guide band="junior" text="现在心里是什么样子？点一个最像的。" />
          <SpeakOptions label="听心情选项" options={emotions.map(({ name }) => name)} />
          <div className="face-grid" role="group" aria-label="选一个心情">
            {emotions.map((entry) => (
              <button
                key={entry.id}
                type="button"
                className={`face-button face-${entry.quadrant}`}
                aria-label={entry.name}
                onClick={() => {
                  setEmotion(entry.id);
                  setStep('size');
                }}
              >
                <span className="face-emoji" aria-hidden="true">
                  {entry.emoji}
                </span>
                <span className="face-name">{entry.name}</span>
              </button>
            ))}
          </div>
        </>
      )}

      {step === 'size' && picked && (
        <>
          <p className="checkin-question">{`${picked.emoji} ${picked.name}有多大？`}</p>
          <SpeakButton label="听问题" items={[{ text: `${picked.name}有多大？` }]} />
          <SpeakOptions
            label="听强度选项"
            options={JUNIOR_SIZES.map(({ label, hint }) => `${label}：${hint}`)}
          />
          <div className="size-row">
            {JUNIOR_SIZES.map((size) => (
              <button
                key={size.value}
                type="button"
                className={`size-button size-${size.value}`}
                aria-label={`${size.label}：${size.hint}`}
                onClick={() => {
                  setIntensity(size.value);
                  setStep('body');
                }}
              >
                <span className="size-label">{size.label}</span>
                <span className="size-hint">{size.hint}</span>
              </button>
            ))}
          </div>
        </>
      )}

      {step === 'body' && (
        <>
          <p className="checkin-question">身体哪里有感觉？也可以跳过。</p>
          <SpeakButton label="听问题" items={[{ text: '身体哪里有感觉？也可以跳过。' }]} />
          <SpeakOptions
            label="听身体部位选项"
            options={BODY_PART_IDS.map((part) => BODY_PART_LABELS[part])}
          />
          <div className="choice-row">
            {BODY_PART_IDS.map((part) => (
              <button
                key={part}
                type="button"
                className="chip"
                aria-pressed={body.includes(part)}
                onClick={() =>
                  setBody(
                    body.includes(part) ? body.filter((entry) => entry !== part) : [...body, part],
                  )
                }
              >
                {BODY_PART_LABELS[part]}
              </button>
            ))}
          </div>
          <div className="choice-row">
            <button type="button" className="btn btn-primary" onClick={() => setStep('context')}>
              下一步
            </button>
            <button
              type="button"
              className="btn btn-quiet"
              onClick={() => {
                setBody([]);
                setStep('context');
              }}
            >
              跳过
            </button>
          </div>
        </>
      )}

      {step === 'context' && (
        <>
          <p className="checkin-question">和什么有关？可以选好几个，也可以跳过。</p>
          <SpeakButton
            label="听问题"
            items={[{ text: '和什么有关？可以选好几个，也可以跳过。' }]}
          />
          <ContextPicker value={contexts} onChange={setContexts} />
          <div className="choice-row">
            <button type="button" className="btn btn-primary" onClick={() => setStep('tools')}>
              下一步
            </button>
            <button
              type="button"
              className="btn btn-quiet"
              onClick={() => {
                setContexts([]);
                setStep('tools');
              }}
            >
              跳过
            </button>
          </div>
        </>
      )}

      {step === 'tools' && emotion && (
        <>
          <ToolSuggestions emotionIds={[emotion]} intensity={intensity} />
          <button
            type="button"
            className="btn btn-primary btn-large"
            onClick={() => {
              save({ emotionIds: [emotion], intensity, contexts, bodyParts: body });
              setStep('done');
            }}
          >
            完成
          </button>
        </>
      )}

      {step === 'done' && (
        <div className="checkin-done">
          <div className="lit-window" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
          </div>
          <p className="checkin-done-title">小镇亮起了一扇窗</p>
          <p>{`这是你点亮的第 ${profile?.checkins.length ?? 1} 扇窗。心情会变，随时可以再来记一记。`}</p>
          <a className="btn btn-primary" href="#/home">
            回到小镇
          </a>
        </div>
      )}

      {BACK[step] && (
        <button
          type="button"
          className="btn btn-quiet checkin-back"
          onClick={() => setStep(BACK[step] as Step)}
        >
          上一步
        </button>
      )}
    </section>
  );
}

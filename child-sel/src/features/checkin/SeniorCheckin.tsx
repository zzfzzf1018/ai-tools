import { useId, useState } from 'react';
import { MoodMap } from '../../activities/moodmap/MoodMap';
import { useAppStore } from '../../app/store';
import { Guide } from '../../components/Guide';
import { emotionById } from '../../content/emotions';
import { LIMITS, type ContextId } from '../../lib/schema';
import { ContextPicker, ToolSuggestions, useCheckinSaver } from './shared';

type Step = 'map' | 'level' | 'context' | 'note' | 'tools' | 'done';

const BACK: Partial<Record<Step, Step>> = {
  level: 'map',
  context: 'level',
  note: 'context',
  tools: 'note',
};

const LEVEL_LABELS = ['很轻', '有一点', '中等', '比较强', '很强'];

export function SeniorCheckin() {
  const { profile } = useAppStore();
  const save = useCheckinSaver();
  const [step, setStep] = useState<Step>('map');
  const [emotions, setEmotions] = useState<string[]>([]);
  const [intensity, setIntensity] = useState(3);
  const [contexts, setContexts] = useState<ContextId[]>([]);
  const [note, setNote] = useState('');
  const [noteError, setNoteError] = useState('');
  const levelId = useId();

  return (
    <section className="page page-narrow checkin checkin-senior">
      <h1>情绪地图</h1>
      {step === 'map' && (
        <>
          <Guide band="senior" text="先选一个区域，再挑最贴切的词，最多三个。" />
          <MoodMap
            mode="pick"
            band="senior"
            max={LIMITS.emotionsPerCheckin}
            initial={emotions}
            onChange={setEmotions}
          />
          <button
            type="button"
            className="btn btn-primary"
            disabled={!emotions.length}
            onClick={() => setStep('level')}
          >
            下一步
          </button>
        </>
      )}

      {step === 'level' && (
        <>
          <p className="checkin-question" id={levelId}>
            这种情绪有多强？
          </p>
          <div className="scale">
            <input
              type="range"
              min={1}
              max={5}
              step={1}
              value={intensity}
              aria-labelledby={levelId}
              aria-valuetext={LEVEL_LABELS[intensity - 1]}
              onChange={(event) => setIntensity(Number(event.target.value))}
            />
            <output className="scale-value">{intensity}</output>
            <div className="scale-labels" aria-hidden="true">
              <span>很轻</span>
              <span>很强</span>
            </div>
          </div>
          <p className="field-hint">{LEVEL_LABELS[intensity - 1]}</p>
          <button type="button" className="btn btn-primary" onClick={() => setStep('context')}>
            下一步
          </button>
        </>
      )}

      {step === 'context' && (
        <>
          <p className="checkin-question">和什么有关？可以多选，也可以跳过。</p>
          <ContextPicker value={contexts} onChange={setContexts} />
          <div className="choice-row">
            <button type="button" className="btn btn-primary" onClick={() => setStep('note')}>
              下一步
            </button>
            <button
              type="button"
              className="btn btn-quiet"
              onClick={() => {
                setContexts([]);
                setStep('note');
              }}
            >
              跳过
            </button>
          </div>
        </>
      )}

      {step === 'note' && (
        <>
          <label className="field">
            <span className="field-label">只写给自己看的一句话（不会出现在家长区）</span>
            <textarea
              value={note}
              maxLength={LIMITS.noteChars}
              onChange={(event) => {
                setNote(event.target.value);
                setNoteError('');
              }}
            />
            <span className="field-hint">会存进「我的小本子」。也可以不写。</span>
          </label>
          {noteError && (
            <p className="field-error" role="alert">
              {noteError}
            </p>
          )}
          <div className="choice-row">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                if (note.trim() && (profile?.notes.length ?? 0) >= LIMITS.notes) {
                  setNoteError('小本子已经写满。可以跳过这句话，或先去小本子删除不需要的笔记。');
                  return;
                }
                setStep('tools');
              }}
            >
              下一步
            </button>
            <button
              type="button"
              className="btn btn-quiet"
              onClick={() => {
                setNote('');
                setStep('tools');
              }}
            >
              跳过
            </button>
          </div>
        </>
      )}

      {step === 'tools' && (
        <>
          <ToolSuggestions emotionIds={emotions} intensity={intensity} />
          <button
            type="button"
            className="btn btn-primary btn-large"
            onClick={() => {
              save({ emotionIds: emotions, intensity, contexts, note });
              setStep('done');
            }}
          >
            完成
          </button>
        </>
      )}

      {step === 'done' && (
        <div className="checkin-done">
          <span
            className={`mood-tile tile-${emotionById(emotions[0] ?? '')?.quadrant ?? 'low-pleasant'}`}
            aria-hidden="true"
          />
          <p className="checkin-done-title">心情色块墙又多了一格</p>
          <p>情绪会变化，随时可以再来定一次位。</p>
          <div className="choice-row">
            <a className="btn btn-primary" href="#/me">
              看看心情日历
            </a>
            <a className="btn btn-secondary" href="#/home">
              回到小镇
            </a>
          </div>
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

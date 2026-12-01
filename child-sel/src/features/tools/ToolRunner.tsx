import { useCallback, useRef, useState } from 'react';
import { BreathPacer } from '../../activities/breathe/BreatheActivity';
import { LanternGame } from '../../activities/calmplay/CalmPlayActivity';
import { useAppStore } from '../../app/store';
import { SpeakButton } from '../../components/SpeakButton';
import { toolById, toolSteps } from '../../content/tools';
import type { ToolAfter } from '../../lib/schema';

const AFTER_CHOICES: { value: ToolAfter; label: string }[] = [
  { value: 'better', label: '好一点' },
  { value: 'same', label: '差不多' },
  { value: 'worse', label: '更难受' },
];

function StepCards({ steps, onFinish }: { steps: string[]; onFinish(): void }) {
  const [index, setIndex] = useState(0);
  const last = index >= steps.length - 1;
  return (
    <div className="tool-steps">
      <p className="tool-step-count">{`第 ${index + 1} / ${steps.length} 步`}</p>
      <div className="tool-step">
        <p>{steps[index]}</p>
        <SpeakButton items={[{ text: steps[index], role: 'guide' }]} label="听这一步" />
      </div>
      <div className="choice-row">
        {index > 0 && (
          <button type="button" className="btn btn-secondary" onClick={() => setIndex(index - 1)}>
            上一步
          </button>
        )}
        {last ? (
          <button type="button" className="btn btn-primary" onClick={onFinish}>
            做完了
          </button>
        ) : (
          <button type="button" className="btn btn-primary" onClick={() => setIndex(index + 1)}>
            下一步
          </button>
        )}
      </div>
    </div>
  );
}

export function ToolRunner({ toolId }: { toolId: string }) {
  const { profile, dispatch, now } = useAppStore();
  const [usedAt, setUsedAt] = useState<string | null>(null);
  const [after, setAfter] = useState<ToolAfter | null>(null);
  const recorded = useRef(false);
  const tool = toolById(toolId);

  const finish = useCallback(() => {
    if (recorded.current) return;
    recorded.current = true;
    const at = now().toISOString();
    setUsedAt(at);
    dispatch({ type: 'tool/use', use: { toolId, at } });
  }, [dispatch, now, toolId]);

  if (!profile || !tool || !tool.bands.includes(profile.band)) {
    return <p>这个工具暂时用不了，换一个试试吧。</p>;
  }

  return (
    <div className="tool-runner" data-tool={tool.id}>
      <h3 className="tool-name">
        <span aria-hidden="true">{tool.emoji}</span> {tool.name}
      </h3>
      {!usedAt && tool.kind === 'breath' && tool.pattern && (
        <BreathPacer pattern={tool.pattern} onFinish={finish} />
      )}
      {!usedAt && tool.kind === 'game' && <LanternGame rounds={5} onFinish={finish} />}
      {!usedAt && tool.kind !== 'breath' && tool.kind !== 'game' && (
        <StepCards steps={toolSteps(tool, profile.band)} onFinish={finish} />
      )}
      {!usedAt && tool.kind === 'talk' && (
        <p className="tool-help-link">
          <a href="#/help">去求助站，看看可以找谁</a>
        </p>
      )}
      {usedAt && (
        <div className="tool-after">
          <p className="tool-after-question">现在感觉怎么样？</p>
          <div className="choice-row">
            {AFTER_CHOICES.map((choice) => (
              <button
                key={choice.value}
                type="button"
                className="chip"
                aria-pressed={after === choice.value}
                onClick={() => {
                  setAfter(choice.value);
                  dispatch({ type: 'tool/after', at: usedAt, after: choice.value });
                }}
              >
                {choice.label}
              </button>
            ))}
          </div>
          {after === 'better' && (
            <p className="tool-after-note">太好了，记住这个对你有用的方法。</p>
          )}
          {after === 'same' && <p className="tool-after-note">没关系，可以换一个方法再试试。</p>}
          {after === 'worse' && (
            <p className="tool-after-note">
              心里还是很难受的话，找一个信任的大人聊聊。<a href="#/help">去求助站</a>
            </p>
          )}
        </div>
      )}
    </div>
  );
}

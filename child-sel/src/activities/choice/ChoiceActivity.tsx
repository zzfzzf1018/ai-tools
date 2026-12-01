import { useId, useState } from 'react';
import { SpeakOptions } from '../../components/SpeakButton';
import type { ChoiceActivity as Choice } from '../../content/types';
import { ActivityPrompt, FeedbackCard } from '../common';
import type { ActivityProps } from '../types';
import { choiceDone } from './logic';

function SingleChoice({ activity, onDone }: ActivityProps<Choice>) {
  const [selected, setSelected] = useState<string | null>(null);
  const [seen, setSeen] = useState<ReadonlySet<string>>(new Set());
  const promptId = useId();
  const chosen = activity.options.find((option) => option.id === selected);

  function choose(id: string) {
    setSelected(id);
    const next = new Set(seen).add(id);
    setSeen(next);
    if (choiceDone(activity, next)) onDone();
  }

  return (
    <>
      <ActivityPrompt text={activity.prompt} id={promptId} />
      <SpeakOptions options={activity.options.map((option) => option.text)} />
      <div className="option-list" role="group" aria-labelledby={promptId}>
        {activity.options.map((option) => (
          <button
            key={option.id}
            type="button"
            className="option"
            data-kind={option.kind}
            data-seen={seen.has(option.id) || undefined}
            aria-pressed={selected === option.id}
            onClick={() => choose(option.id)}
          >
            {option.text}
          </button>
        ))}
      </div>
      {chosen && (
        <div className="activity-result">
          <FeedbackCard kind={chosen.kind} text={chosen.feedback} />
          <button type="button" className="btn btn-quiet" onClick={() => setSelected(null)}>
            再看看别的做法
          </button>
        </div>
      )}
    </>
  );
}

function MultiChoice({ activity, onDone }: ActivityProps<Choice>) {
  const [picked, setPicked] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const promptId = useId();

  function toggle(id: string) {
    setSubmitted(false);
    setPicked((current) =>
      current.includes(id) ? current.filter((value) => value !== id) : [...current, id],
    );
  }

  function submit() {
    setSubmitted(true);
    if (choiceDone(activity, new Set(picked))) onDone();
  }

  return (
    <>
      <ActivityPrompt text={activity.prompt} id={promptId} />
      <SpeakOptions options={activity.options.map((option) => option.text)} />
      <p className="activity-hint">可以选好几个。</p>
      <div className="option-list" role="group" aria-labelledby={promptId}>
        {activity.options.map((option) => (
          <button
            key={option.id}
            type="button"
            className="option"
            data-kind={option.kind}
            aria-pressed={picked.includes(option.id)}
            onClick={() => toggle(option.id)}
          >
            {option.text}
          </button>
        ))}
      </div>
      <button type="button" className="btn btn-primary" disabled={!picked.length} onClick={submit}>
        选好了
      </button>
      {submitted && (
        <div className="activity-result">
          {activity.options
            .filter((option) => picked.includes(option.id))
            .map((option) => (
              <FeedbackCard key={option.id} kind={option.kind} text={option.feedback} />
            ))}
        </div>
      )}
    </>
  );
}

export function ChoiceActivity(props: ActivityProps<Choice>) {
  return props.activity.multi ? <MultiChoice {...props} /> : <SingleChoice {...props} />;
}

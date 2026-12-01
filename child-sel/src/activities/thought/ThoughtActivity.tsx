import { useState } from 'react';
import { SpeakOptions } from '../../components/SpeakButton';
import type { ThoughtActivity as Thought, TrapId } from '../../content/types';
import { ActivityPrompt, FeedbackCard } from '../common';
import type { ActivityProps } from '../types';
import { TRAP_LABELS, trapFeedback, trapNames, type ThoughtStep } from './logic';

export function ThoughtActivity({ activity, onDone }: ActivityProps<Thought>) {
  const [step, setStep] = useState<ThoughtStep>('event');
  const [picked, setPicked] = useState<TrapId[]>([]);
  const [revealed, setRevealed] = useState(false);
  const [chosen, setChosen] = useState<string | null>(null);
  const [helpfulSeen, setHelpfulSeen] = useState(false);
  const balanced = activity.balanced.find((option) => option.id === chosen);
  const result = trapFeedback(activity, picked);

  return (
    <>
      <ActivityPrompt text={activity.event} />
      <div className="thought-bubble">
        <span className="thought-label">脑子里冒出的想法</span>
        <p>{activity.autoThought}</p>
      </div>

      {step === 'event' && (
        <button type="button" className="btn btn-primary" onClick={() => setStep('trap')}>
          找找思维陷阱
        </button>
      )}

      {step === 'trap' && (
        <section className="thought-step" aria-label="思维陷阱">
          <p className="thought-question">这个想法掉进了哪种思维陷阱？可以选好几个。</p>
          <SpeakOptions
            label="听思维陷阱选项"
            options={activity.trapChoices.map(
              (trap) => `${TRAP_LABELS[trap].name}。${TRAP_LABELS[trap].explain}`,
            )}
          />
          <div className="option-list">
            {activity.trapChoices.map((trap) => (
              <button
                key={trap}
                type="button"
                className="option"
                aria-pressed={picked.includes(trap)}
                onClick={() => {
                  setRevealed(false);
                  setPicked(
                    picked.includes(trap)
                      ? picked.filter((value) => value !== trap)
                      : [...picked, trap],
                  );
                }}
              >
                <span className="trap-name">{TRAP_LABELS[trap].name}</span>
                <span className="trap-explain">{TRAP_LABELS[trap].explain}</span>
              </button>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={!picked.length}
            onClick={() => setRevealed(true)}
          >
            看看答案
          </button>
          {revealed && (
            <div className="activity-result">
              <FeedbackCard
                text={[
                  result.matched.length ? `你找到了：${trapNames(result.matched)}。` : '',
                  result.missed.length
                    ? `${result.matched.length ? '还有' : '这次的陷阱是'}：${trapNames(result.missed)}。`
                    : '',
                ]
                  .filter(Boolean)
                  .join('')}
              />
              <button type="button" className="btn btn-primary" onClick={() => setStep('balanced')}>
                换一个想法
              </button>
            </div>
          )}
        </section>
      )}

      {step === 'balanced' && (
        <section className="thought-step" aria-label="换一个想法">
          <p className="thought-question">换一个更接近事实、也更照顾自己的想法：</p>
          <SpeakOptions label="听想法选项" options={activity.balanced.map(({ text }) => text)} />
          <div className="option-list">
            {activity.balanced.map((option) => (
              <button
                key={option.id}
                type="button"
                className="option"
                data-kind={option.kind}
                aria-pressed={chosen === option.id}
                onClick={() => {
                  setChosen(option.id);
                  if (option.kind === 'helpful') setHelpfulSeen(true);
                }}
              >
                {option.text}
              </button>
            ))}
          </div>
          {balanced && <FeedbackCard kind={balanced.kind} text={balanced.feedback} />}
          {helpfulSeen && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setStep('compare');
                onDone();
              }}
            >
              对比一下
            </button>
          )}
        </section>
      )}

      {step === 'compare' && (
        <table className="thought-compare">
          <caption>换个想法，感受和做法也会变</caption>
          <thead>
            <tr>
              <th scope="col" />
              <th scope="col">原来的想法</th>
              <th scope="col">新的想法</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">感受</th>
              <td>{activity.before.feeling}</td>
              <td>{activity.after.feeling}</td>
            </tr>
            <tr>
              <th scope="row">做法</th>
              <td>{activity.before.action}</td>
              <td>{activity.after.action}</td>
            </tr>
          </tbody>
        </table>
      )}
    </>
  );
}

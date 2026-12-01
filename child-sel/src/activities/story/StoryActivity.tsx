import { useState } from 'react';
import { SpeakButton, SpeakOptions } from '../../components/SpeakButton';
import type { StoryActivity as Story, StoryChoice } from '../../content/types';
import { FeedbackCard } from '../common';
import type { ActivityProps } from '../types';
import { endingsOf, nodeById } from './logic';

export function StoryActivity({
  activity,
  onDone,
  onEvent,
  endingsSeen = [],
}: ActivityProps<Story> & { endingsSeen?: readonly string[] }) {
  const [history, setHistory] = useState<string[]>([activity.start]);
  const [reached, setReached] = useState<ReadonlySet<string>>(new Set());
  const node = nodeById(activity, history[history.length - 1]);
  const total = endingsOf(activity).length;
  const seen = new Set([...endingsSeen, ...reached]).size;
  const canGoBack = history.slice(0, -1).some((id) => nodeById(activity, id)?.choices?.length);

  function choose(choice: StoryChoice) {
    const next = nodeById(activity, choice.next);
    setHistory([...history, choice.next]);
    if (!next?.ending) return;
    if (!reached.has(next.id)) {
      setReached(new Set(reached).add(next.id));
      onEvent?.({ type: 'story-ending', storyId: activity.id, endingId: next.id });
    }
    onDone();
  }

  function back() {
    for (let index = history.length - 2; index >= 0; index -= 1) {
      if (nodeById(activity, history[index])?.choices?.length) {
        setHistory(history.slice(0, index + 1));
        return;
      }
    }
  }

  if (!node) return <p>这个故事暂时打不开。</p>;
  return (
    <>
      <div className="story-header">
        <h3 className="story-title">{activity.title}</h3>
        <span className="story-count">{`已看过 ${seen}/${total} 个结局`}</span>
      </div>
      <div className="story-node">
        <p>{node.text}</p>
        <SpeakButton
          items={[{ text: node.text, role: node.speaker ?? 'narrator' }]}
          label="听这一段"
        />
      </div>
      {node.choices && (
        <div>
          <SpeakOptions label="听故事选项" options={node.choices.map(({ text }) => text)} />
          <div className="option-list">
            {node.choices.map((choice) => (
              <button
                key={choice.id}
                type="button"
                className="option"
                data-kind={choice.kind}
                onClick={() => choose(choice)}
              >
                {choice.text}
              </button>
            ))}
          </div>
        </div>
      )}
      {node.ending && (
        <div className="story-ending">
          <p className="story-ending-title">{`结局：${node.ending.title}`}</p>
          <FeedbackCard kind={node.ending.kind} text={node.ending.reflection} />
        </div>
      )}
      <div className="choice-row">
        {node.ending && canGoBack && (
          <button type="button" className="btn btn-secondary" onClick={back}>
            回到上一个岔路口
          </button>
        )}
        {history.length > 1 && (
          <button
            type="button"
            className="btn btn-quiet"
            onClick={() => setHistory([activity.start])}
          >
            从头再读一遍
          </button>
        )}
      </div>
    </>
  );
}

import { SpeakButton } from '../components/SpeakButton';
import type { OptionKind } from '../content/types';

export const KIND_LABEL: Record<OptionKind, string> = {
  helpful: '这样做挺好',
  mixed: '这样做有好有不好',
  unhelpful: '这样做可能不太顺利',
};

const KIND_MARK: Record<OptionKind, string> = {
  helpful: '🌱',
  mixed: '🤔',
  unhelpful: '💭',
};

export function ActivityPrompt({ text, id }: { text: string; id?: string }) {
  return (
    <div className="activity-prompt">
      <p id={id}>{text}</p>
      <SpeakButton items={[{ text }]} label="听题目" />
    </div>
  );
}

export function FeedbackCard({ kind, text }: { kind?: OptionKind; text: string }) {
  return (
    <div className={`feedback feedback-${kind ?? 'info'}`}>
      <span className="feedback-mark" aria-hidden="true">
        {kind ? KIND_MARK[kind] : '💡'}
      </span>
      <div className="feedback-body">
        {kind && <p className="feedback-label">{KIND_LABEL[kind]}</p>}
        <p className="feedback-text">{text}</p>
      </div>
      <SpeakButton items={[{ text }]} label="听这段话" />
    </div>
  );
}

export function StatusLine({ message }: { message: string }) {
  return (
    <p className="activity-status" role="status" aria-live="polite">
      {message}
    </p>
  );
}

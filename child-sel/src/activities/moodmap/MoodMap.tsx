import { useMemo, useState } from 'react';
import { SpeakOptions } from '../../components/SpeakButton';
import { QUADRANT_LABELS, emotionById, emotionsFor } from '../../content/emotions';
import type { Band, Quadrant } from '../../content/types';
import { shuffle } from '../../lib/shuffle';
import { StatusLine } from '../common';
import { placeWord, quadrantOf } from './logic';

const GRID: readonly Quadrant[] = [
  'high-unpleasant',
  'high-pleasant',
  'low-unpleasant',
  'low-pleasant',
];

export type MoodMapProps =
  | { mode: 'place'; emotionIds: string[]; seed: string; onDone(): void }
  | {
      mode: 'pick';
      band: Band;
      max: number;
      initial?: readonly string[];
      onChange(ids: string[]): void;
    };

function wordLabel(id: string): string {
  const emotion = emotionById(id);
  return emotion ? `${emotion.emoji} ${emotion.name}` : id;
}

function PlaceMode({ emotionIds, seed, onDone }: Extract<MoodMapProps, { mode: 'place' }>) {
  const order = useMemo(() => shuffle(emotionIds, seed), [emotionIds, seed]);
  const [selected, setSelected] = useState<string | null>(null);
  const [placed, setPlaced] = useState<Readonly<Record<string, Quadrant>>>({});
  const [message, setMessage] = useState('');
  const pool = order.filter((id) => !placed[id]);

  function drop(quadrant: Quadrant) {
    if (!selected) {
      setMessage('先点一个词，再点它属于的区域。');
      return;
    }
    const result = placeWord(selected, quadrant);
    setSelected(null);
    if (!result.accepted) {
      setMessage(result.hint);
      return;
    }
    const next = { ...placed, [selected]: quadrant };
    setPlaced(next);
    setMessage('放好了。');
    if (emotionIds.every((id) => next[id])) onDone();
  }

  return (
    <div className="moodmap">
      {pool.length > 0 && (
        <>
          <SpeakOptions
            label="听待放的情绪词"
            options={pool.map((id) => emotionById(id)?.name ?? id)}
          />
          <ul className="card-pool" aria-label="待放的词">
            {pool.map((id) => (
              <li key={id}>
                <button
                  type="button"
                  className="option option-card"
                  aria-pressed={selected === id}
                  onClick={() => setSelected(selected === id ? null : id)}
                >
                  {wordLabel(id)}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
      <div className="moodmap-grid">
        <span className="moodmap-axis moodmap-axis-top">能量高</span>
        {GRID.map((quadrant) => (
          <div key={quadrant} className={`moodmap-cell q-${quadrant}`}>
            <button type="button" className="moodmap-target" onClick={() => drop(quadrant)}>
              {QUADRANT_LABELS[quadrant].label}
            </button>
            <ul className="moodmap-words">
              {emotionIds
                .filter((id) => placed[id] === quadrant)
                .map((id) => (
                  <li key={id}>{wordLabel(id)}</li>
                ))}
            </ul>
          </div>
        ))}
        <span className="moodmap-axis moodmap-axis-bottom">能量低</span>
      </div>
      <StatusLine message={message} />
    </div>
  );
}

function PickMode({ band, max, initial, onChange }: Extract<MoodMapProps, { mode: 'pick' }>) {
  const [open, setOpen] = useState<Quadrant | null>(null);
  const [picked, setPicked] = useState<string[]>(() => [...(initial ?? [])]);
  const [message, setMessage] = useState('');
  const words = emotionsFor(band);

  function toggle(id: string) {
    if (picked.includes(id)) {
      const next = picked.filter((value) => value !== id);
      setPicked(next);
      setMessage('');
      onChange(next);
      return;
    }
    if (picked.length >= max) {
      setMessage(`最多选 ${max} 个`);
      return;
    }
    const next = [...picked, id];
    setPicked(next);
    setMessage('');
    onChange(next);
  }

  return (
    <div className="moodmap">
      <div className="moodmap-grid">
        <span className="moodmap-axis moodmap-axis-top">能量高</span>
        {GRID.map((quadrant) => {
          const count = picked.filter((id) => quadrantOf(id) === quadrant).length;
          return (
            <div key={quadrant} className={`moodmap-cell q-${quadrant}`}>
              <button
                type="button"
                className="moodmap-target"
                aria-expanded={open === quadrant}
                onClick={() => setOpen(open === quadrant ? null : quadrant)}
              >
                {QUADRANT_LABELS[quadrant].label}
              </button>
              {count > 0 && <span className="moodmap-count">已选 {count} 个</span>}
            </div>
          );
        })}
        <span className="moodmap-axis moodmap-axis-bottom">能量低</span>
      </div>
      {open && (
        <>
          <SpeakOptions
            label="听这个区域的情绪词"
            options={words
              .filter((emotion) => emotion.quadrant === open)
              .map(({ name, explain }) => `${name}。${explain}`)}
          />
          <ul className="moodmap-choices" aria-label={QUADRANT_LABELS[open].label}>
            {words
              .filter((emotion) => emotion.quadrant === open)
              .map((emotion) => (
                <li key={emotion.id}>
                  <button
                    type="button"
                    className="word-choice"
                    aria-pressed={picked.includes(emotion.id)}
                    onClick={() => toggle(emotion.id)}
                  >
                    <span className="word-name">
                      {emotion.name} <span aria-hidden="true">{emotion.emoji}</span>
                    </span>
                    <span className="word-explain">{emotion.explain}</span>
                  </button>
                </li>
              ))}
          </ul>
        </>
      )}
      {picked.length > 0 && (
        <p className="moodmap-summary">
          你选了：{picked.map((id) => emotionById(id)?.name ?? id).join('、')}
        </p>
      )}
      <StatusLine message={message} />
    </div>
  );
}

export function MoodMap(props: MoodMapProps) {
  return props.mode === 'place' ? <PlaceMode {...props} /> : <PickMode {...props} />;
}

import { useState } from 'react';
import { useAppStore } from '../../app/store';
import { emotionById, QUADRANT_LABELS, QUADRANTS } from '../../content/emotions';
import type { CheckIn, Profile } from '../../lib/schema';
import { dayKey } from '../../lib/time';

function topQuadrant(entries: CheckIn[]) {
  const counts = new Map(QUADRANTS.map((quadrant) => [quadrant, 0]));
  for (const entry of entries) {
    for (const id of entry.emotionIds) {
      const quadrant = emotionById(id)?.quadrant;
      if (quadrant) counts.set(quadrant, (counts.get(quadrant) ?? 0) + 1);
    }
  }
  return QUADRANTS.reduce<(typeof QUADRANTS)[number] | undefined>(
    (top, quadrant) =>
      (counts.get(quadrant) ?? 0) > (top ? (counts.get(top) ?? 0) : 0) ? quadrant : top,
    undefined,
  );
}

export function Calendar({ profile }: { profile: Profile }) {
  const { now } = useAppStore();
  const [offset, setOffset] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const today = now();
  const month = new Date(today.getFullYear(), today.getMonth() - offset, 1);
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const title = `${month.getFullYear()} 年 ${month.getMonth() + 1} 月`;
  const byDay = new Map<string, CheckIn[]>();
  for (const entry of profile.checkins) {
    const key = dayKey(new Date(entry.at));
    const group = byDay.get(key);
    if (group) group.push(entry);
    else byDay.set(key, [entry]);
  }
  const picked = selected ? byDay.get(selected) : undefined;
  function move(delta: number) {
    setOffset(offset + delta);
    setSelected(null);
  }
  return (
    <>
      <div className="choice-row room-month">
        <button
          type="button"
          className="btn btn-secondary"
          disabled={offset >= 11}
          onClick={() => move(1)}
        >
          上个月
        </button>
        <strong aria-live="polite">{title}</strong>
        <button
          type="button"
          className="btn btn-secondary"
          disabled={offset === 0}
          onClick={() => move(-1)}
        >
          下个月
        </button>
      </div>
      <div className="room-calendar" aria-label={title} role="group">
        {['一', '二', '三', '四', '五', '六', '日'].map((day) => (
          <span key={day}>周{day}</span>
        ))}
        {Array.from({ length: (month.getDay() + 6) % 7 }, (_, index) => (
          <span key={`blank-${index}`} aria-hidden="true" />
        ))}
        {Array.from({ length: days }, (_, index) => {
          const date = index + 1;
          const key = dayKey(new Date(month.getFullYear(), month.getMonth(), date));
          const entries = byDay.get(key);
          if (!entries) return <span key={key}>{date}</span>;
          const quadrant = topQuadrant(entries);
          return (
            <button
              key={key}
              type="button"
              className={`room-day${quadrant ? ` q-${quadrant}` : ''}`}
              aria-label={`${date} 日：${quadrant ? QUADRANT_LABELS[quadrant].label : '有心情记录'}`}
              aria-pressed={selected === key}
              onClick={() => setSelected(key)}
            >
              {date}
            </button>
          );
        })}
      </div>
      {picked && (
        <ul aria-label={`${selected} 的心情`}>
          {picked.map((entry) => (
            <li key={entry.id}>
              {entry.emotionIds.map((id) => emotionById(id)?.name ?? '旧版情绪记录').join('、')}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

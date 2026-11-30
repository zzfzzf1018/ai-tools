import { useAppStore } from '../../app/store';
import { areaById } from '../../content/areas';
import { missionsFor } from '../../content';
import type { AreaId } from '../../content/types';
import { isCompleted } from '../home/HomePage';

export function AreaPage({ areaId }: { areaId: AreaId }) {
  const { profile } = useAppStore();
  const area = areaById(areaId);
  if (!profile || !area) return null;
  const missions = missionsFor(profile.band, areaId);

  return (
    <section className={`area area-${areaId} area-${profile.band}`}>
      <a className="back-link" href="#/home">
        回到小镇
      </a>
      <header className="area-header">
        <span className="area-emoji" aria-hidden="true">
          {area.emoji}
        </span>
        <div>
          <h1>{area.place}</h1>
          <p className="area-skill">
            {area.skill}：{area.tagline}
          </p>
        </div>
      </header>
      {missions.length === 0 ? (
        <p>这里的关卡还在准备中。</p>
      ) : (
        <ol className="mission-list" aria-label="这里的关卡">
          {missions.map((mission) => {
            const done = isCompleted(profile, mission.id);
            return (
              <li key={mission.id}>
                <a
                  className={`mission-card${done ? ' is-done' : ''}`}
                  href={`#/mission/${mission.id}`}
                >
                  <span className="mission-order" aria-hidden="true">
                    {mission.order}
                  </span>
                  <span className="mission-card-body">
                    <span className="mission-card-title">{mission.title}</span>
                    <span className="mission-card-goal">{mission.goal}</span>
                  </span>
                  {mission.extension && <span className="mission-badge">★ 新玩法</span>}
                  {done && <span className="mission-done">已完成</span>}
                </a>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}

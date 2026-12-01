import { useAppStore } from '../../app/store';
import { Guide } from '../../components/Guide';
import { AREAS, areaById } from '../../content/areas';
import { missionsFor } from '../../content';
import type { AreaId, Mission } from '../../content/types';
import { recommendMission } from '../../lib/recommend';
import type { Profile } from '../../lib/schema';

export const MISSIONS_PER_AREA = 4;

export function isCompleted(profile: Profile, missionId: string): boolean {
  return (profile.progress[missionId]?.timesCompleted ?? 0) > 0;
}

export function areaProgress(
  profile: Profile,
  areaId: AreaId,
): { done: number; missions: Mission[] } {
  const missions = missionsFor(profile.band, areaId);
  return { done: missions.filter((mission) => isCompleted(profile, mission.id)).length, missions };
}

function TodayPick({ profile }: { profile: Profile }) {
  const { now } = useAppStore();
  const missions = missionsFor(profile.band);
  const pick = recommendMission(profile, missions, now());
  const mission = pick ? missions.find((entry) => entry.id === pick.missionId) : undefined;
  if (!pick || !mission) return null;
  const area = areaById(mission.area);
  return (
    <section className="today-pick" aria-labelledby="today-pick-title">
      <h2 id="today-pick-title" className="today-pick-label">
        今天推荐
      </h2>
      <a className="today-pick-card" href={`#/mission/${mission.id}`}>
        <span className="today-pick-emoji" aria-hidden="true">
          {area?.emoji}
        </span>
        <span className="today-pick-title">{mission.title}</span>
        <span className="today-pick-reason">{pick.reason}</span>
      </a>
    </section>
  );
}

function JuniorHome({ profile }: { profile: Profile }) {
  const windows = profile.checkins.length;
  return (
    <div className="home home-junior">
      <section className="home-hero" aria-label="今天">
        <Guide band="junior" text="今天心里是什么样子？" />
        <div className="hero-actions">
          <a className="btn btn-primary btn-large" href="#/checkin">
            记一记心情
          </a>
          <a className="btn btn-secondary btn-large" href="#/tools">
            冷静工具箱
          </a>
        </div>
        <p className="windows-line">
          {windows > 0 ? `小镇已经亮起 ${windows} 扇窗` : '记一次心情，小镇就会亮起一扇窗'}
        </p>
      </section>

      <TodayPick profile={profile} />

      <section className="town" aria-labelledby="town-title">
        <h2 id="town-title" className="section-title">
          小镇地图
        </h2>
        <ul className="town-map">
          {AREAS.map((area) => {
            const { done } = areaProgress(profile, area.id);
            return (
              <li key={area.id}>
                <a className={`stamp stamp-${area.id}`} href={`#/area/${area.id}`}>
                  <span className="stamp-emoji" aria-hidden="true">
                    {area.emoji}
                  </span>
                  <span className="stamp-place">{area.place}</span>
                  <span className="stamp-skill">{area.skill}</span>
                  <span className="stamp-progress">
                    已完成 {done}/{MISSIONS_PER_AREA}
                  </span>
                </a>
              </li>
            );
          })}
          <li>
            <a className="stamp stamp-help" href="#/help">
              <span className="stamp-emoji" aria-hidden="true">
                🆘
              </span>
              <span className="stamp-place">求助站</span>
              <span className="stamp-skill">遇到难事，这里有人帮你</span>
            </a>
          </li>
        </ul>
      </section>
    </div>
  );
}

function SeniorHome({ profile }: { profile: Profile }) {
  return (
    <div className="home home-senior">
      <section className="home-hero" aria-label="今天">
        <Guide band="senior" text="今天感觉怎么样？先给它找一个准确的词。" />
        <div className="hero-actions">
          <a className="btn btn-primary" href="#/checkin">
            打开情绪地图
          </a>
          <a className="btn btn-secondary" href="#/me/notebook">
            我的小本子
          </a>
          <a className="btn btn-secondary" href="#/tools">
            冷静工具箱
          </a>
        </div>
      </section>

      <TodayPick profile={profile} />

      <section className="metro-section" aria-labelledby="metro-title">
        <h2 id="metro-title" className="section-title">
          五条线路
        </h2>
        <ol className="metro">
          {AREAS.map((area) => {
            const { done, missions } = areaProgress(profile, area.id);
            return (
              <li key={area.id} className={`metro-line line-${area.id}`}>
                <a className="line-badge" href={`#/area/${area.id}`}>
                  <span className="line-name">{area.skill}</span>
                  <span className="line-place">{area.place}</span>
                  <span className="line-progress">
                    {done}/{MISSIONS_PER_AREA}
                  </span>
                </a>
                <ol className="metro-track">
                  {missions.map((mission) => {
                    const completed = isCompleted(profile, mission.id);
                    return (
                      <li key={mission.id}>
                        <a
                          className={`station${completed ? ' is-done' : ''}`}
                          href={`#/mission/${mission.id}`}
                          aria-label={`${mission.title}${completed ? '，已完成' : ''}`}
                        >
                          <span className="station-dot" aria-hidden="true" />
                          <span className="station-name">{mission.title}</span>
                        </a>
                      </li>
                    );
                  })}
                </ol>
              </li>
            );
          })}
        </ol>
        <p className="help-line">
          <a href="#/help">遇到难事？去求助站</a>
        </p>
      </section>
    </div>
  );
}

export function HomePage() {
  const { profile } = useAppStore();
  if (!profile) return null;
  return profile.band === 'junior' ? (
    <JuniorHome profile={profile} />
  ) : (
    <SeniorHome profile={profile} />
  );
}

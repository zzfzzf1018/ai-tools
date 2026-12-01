import { useAppStore } from '../../app/store';
import { ME_TABS, toHash, type MeTab } from '../../app/router';
import { getMission, rewardMission } from '../../content';
import { Calendar } from './Calendar';
import { Settings } from './Settings';
import { Notebook } from './Notebook';

const LABELS: Record<MeTab, string> = {
  calendar: '心情日历',
  collection: '收藏',
  challenges: '本周挑战',
  settings: '设置',
  notebook: '我的小本子',
};

function Collection() {
  const { profile } = useAppStore();
  const cards = (profile?.collection ?? []).flatMap((id) => {
    const mission = rewardMission(id);
    return mission ? [mission.reward] : [];
  });
  return (
    <>
      <p>已收集 {cards.length} 张</p>
      {cards.length === 0 && <p>完成一关，就能收下一张卡。</p>}
      <ul className="room-list">
        {cards.map((card) => (
          <li key={card.id} className="skill-card">
            <h3>
              {card.emoji} {card.title}
            </h3>
            <p>{card.text}</p>
            {card.whenToUse && <p>什么时候用：{card.whenToUse}</p>}
          </li>
        ))}
      </ul>
    </>
  );
}

function Challenges() {
  const { profile, dispatch, now } = useAppStore();
  const entries = (profile?.challenges ?? []).flatMap((challenge) => {
    const mission = getMission(challenge.missionId);
    return mission ? [{ challenge, mission }] : [];
  });
  return (
    <>
      {entries.length === 0 && <p>在关卡的「用一用」选一个想尝试的挑战吧。</p>}
      <ul className="room-list">
        {entries.map(({ challenge, mission }, index) => (
          <li key={`${mission.id}-${index}`} className="skill-card">
            <h3>{mission.title}</h3>
            <p>{mission.apply.challenge}</p>
            {challenge.doneAt ? (
              <p>已完成</p>
            ) : (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() =>
                  dispatch({
                    type: 'challenge/done',
                    missionId: mission.id,
                    at: now().toISOString(),
                  })
                }
              >
                完成了
              </button>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}

export function MePage({ tab }: { tab: MeTab }) {
  const { profile } = useAppStore();
  if (!profile) return null;
  const active = tab === 'notebook' && profile.band !== 'senior' ? 'calendar' : tab;
  const tabs = ME_TABS.filter((entry) => entry !== 'notebook' || profile.band === 'senior');
  return (
    <section className="page page-narrow room">
      <h1>我的小屋</h1>
      <nav className="choice-row room-nav" aria-label="小屋菜单">
        {tabs.map((entry) => (
          <a
            key={entry}
            className={`btn btn-${entry === active ? 'primary' : 'secondary'}`}
            aria-current={entry === active ? 'page' : undefined}
            href={toHash({ name: 'me', tab: entry })}
          >
            {LABELS[entry]}
          </a>
        ))}
      </nav>
      <section key={`${profile.id}-${active}`}>
        <h2>{LABELS[active]}</h2>
        {active === 'calendar' && <Calendar profile={profile} />}
        {active === 'collection' && <Collection />}
        {active === 'challenges' && <Challenges />}
        {active === 'settings' && <Settings profile={profile} />}
        {active === 'notebook' && <Notebook profile={profile} />}
      </section>
    </section>
  );
}

export function WhatParentsSee() {
  return (
    <section className="page page-narrow">
      <a className="back-link" href="#/home">
        回到小镇
      </a>
      <h1>家长能看到什么</h1>
      <h2>家长区看得到</h2>
      <ul>
        <li>签到天数和整体的心情变化</li>
        <li>练过的关卡、挑战和冷静工具</li>
      </ul>
      <h2>家长看不到</h2>
      <ul>
        <li>我的小本子里的私密笔记</li>
        <li>在表达练习里自己输入的句子</li>
      </ul>
      <p>家长看不到，是指这些内容不显示在家长区。共用电脑上，其他人也可能打开你的档案。</p>
    </section>
  );
}

import { useState } from 'react';
import { useAppStore } from '../../app/store';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { Dialog } from '../../components/Dialog';
import { getMission, MISSIONS } from '../../content';
import { AREAS, areaById } from '../../content/areas';
import { QUADRANTS, QUADRANT_LABELS } from '../../content/emotions';
import { familyCardsFor } from '../../content/family-cards';
import { toolById } from '../../content/tools';
import { BREAK_REMINDER_MINUTES, CONTEXT_LABELS, type Profile } from '../../lib/schema';
import {
  helpfulTools,
  intensitySeries,
  leastPractisedAreas,
  monthSummary,
  moodDistribution,
  topContexts,
  weekSummary,
} from '../../lib/stats';
import { conversationStarters } from '../../lib/talk';
import { Settings } from '../me/Settings';
import { BackupPanel } from './BackupPanel';
import { ParentGate } from './ParentGate';

function Trends({ profile, now }: { profile: Profile; now: Date }) {
  const [days, setDays] = useState<14 | 30>(14);
  const distribution = moodDistribution(profile.checkins, days, now);
  const series = intensitySeries(profile.checkins, days, now);
  const intensity = series.filter(({ average }) => average !== null);
  const contexts = topContexts(profile.checkins, days, now);
  return (
    <section className="help-section">
      <h2>近期签到</h2>
      <div className="choice-row">
        {([14, 30] as const).map((range) => (
          <button
            type="button"
            className="chip"
            key={range}
            aria-pressed={range === days}
            onClick={() => setDays(range)}
          >
            近 {range} 天
          </button>
        ))}
      </div>
      {intensity.length === 0 ? (
        <p>这段时间还没有签到。</p>
      ) : (
        <>
          <h3>情绪区域（按选词次数）</h3>
          <ul>
            {QUADRANTS.map((quadrant) => (
              <li key={quadrant}>
                {QUADRANT_LABELS[quadrant].label}：{distribution[quadrant]}
              </li>
            ))}
          </ul>
          <h3>平均强度（只显示有签到的日期）</h3>
          <svg
            className="intensity-chart"
            viewBox="0 0 310 150"
            role="img"
            aria-label={`近 ${days} 天情绪强度变化`}
          >
            {[1, 3, 5].map((level) => (
              <g key={level}>
                <line x1="30" x2="300" y1={125 - (level - 1) * 25} y2={125 - (level - 1) * 25} />
                <text x="10" y={129 - (level - 1) * 25}>
                  {level}
                </text>
              </g>
            ))}
            {series.map((entry, index) => {
              if (entry.average === null) return null;
              const x = 30 + (index * 270) / (series.length - 1);
              const y = 125 - (entry.average - 1) * 25;
              const previous = series[index - 1]?.average;
              return (
                <g key={entry.day}>
                  {previous !== undefined && previous !== null && (
                    <line
                      className="chart-line"
                      x1={30 + ((index - 1) * 270) / (series.length - 1)}
                      y1={125 - (previous - 1) * 25}
                      x2={x}
                      y2={y}
                    />
                  )}
                  <circle cx={x} cy={y} r="3" />
                </g>
              );
            })}
          </svg>
          <ul>
            {intensity.map(({ day, average }) => (
              <li key={day}>
                {day}：{average?.toFixed(1)} / 5
              </li>
            ))}
          </ul>
          {contexts.length > 0 && (
            <>
              <h3>常提到的场景</h3>
              <ul>
                {contexts.map(({ context, count }) => (
                  <li key={context}>
                    {CONTEXT_LABELS[context]}：{count} 次
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      )}
    </section>
  );
}

function FamilyCards({ profile }: { profile: Profile }) {
  const [paper, setPaper] = useState<'a4' | 'a5'>('a4');
  function print(id: string) {
    document.body.dataset.print = id;
    document.body.dataset.paper = paper;
    const clear = () => {
      delete document.body.dataset.print;
      delete document.body.dataset.paper;
    };
    try {
      window.print();
    } finally {
      clear();
    }
  }
  return (
    <section className="help-section print-section">
      <h2>家庭任务卡</h2>
      <div className="choice-row no-print">
        <label>
          打印方式{' '}
          <select
            value={paper}
            onChange={(event) => setPaper(event.target.value === 'a5' ? 'a5' : 'a4')}
          >
            <option value="a4">A4：一页一张</option>
            <option value="a5">A4：一页两张（A5）</option>
          </select>
        </label>
        <button type="button" className="btn btn-secondary" onClick={() => print('all')}>
          打印全部
        </button>
      </div>
      <div className="room-list print-cards">
        {familyCardsFor(profile.band).map((card) => (
          <article className="skill-card print-card" key={card.id} data-card={card.id}>
            <h3>{areaById(card.area)?.skill}</h3>
            <p>{card.practice}</p>
            <ul>
              {card.questions.map((question) => (
                <li key={question}>{question}</li>
              ))}
            </ul>
            <p>给大人的提示：{card.parentTip}</p>
            <button
              type="button"
              className="btn btn-quiet no-print"
              onClick={(event) => {
                const article = event.currentTarget.closest('article');
                article?.setAttribute('data-print-selected', '');
                try {
                  print(card.id);
                } finally {
                  article?.removeAttribute('data-print-selected');
                }
              }}
            >
              打印这张
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}

function ChildOverview({ profile }: { profile: Profile }) {
  const { dispatch, now } = useAppStore();
  const [remove, setRemove] = useState(0);
  const [removeError, setRemoveError] = useState('');
  const [period, setPeriod] = useState<'week' | 'month'>('week');
  const date = now();
  const summary =
    period === 'week'
      ? weekSummary(profile, MISSIONS, date)
      : monthSummary(profile, MISSIONS, date);
  const least = leastPractisedAreas(
    profile,
    MISSIONS.filter(({ band }) => band === profile.band),
    date,
  );
  const tools = helpfulTools(profile.toolUses);
  return (
    <>
      <section className="help-section" aria-label="练习概览">
        <h2>{period === 'week' ? '本周概览' : '近 30 天概览'}</h2>
        <div className="choice-row">
          <button
            type="button"
            className="chip"
            aria-pressed={period === 'week'}
            onClick={() => setPeriod('week')}
          >
            本周
          </button>
          <button
            type="button"
            className="chip"
            aria-pressed={period === 'month'}
            onClick={() => setPeriod('month')}
          >
            近 30 天
          </button>
        </div>
        <p>
          签到 {summary.checkinDays} 天，完成 {summary.completed} 个关卡。
        </p>
        <p>
          这段时间练过：
          {AREAS.filter(({ id }) => summary.areaCounts[id])
            .map(({ skill }) => skill)
            .join('、') || '还没有记录'}
        </p>
        <p>最近较少练习：{least.map((area) => areaById(area)?.skill).join('、')}</p>
        <p>
          进行中的挑战：
          {summary.activeChallenge ? getMission(summary.activeChallenge.missionId)?.title : '暂无'}
        </p>
      </section>
      <Trends profile={profile} now={date} />
      <section className="help-section">
        <h2>有用的方法</h2>
        {tools.length ? (
          <ul>
            {tools.map(({ toolId, count }) => (
              <li key={toolId}>
                {toolById(toolId)?.name}：{count} 次好一点
              </li>
            ))}
          </ul>
        ) : (
          <p>还没有被标记为「好一点」的方法。</p>
        )}
      </section>
      <section className="help-section">
        <h2>可以聊聊</h2>
        <ul>
          {conversationStarters(profile, MISSIONS, date).map((question) => (
            <li key={question}>{question}</li>
          ))}
        </ul>
      </section>
      <FamilyCards profile={profile} />
      <section className="help-section">
        <h2>设置</h2>
        <Settings profile={profile} />
        <fieldset className="field">
          <legend className="field-label">休息提醒</legend>
          <div className="choice-row">
            {BREAK_REMINDER_MINUTES.map((minutes) => (
              <button
                type="button"
                className="chip"
                key={minutes}
                aria-pressed={minutes === profile.settings.breakReminderMin}
                onClick={() =>
                  dispatch({
                    type: 'settings/update',
                    profileId: profile.id,
                    patch: { breakReminderMin: minutes },
                  })
                }
              >
                {minutes ? `${minutes} 分钟` : '关闭'}
              </button>
            ))}
          </div>
        </fieldset>
        <button type="button" className="btn btn-quiet" onClick={() => setRemove(1)}>
          删除这个档案
        </button>
        {removeError && <p role="alert">{removeError}</p>}
        <ConfirmDialog
          open={remove > 0}
          title={remove === 1 ? `删除「${profile.nickname}」？` : '确定永久删除？'}
          message="这个档案的进度和小本子都会从设备上删除。"
          confirmLabel={remove === 1 ? '继续' : '永久删除档案'}
          onCancel={() => setRemove(0)}
          onConfirm={() => {
            if (remove === 1) setRemove(2);
            else {
              if (!dispatch({ type: 'profile/delete', id: profile.id })) {
                setRemoveError('无法删除档案，请检查设备存储空间和权限。');
              }
              setRemove(0);
            }
          }}
        />
      </section>
    </>
  );
}

export function ParentPage() {
  const { data, profile } = useAppStore();
  const [child, setChild] = useState<string | null>(null);
  const [changing, setChanging] = useState(false);
  const [changed, setChanged] = useState(false);
  const viewed = data.profiles.find(({ id }) => id === child) ?? profile ?? data.profiles[0];
  return (
    <section className="page page-narrow parent-page">
      <header className="no-print">
        <a className="back-link" href="#/home">
          回到小镇
        </a>
        <h1>家长区</h1>
        <a href="#/what-parents-see">给孩子看：家长能看到什么</a>
        {viewed && (
          <label className="field">
            <span>查看档案</span>
            <select value={viewed.id} onChange={(event) => setChild(event.target.value)}>
              {data.profiles.map(({ id, nickname }) => (
                <option key={id} value={id}>
                  {nickname}
                </option>
              ))}
            </select>
          </label>
        )}
      </header>
      {viewed ? (
        <ChildOverview key={viewed.id} profile={viewed} />
      ) : (
        <p>还没有儿童档案。回到首页就能新建档案。</p>
      )}
      <section className="help-section">
        <h2>家长密码</h2>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => {
            setChanged(false);
            setChanging(true);
          }}
        >
          修改密码
        </button>
        {changed && <p role="status">家长密码已更新。</p>}
        <Dialog open={changing} title="修改家长密码" onClose={() => setChanging(false)}>
          <ParentGate
            change
            onChanged={() => {
              setChanging(false);
              setChanged(true);
            }}
          />
          <button type="button" className="btn btn-quiet" onClick={() => setChanging(false)}>
            取消
          </button>
        </Dialog>
      </section>
      <BackupPanel />
      <footer>
        <p>孩子的私密笔记不会显示在这里，也不会被导出。</p>
      </footer>
    </section>
  );
}

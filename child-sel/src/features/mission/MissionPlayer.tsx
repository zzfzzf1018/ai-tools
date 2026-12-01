import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityHost } from '../../activities/ActivityHost';
import type { ActivityEvent } from '../../activities/types';
import { navigate } from '../../app/router';
import { useSpeech } from '../../app/speech';
import { useAppStore } from '../../app/store';
import { GUIDES } from '../../components/Guide';
import { SpeakButton } from '../../components/SpeakButton';
import { areaById } from '../../content/areas';
import { getMission } from '../../content';
import type { Activity, Line, Mission } from '../../content/types';
import type { Profile } from '../../lib/schema';

export type MissionStep =
  | { kind: 'intro' }
  | { kind: 'teach' }
  | { kind: 'practice'; index: number }
  | { kind: 'apply' }
  | { kind: 'reward' };

export function stepsOf(mission: Mission): MissionStep[] {
  return [
    { kind: 'intro' },
    { kind: 'teach' },
    ...mission.practices.map((_, index) => ({ kind: 'practice' as const, index })),
    { kind: 'apply' },
    { kind: 'reward' },
  ];
}

function stepLabel(step: MissionStep): string {
  switch (step.kind) {
    case 'intro':
      return '开场';
    case 'teach':
      return '学一学';
    case 'practice':
      return `练一练 ${step.index + 1}`;
    case 'apply':
      return '用一用';
    case 'reward':
      return '收获';
  }
}

export function practicePrompt(activity: Activity): string {
  switch (activity.type) {
    case 'perspective':
    case 'tone':
    case 'builder':
      return activity.scene;
    case 'thought':
      return activity.event;
    case 'story':
      return activity.title;
    case 'breathe':
    case 'calmplay':
      return activity.intro;
    default:
      return activity.prompt;
  }
}

function linesFor(step: MissionStep, mission: Mission): Line[] {
  switch (step.kind) {
    case 'intro':
      return mission.intro;
    case 'teach':
      return [mission.teach.idea, ...mission.teach.points].map((text) => ({
        text,
        speaker: 'guide',
      }));
    case 'practice':
      return [{ text: practicePrompt(mission.practices[step.index]) }];
    case 'apply':
      return [{ text: mission.apply.challenge, speaker: 'guide' }];
    case 'reward':
      return [{ text: `${mission.reward.title}。${mission.reward.text}`, speaker: 'guide' }];
  }
}

const RATINGS: { value: 1 | 2 | 3; label: string }[] = [
  { value: 3, label: '有用' },
  { value: 2, label: '有一点' },
  { value: 1, label: '还没感觉' },
];

function Player({ mission, profile }: { mission: Mission; profile: Profile }) {
  const { dispatch, now } = useAppStore();
  const { ready, speakLines, stop } = useSpeech();
  const steps = useMemo(() => stepsOf(mission), [mission]);
  const [index, setIndex] = useState(() => {
    const saved = profile.progress[mission.id]?.resumeStep;
    return saved !== undefined && Number.isInteger(saved) && saved >= 0 && saved < steps.length
      ? saved
      : 0;
  });
  const [practiceDone, setPracticeDone] = useState<ReadonlySet<number>>(new Set());
  const completed = useRef(false);
  const step = steps[index];
  const area = areaById(mission.area);
  const guide = GUIDES[profile.band];
  const autoRead = profile.settings.autoRead;
  const rating = profile.progress[mission.id]?.rating;
  const challengeActive = profile.challenges.some(
    (challenge) => challenge.missionId === mission.id && !challenge.doneAt,
  );

  useEffect(() => {
    if (!autoRead || !ready) return;
    speakLines(linesFor(step, mission));
    return () => stop();
  }, [autoRead, ready, step, mission, speakLines, stop]);

  const doneHandlers = useMemo(
    () =>
      mission.practices.map(
        (_, practiceIndex) => () =>
          setPracticeDone((current) => new Set(current).add(practiceIndex)),
      ),
    [mission],
  );

  const handleEvent = useCallback(
    (event: ActivityEvent) => {
      if (event.type === 'story-ending') {
        dispatch({ type: 'story/ending', storyId: event.storyId, endingId: event.endingId });
      } else {
        dispatch({ type: 'sayit/add' });
      }
    },
    [dispatch],
  );

  function go(next: number) {
    setIndex(next);
    dispatch({ type: 'mission/step', missionId: mission.id, step: next });
  }

  function complete() {
    if (completed.current) return;
    completed.current = true;
    dispatch({
      type: 'mission/complete',
      missionId: mission.id,
      rewardId: mission.reward.id,
      at: now().toISOString(),
    });
    navigate({ name: 'area', areaId: mission.area });
  }

  const canAdvance = step.kind !== 'practice' || practiceDone.has(step.index);

  return (
    <article className={`mission mission-${profile.band}`}>
      <header className="mission-header">
        <div className="mission-heading">
          <p className="mission-place">
            <span aria-hidden="true">{area?.emoji}</span> {area?.place}
          </p>
          <h1 className="mission-title">{mission.title}</h1>
        </div>
        <button
          type="button"
          className="btn btn-quiet mission-leave"
          onClick={() => navigate({ name: 'area', areaId: mission.area })}
        >
          离开
        </button>
        <p className="mission-progress">{`第 ${index + 1} / ${steps.length} 步`}</p>
        <ol className="mission-steps" aria-label="关卡步骤">
          {steps.map((entry, position) => (
            <li
              key={stepLabel(entry)}
              className={position < index ? 'is-past' : undefined}
              aria-current={position === index ? 'step' : undefined}
            >
              {stepLabel(entry)}
            </li>
          ))}
        </ol>
      </header>

      <section className="mission-body" aria-label={stepLabel(step)}>
        {step.kind === 'intro' && (
          <div className="mission-scene">
            {mission.intro.map((line) => (
              <p key={line.text} className={`scene-line scene-${line.speaker ?? 'narrator'}`}>
                {line.speaker === 'guide' && <span className="scene-speaker">{guide.name}</span>}
                {line.text}
              </p>
            ))}
            <SpeakButton
              items={mission.intro.map((line) => ({
                text: line.text,
                role: line.speaker ?? 'narrator',
              }))}
              label="听开场"
            />
          </div>
        )}

        {step.kind === 'teach' && (
          <div className="mission-teach">
            <h2>学一学</h2>
            <p className="teach-idea">{mission.teach.idea}</p>
            <ul className="teach-points">
              {mission.teach.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            <SpeakButton
              items={[mission.teach.idea, ...mission.teach.points].map((text) => ({
                text,
                role: 'guide',
              }))}
              label="听这一段"
            />
          </div>
        )}

        {step.kind === 'practice' && (
          <ActivityHost
            key={mission.practices[step.index].id}
            activity={mission.practices[step.index]}
            band={profile.band}
            onDone={doneHandlers[step.index]}
            onEvent={handleEvent}
            endingsSeen={profile.endingsSeen[mission.practices[step.index].id] ?? []}
          />
        )}

        {step.kind === 'apply' && (
          <div className="mission-apply">
            <h2>用一用</h2>
            <p className="apply-challenge">{mission.apply.challenge}</p>
            <SpeakButton
              items={[{ text: mission.apply.challenge, role: 'guide' }]}
              label="听挑战"
            />
            {mission.apply.linkHelp && (
              <a className="btn btn-secondary" href="#/help">
                去求助站
              </a>
            )}
            {challengeActive ? (
              <p className="apply-status">已加入本周挑战</p>
            ) : (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() =>
                  dispatch({
                    type: 'challenge/add',
                    missionId: mission.id,
                    at: now().toISOString(),
                  })
                }
              >
                加入本周挑战
              </button>
            )}
          </div>
        )}

        {step.kind === 'reward' && (
          <div className="mission-reward">
            <div className={profile.band === 'junior' ? 'postcard' : 'skill-card'}>
              <span className="reward-emoji" aria-hidden="true">
                {mission.reward.emoji}
              </span>
              <p className="reward-kind">{profile.band === 'junior' ? '小镇明信片' : '技能卡'}</p>
              <h2 className="reward-title">{mission.reward.title}</h2>
              <p className="reward-text">{mission.reward.text}</p>
              {mission.reward.whenToUse && (
                <p className="reward-when">什么时候用：{mission.reward.whenToUse}</p>
              )}
            </div>
            <fieldset className="rating">
              <legend>这个方法对你有用吗？</legend>
              <div className="choice-row">
                {RATINGS.map((entry) => (
                  <button
                    key={entry.value}
                    type="button"
                    className="chip"
                    aria-pressed={rating === entry.value}
                    onClick={() =>
                      dispatch({ type: 'mission/rate', missionId: mission.id, rating: entry.value })
                    }
                  >
                    {entry.label}
                  </button>
                ))}
              </div>
            </fieldset>
            <button type="button" className="btn btn-primary btn-large" onClick={complete}>
              完成
            </button>
          </div>
        )}
      </section>

      <footer className="mission-nav">
        {index > 0 && (
          <button type="button" className="btn btn-secondary" onClick={() => go(index - 1)}>
            上一步
          </button>
        )}
        {step.kind !== 'reward' && (
          <button
            type="button"
            className="btn btn-primary"
            disabled={!canAdvance}
            onClick={() => go(index + 1)}
          >
            {step.kind === 'intro' ? '开始' : '下一步'}
          </button>
        )}
        {step.kind === 'practice' && !canAdvance && (
          <button type="button" className="btn btn-quiet" onClick={() => go(index + 1)}>
            先跳过
          </button>
        )}
      </footer>
    </article>
  );
}

function MissionNotice({ title, text }: { title: string; text: string }) {
  return (
    <section className="page page-narrow">
      <h1>{title}</h1>
      <p>{text}</p>
      <a className="btn btn-primary" href="#/home">
        回到小镇
      </a>
    </section>
  );
}

export function MissionPlayer({ missionId }: { missionId: string }) {
  const { profile } = useAppStore();
  const mission = getMission(missionId);
  if (!profile) return null;
  if (!mission) {
    return (
      <MissionNotice title="没有找到这一关" text="这一关可能已经改名了，回到小镇看看别的关卡吧。" />
    );
  }
  if (mission.band !== profile.band) {
    return (
      <MissionNotice
        title="这一关属于另一个模式"
        text="可以在「我的小屋 → 设置」里切换模式，再来玩这一关。"
      />
    );
  }
  return <Player key={mission.id} mission={mission} profile={profile} />;
}

import { useState, type FormEvent } from 'react';
import { navigate } from '../../app/router';
import { useAppStore } from '../../app/store';
import { AVATARS, Avatar } from '../../components/Avatar';
import { newId } from '../../lib/ids';
import { LIMITS, bandForAge, createProfile } from '../../lib/schema';
import { sanitizeNickname } from '../../lib/validate';

const AGES = [7, 8, 9, 10, 11, 12];
export const MODE_LABELS = { junior: '探索模式', senior: '进阶模式' } as const;

function modeHint(age: number): string {
  return bandForAge(age) === 'junior' ? '探索模式（7–9 岁）' : '进阶模式（10–12 岁）';
}

export function WelcomePage() {
  const { data, dispatch, now } = useAppStore();
  const [name, setName] = useState('');
  const [age, setAge] = useState<number | null>(null);
  const [avatar, setAvatar] = useState(AVATARS[0]);
  const [error, setError] = useState<string | null>(null);
  const full = data.profiles.length >= LIMITS.profiles;

  function submit(event: FormEvent) {
    event.preventDefault();
    if (full) return;
    const nickname = sanitizeNickname(name);
    if (!nickname) {
      setError('请写一个名字');
      return;
    }
    if (age === null) {
      setError('请选一选你的年龄');
      return;
    }
    dispatch({
      type: 'profile/create',
      profile: createProfile({ nickname, avatar, age }, now(), newId('p')),
    });
    navigate({ name: 'home' });
  }

  return (
    <div className="welcome">
      <header className="welcome-header">
        <h1 className="welcome-title">心语小镇</h1>
        <p className="welcome-lead">练习说出心情、和别人好好相处。给 7–12 岁的你。</p>
      </header>

      {data.profiles.length > 0 && (
        <section className="welcome-section" aria-labelledby="welcome-profiles">
          <h2 id="welcome-profiles">选择你的档案</h2>
          <ul className="profile-list">
            {data.profiles.map((profile) => (
              <li key={profile.id}>
                <button
                  type="button"
                  className="profile-pick"
                  onClick={() => {
                    dispatch({ type: 'profile/select', id: profile.id });
                    navigate({ name: 'home' });
                  }}
                >
                  <Avatar emoji={profile.avatar} />
                  <span className="profile-pick-name">{profile.nickname}</span>
                  <span className="profile-pick-mode">{MODE_LABELS[profile.band]}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="welcome-section" aria-labelledby="welcome-create">
        <h2 id="welcome-create">新建档案</h2>
        <form className="welcome-form" onSubmit={submit} noValidate>
          <label className="field">
            <span className="field-label">你的名字或昵称</span>
            <input
              value={name}
              maxLength={24}
              autoComplete="off"
              onChange={(event) => {
                setName(event.target.value);
                setError(null);
              }}
            />
          </label>

          <fieldset className="field">
            <legend className="field-label">你几岁了？</legend>
            <div className="choice-row">
              {AGES.map((value) => (
                <button
                  key={value}
                  type="button"
                  className="chip"
                  aria-pressed={age === value}
                  onClick={() => {
                    setAge(value);
                    setError(null);
                  }}
                >
                  {value} 岁
                </button>
              ))}
            </div>
            {age !== null && <p className="field-hint">你会进入{modeHint(age)}</p>}
          </fieldset>

          <fieldset className="field">
            <legend className="field-label">选一个头像</legend>
            <div className="choice-row">
              {AVATARS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  className="chip chip-avatar"
                  aria-pressed={avatar === emoji}
                  aria-label={`头像 ${emoji}`}
                  onClick={() => setAvatar(emoji)}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </fieldset>

          {error && (
            <p className="field-error" role="alert">
              {error}
            </p>
          )}
          {full && <p className="field-hint">最多 6 个档案</p>}
          <button type="submit" className="btn btn-primary btn-large" disabled={full}>
            进入小镇
          </button>
        </form>
      </section>

      <p className="welcome-footer">
        <a href="#/parent">家长区</a>
      </p>
    </div>
  );
}

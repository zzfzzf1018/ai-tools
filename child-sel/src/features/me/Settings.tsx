import { useState } from 'react';
import { useSpeech } from '../../app/speech';
import { useAppStore } from '../../app/store';
import { AVATARS } from '../../components/Avatar';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { FONT_SCALES, LIMITS, MAX_RATE, MIN_RATE, type Profile } from '../../lib/schema';
import { sanitizeNickname } from '../../lib/validate';

export function Settings({ profile }: { profile: Profile }) {
  const { dispatch } = useAppStore();
  const { ready, controller } = useSpeech();
  const [nickname, setNickname] = useState(profile.nickname);
  const [avatar, setAvatar] = useState(profile.avatar);
  const [message, setMessage] = useState('');
  const [switchMode, setSwitchMode] = useState(false);
  const nextBand = profile.band === 'junior' ? 'senior' : 'junior';
  const nextLabel = nextBand === 'junior' ? '探索' : '进阶';
  const settings = profile.settings;
  return (
    <div className="room-settings">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const name = sanitizeNickname(nickname);
          if (!name) {
            setMessage('先填一个昵称吧。');
            return;
          }
          const saved = dispatch({
            type: 'profile/update',
            profileId: profile.id,
            patch: { nickname: name, avatar },
          });
          setNickname(name);
          setMessage(saved ? '已保存昵称和头像。' : '昵称和头像暂时只在当前窗口，关闭后会丢失。');
        }}
      >
        <label className="field">
          <span className="field-label">昵称（最多 {LIMITS.nicknameChars} 个字）</span>
          <input
            value={nickname}
            onChange={(event) => {
              setNickname(event.target.value);
              setMessage('');
            }}
          />
        </label>
        <fieldset className="field">
          <legend className="field-label">头像</legend>
          <div className="choice-row">
            {AVATARS.map((entry) => (
              <button
                key={entry}
                type="button"
                className="chip chip-avatar"
                aria-pressed={avatar === entry}
                onClick={() => {
                  setAvatar(entry);
                  setMessage('');
                }}
              >
                {entry}
              </button>
            ))}
          </div>
        </fieldset>
        <button type="submit" className="btn btn-primary">
          保存昵称和头像
        </button>
        {message && <p role="status">{message}</p>}
      </form>
      <button type="button" className="btn btn-secondary" onClick={() => setSwitchMode(true)}>
        切换到{nextLabel}模式
      </button>
      <ConfirmDialog
        open={switchMode}
        title={`切换到${nextLabel}模式？`}
        message="两个模式的关卡不同，进度会分别保存。"
        confirmLabel="切换模式"
        onCancel={() => setSwitchMode(false)}
        onConfirm={() => {
          dispatch({ type: 'profile/update', profileId: profile.id, patch: { band: nextBand } });
          setSwitchMode(false);
        }}
      />
      <fieldset className="field">
        <legend className="field-label">字体大小</legend>
        <div className="choice-row">
          {FONT_SCALES.map((fontScale) => (
            <button
              key={fontScale}
              type="button"
              className="chip"
              aria-pressed={settings.fontScale === fontScale}
              onClick={() =>
                dispatch({ type: 'settings/update', profileId: profile.id, patch: { fontScale } })
              }
            >
              {Math.round(fontScale * 100)}%
            </button>
          ))}
        </div>
      </fieldset>
      <label className="adult-check">
        <input
          type="checkbox"
          checked={settings.reducedMotion}
          onChange={(event) =>
            dispatch({
              type: 'settings/update',
              profileId: profile.id,
              patch: { reducedMotion: event.target.checked },
            })
          }
        />
        减少动画
      </label>
      <label className="adult-check">
        <input
          type="checkbox"
          checked={settings.autoRead}
          onChange={(event) =>
            dispatch({
              type: 'settings/update',
              profileId: profile.id,
              patch: { autoRead: event.target.checked },
            })
          }
        />
        自动朗读
      </label>
      <label className="room-rate">
        朗读速度：{settings.rate.toFixed(1)}
        <input
          type="range"
          min={MIN_RATE}
          max={MAX_RATE}
          step={0.1}
          value={settings.rate}
          onChange={(event) =>
            dispatch({
              type: 'settings/update',
              profileId: profile.id,
              patch: { rate: Number(event.target.value) },
            })
          }
        />
      </label>
      <p className="field-hint">
        {ready
          ? '已找到中文语音'
          : controller.supported
            ? '没有找到中文语音：Windows 可在「设置 → 时间和语言 → 语音」添加中文语音'
            : '这个浏览器不支持朗读。其他练习仍然可以使用。'}
      </p>
      {profile.band === 'senior' && (
        <fieldset className="field">
          <legend className="field-label">主题</legend>
          <div className="choice-row">
            {(['light', 'dark'] as const).map((theme) => (
              <button
                key={theme}
                type="button"
                className="chip"
                aria-pressed={theme === settings.theme}
                onClick={() =>
                  dispatch({ type: 'settings/update', profileId: profile.id, patch: { theme } })
                }
              >
                {theme === 'light' ? '浅色' : '深色'}
              </button>
            ))}
          </div>
        </fieldset>
      )}
      <a href="#/welcome">切换或新建档案</a>
      <a href="#/what-parents-see">家长能看到什么</a>
    </div>
  );
}

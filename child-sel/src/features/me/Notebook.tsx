import { useEffect, useRef, useState } from 'react';
import { useAppStore } from '../../app/store';
import { useRecoveryDelay } from '../../app/useRecoveryDelay';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { newId } from '../../lib/ids';
import { LIMITS, type Profile } from '../../lib/schema';
import { hashSecret, isValidPin, lockRemainingSeconds, verifySecret } from '../../lib/secret';

export function Notebook({ profile }: { profile: Profile }) {
  const { dispatch, now, damagedNotebookProfileIds } = useAppStore();
  const recoveryDelay = useRecoveryDelay();
  const lock = profile.notebookLock;
  const [unlocked, setUnlocked] = useState(false);
  const [readOnly, setReadOnly] = useState(false);
  const [setting, setSetting] = useState(false);
  const [code, setCode] = useState('');
  const [repeat, setRepeat] = useState('');
  const [draft, setDraft] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);
  const active = useRef(false);
  const [reset, setReset] = useState(0);
  const [clock, setClock] = useState(() => now().getTime());
  const locked = Boolean(lock) && !unlocked;
  const remaining = lock ? lockRemainingSeconds(lock, clock) : 0;
  const lockedUntil = lock?.lockedUntil;
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
    };
  }, []);
  useEffect(() => {
    if (!lockedUntil || !locked) return;
    const timer = window.setInterval(() => {
      const current = now().getTime();
      setClock(current);
      if (current >= lockedUntil) window.clearInterval(timer);
    }, 250);
    return () => window.clearInterval(timer);
  }, [lockedUntil, locked, now]);

  async function submitCode() {
    if (inFlight.current) return;
    if (!isValidPin(code) || (setting && code !== repeat)) {
      setMessage(setting ? '请两次输入相同的 4 位数字。' : '请输入 4 位数字。');
      return;
    }
    if (!setting && (!lock || lockRemainingSeconds(lock, now().getTime()))) return;
    if (!setting && !recoveryDelay.allow()) return;
    if (!globalThis.crypto?.subtle) {
      setMessage('这个页面不能使用密码功能。请使用 HTTPS 或 Windows 版。');
      return;
    }
    inFlight.current = true;
    setBusy(true);
    setMessage('');
    try {
      if (setting) {
        const secret = await hashSecret(code);
        if (!active.current) return;
        if (!dispatch({ type: 'notebook/lock', lock: { ...secret, failedAttempts: 0 } })) {
          setMessage('无法保存密码。请检查设备存储空间和权限后重试。');
          return;
        }
        setSetting(false);
        setUnlocked(true);
        setMessage('小本子密码已设置。');
      } else if (lock) {
        const valid = await verifySecret(code, lock.hash, lock.salt);
        if (!active.current) return;
        if (valid) {
          if (
            !dispatch({
              type: 'notebook/lock',
              lock: { hash: lock.hash, salt: lock.salt, failedAttempts: 0 },
            })
          ) {
            setUnlocked(true);
            setReadOnly(true);
            setMessage('密码正确，但设备无法保存密码状态。可查看并复制笔记；修改暂时不可用。');
            return;
          }
          setUnlocked(true);
        } else {
          const current = now().getTime();
          setClock(current);
          if (!dispatch({ type: 'notebook/failure', now: current })) recoveryDelay.defer();
          setMessage('密码不对，再试一次。');
        }
      }
    } catch (error) {
      console.error('Notebook lock could not be saved.', error);
      if (active.current) setMessage('密码操作失败，请稍后重试。');
    } finally {
      if (active.current) {
        setCode('');
        setRepeat('');
        setBusy(false);
      }
      inFlight.current = false;
    }
  }

  if (damagedNotebookProfileIds.includes(profile.id)) {
    return <p role="status">小本子暂时无法打开。原始资料仍在，请联系维护者恢复。</p>;
  }

  return (
    <div className="notebook">
      <p className="support-card">
        这里写的内容不会出现在家长区，也不会被导出。能打开你档案的人还是能看到——想更私密，可以给小本子设一个
        4 位密码。如果有人伤害你，或者你感到不安全，请马上告诉信任的大人。
      </p>
      {(locked || setting) && (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void submitCode();
          }}
        >
          <label className="field">
            <span className="field-label">小本子密码</span>
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              autoComplete={setting ? 'new-password' : 'current-password'}
              value={code}
              onChange={(event) => setCode(event.target.value)}
            />
          </label>
          {setting && (
            <label className="field">
              <span className="field-label">再输入一次密码</span>
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                autoComplete="new-password"
                value={repeat}
                onChange={(event) => setRepeat(event.target.value)}
              />
            </label>
          )}
          <div className="choice-row">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={busy || remaining > 0 || recoveryDelay.remaining > 0}
            >
              {setting ? '保存密码' : '打开小本子'}
            </button>
            {setting ? (
              <button
                type="button"
                className="btn btn-secondary"
                disabled={busy}
                onClick={() => {
                  setSetting(false);
                  setCode('');
                  setRepeat('');
                  setMessage('');
                }}
              >
                取消
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-quiet"
                disabled={busy}
                onClick={() => setReset(1)}
              >
                忘记密码
              </button>
            )}
          </div>
        </form>
      )}
      {locked && remaining > 0 && <p role="status">请 {remaining} 秒后再试</p>}
      {locked && recoveryDelay.remaining > 0 && (
        <p role="status">设备无法保存尝试次数，为保护资料请 {recoveryDelay.remaining} 秒后再试。</p>
      )}
      {!locked && !setting && (
        <>
          {!lock && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setMessage('');
                setSetting(true);
              }}
            >
              给小本子设密码
            </button>
          )}
          {!readOnly && (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                if (!draft.trim()) {
                  setMessage('写点什么再保存吧');
                  return;
                }
                if (profile.notes.length >= LIMITS.notes) {
                  setMessage('小本子已经写满。请先删除不需要的笔记，再保存新笔记。');
                  return;
                }
                const saved = dispatch({
                  type: 'note/add',
                  note: { id: newId('n'), at: now().toISOString(), text: draft },
                });
                setDraft('');
                setMessage(
                  saved
                    ? '已存进小本子。'
                    : '笔记暂时只在当前窗口，关闭后会丢失。请检查设备存储空间和权限。',
                );
              }}
            >
              <label className="field">
                <span className="field-label">写一句心里话</span>
                <textarea
                  value={draft}
                  onChange={(event) =>
                    setDraft(Array.from(event.target.value).slice(0, LIMITS.noteChars).join(''))
                  }
                />
              </label>
              <button type="submit" className="btn btn-primary">
                保存笔记
              </button>
            </form>
          )}
          <ul className="room-list">
            {profile.notes
              .slice()
              .sort((a, b) => Date.parse(b.at) - Date.parse(a.at))
              .map((note) => (
                <li className="skill-card notebook-entry" key={note.id}>
                  <p>{note.text}</p>
                  {!readOnly && (
                    <button
                      type="button"
                      className="btn btn-quiet"
                      onClick={() => {
                        if (!dispatch({ type: 'note/delete', id: note.id })) {
                          setMessage('无法删除笔记，请检查设备存储空间和权限。');
                        }
                      }}
                    >
                      删除这条笔记
                    </button>
                  )}
                </li>
              ))}
          </ul>
        </>
      )}
      {message && (!locked || remaining === 0) && <p role="status">{message}</p>}
      <ConfirmDialog
        open={reset > 0}
        title={reset === 1 ? '忘记小本子密码' : '确定清空小本子？'}
        message={
          reset === 1
            ? '忘记密码后，只有清空小本子才能重新使用。'
            : '笔记和密码都会删除，删掉后找不回来。'
        }
        confirmLabel={reset === 1 ? '继续' : '清空小本子'}
        onCancel={() => setReset(0)}
        onConfirm={() => {
          if (reset === 1) setReset(2);
          else {
            const cleared = dispatch({ type: 'notebook/clear' });
            if (cleared) setCode('');
            setMessage(cleared ? '小本子已清空。' : '无法清空小本子，请检查设备存储空间和权限。');
            setReset(0);
          }
        }}
      />
    </div>
  );
}

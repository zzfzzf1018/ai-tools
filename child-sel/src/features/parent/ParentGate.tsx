import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useAppStore } from '../../app/store';
import { useRecoveryDelay } from '../../app/useRecoveryDelay';
import { BackupPanel } from './BackupPanel';
import {
  hashSecret,
  isValidPin,
  lockRemainingSeconds,
  PIN_RESET_PHRASE,
  PIN_RESET_WAIT_MS,
  verifySecret,
} from '../../lib/secret';

type Stage = 'default' | 'phrase' | 'waiting' | 'new' | 'old';

export function ParentGate({
  children,
  change = false,
  onChanged,
}: {
  children?: ReactNode;
  change?: boolean;
  onChanged?(): void;
}) {
  const {
    data: { parent },
    now,
    dispatch,
    damagedParentPin,
  } = useAppStore();
  const recoveryDelay = useRecoveryDelay();
  const hasPin = Boolean(parent.pinHash && parent.pinSalt);
  const [unlocked, setUnlocked] = useState(false);
  const [stage, setStage] = useState<Stage>(change ? 'old' : 'default');
  const [start, setStart] = useState(0);
  const [clock, setClock] = useState(() => now().getTime());
  const [pin, setPin] = useState('');
  const [repeat, setRepeat] = useState('');
  const [phrase, setPhrase] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [offerRecovery, setOfferRecovery] = useState(false);
  const pending = useRef(false);
  const active = useRef(false);
  const waitUntil = stage === 'waiting' ? start + PIN_RESET_WAIT_MS : parent.lockedUntil;
  const waiting =
    stage === 'waiting' ? Math.max(0, Math.ceil((start + PIN_RESET_WAIT_MS - clock) / 1000)) : 0;
  const remaining = lockRemainingSeconds(parent, clock);
  const setting = !hasPin || stage === 'new';
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
    };
  }, []);
  useEffect(() => {
    if (!waitUntil) return;
    const timer = window.setInterval(() => {
      const current = now().getTime();
      setClock(current);
      if (current >= waitUntil) window.clearInterval(timer);
    }, 250);
    return () => window.clearInterval(timer);
  }, [waitUntil, now]);

  async function submit() {
    if (pending.current) return;
    if (!isValidPin(pin) || (setting && pin !== repeat)) {
      setMessage(setting ? '请两次输入相同的 4 位数字。' : '请输入 4 位数字。');
      return;
    }
    if (!setting && lockRemainingSeconds(parent, now().getTime())) return;
    if (!setting && !recoveryDelay.allow()) return;
    if (!globalThis.crypto?.subtle) {
      setMessage('这个页面不能使用密码功能。请使用 HTTPS 或 Windows 版。');
      if (!hasPin && !change) setOfferRecovery(true);
      return;
    }
    pending.current = true;
    setBusy(true);
    setMessage('');
    try {
      if (setting) {
        const secret = await hashSecret(pin);
        if (!active.current) return;
        if (!dispatch({ type: 'parent/pin', ...secret })) {
          setMessage('无法保存密码。请检查设备存储空间和权限后重试。');
          if (!hasPin && !change) setOfferRecovery(true);
          return;
        }
        if (change) onChanged?.();
        else setUnlocked(true);
      } else {
        const valid =
          parent.pinHash &&
          parent.pinSalt &&
          (await verifySecret(pin, parent.pinHash, parent.pinSalt));
        if (!active.current) return;
        if (valid) {
          dispatch({ type: 'parent/success' });
          if (change) setStage('new');
          else setUnlocked(true);
        } else {
          const time = now().getTime();
          setClock(time);
          if (!dispatch({ type: 'parent/failure', now: time })) recoveryDelay.defer();
          setMessage('密码不对，再试一次。');
        }
      }
    } catch (error) {
      console.error('Parent PIN operation failed.', error);
      if (active.current) {
        setMessage('密码操作失败，请重新尝试。');
        if (!hasPin && !change) setOfferRecovery(true);
      }
    } finally {
      if (active.current) {
        setPin('');
        setRepeat('');
        setBusy(false);
      }
      pending.current = false;
    }
  }

  if (damagedParentPin) {
    return (
      <section className="page page-narrow">
        <h1>家长区</h1>
        <p role="status">家长密码资料损坏，原始资料仍在。请联系维护者恢复。</p>
      </section>
    );
  }
  if (unlocked && hasPin && !change) return children;
  return (
    <section className={change ? undefined : 'page page-narrow'}>
      {!change && <h1>家长区</h1>}
      {stage === 'waiting' ? (
        <div>
          <p role="status">
            {waiting > 0 ? `请等待 ${waiting} 秒后重设密码。` : '现在可以重设密码。'}
          </p>
          <button
            type="button"
            className="btn btn-primary"
            disabled={waiting > 0}
            onClick={() => {
              if (now().getTime() >= start + PIN_RESET_WAIT_MS) setStage('new');
            }}
          >
            设置新密码
          </button>
        </div>
      ) : stage === 'phrase' ? (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (phrase !== PIN_RESET_PHRASE) {
              setMessage('请完整输入上面这句话。');
              return;
            }
            const time = now().getTime();
            setStart(time);
            setClock(time);
            setStage('waiting');
            setMessage('');
            setPhrase('');
          }}
        >
          <label className="field">
            <span>请输入「{PIN_RESET_PHRASE}」</span>
            <input value={phrase} onChange={(event) => setPhrase(event.target.value)} />
          </label>
          <button type="submit" className="btn btn-primary">
            开始等待
          </button>
        </form>
      ) : (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void submit();
          }}
        >
          <label className="field">
            <span>{setting ? '请家长设置 4 位密码' : change ? '原密码' : '请输入家长密码'}</span>
            <input
              type="password"
              inputMode="numeric"
              autoComplete={setting ? 'new-password' : 'current-password'}
              maxLength={4}
              value={pin}
              onChange={(event) => setPin(event.target.value)}
            />
          </label>
          {setting && (
            <label className="field">
              <span>再输入一次密码</span>
              <input
                type="password"
                inputMode="numeric"
                autoComplete="new-password"
                maxLength={4}
                value={repeat}
                onChange={(event) => setRepeat(event.target.value)}
              />
            </label>
          )}
          <div className="choice-row">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={busy || (!setting && (remaining > 0 || recoveryDelay.remaining > 0))}
            >
              {setting ? '保存密码' : change ? '验证原密码' : '进入家长区'}
            </button>
            {!change && hasPin && stage === 'default' && (
              <button
                type="button"
                className="btn btn-quiet"
                disabled={busy}
                onClick={() => {
                  setStage('phrase');
                  setMessage('');
                  setPin('');
                }}
              >
                忘记密码
              </button>
            )}
          </div>
          {!setting && remaining > 0 && <p role="status">请 {remaining} 秒后再试</p>}
          {!setting && recoveryDelay.remaining > 0 && (
            <p role="status">
              设备无法保存尝试次数，为保护资料请 {recoveryDelay.remaining} 秒后再试。
            </p>
          )}
        </form>
      )}
      {message && (remaining === 0 || stage !== 'default') && <p role="alert">{message}</p>}
      {offerRecovery && !hasPin && !change && <BackupPanel exportOnly />}
      {!change && (
        <a className="back-link" href="#/home">
          回到小镇
        </a>
      )}
    </section>
  );
}

import { useEffect, useState, type ReactNode } from 'react';
import { Avatar } from '../components/Avatar';
import { Dialog } from '../components/Dialog';
import { Notice } from '../components/Notice';
import { MODE_LABELS } from '../features/welcome/WelcomePage';
import type { Profile } from '../lib/schema';
import { CalmSheet } from './CalmSheet';
import { useRoute, type Route } from './router';
import { useSpeech } from './speech';
import { useAppStore, type StoreNotice } from './store';
import { useBreakReminder } from './useBreakReminder';

export const NOTICE_TEXT: Record<StoreNotice, string> = {
  'corrupt-recovered': '之前的记录读不出来，已经另存一份，现在从头开始。',
  'partial-recovered': '有些记录读不出来，原始资料已另存一份。其他记录可以继续使用。',
  'damaged-notebook-lock':
    '有小本子的密码资料损坏，其笔记暂不显示。原始资料仍在，本次无法保存；请联系维护者恢复。',
  'damaged-parent-pin': '家长密码资料损坏。原始资料仍在，本次无法保存；请联系维护者恢复。',
  'damaged-retry-state': '密码重试记录损坏，原始资料仍在，本次无法保存。验证密码需要等待一分钟。',
  'corrupt-backup-failed': '之前的记录读不出来，也无法另存。原记录仍在，本次的新记录无法保存。',
  'storage-unavailable': '这台设备暂时不能保存记录，关掉后记录会消失。',
  'future-version': '这份记录来自更新的版本，本次不会保存修改。',
  'save-failed': '保存失败：存储空间可能满了。',
  'recovery-copies-block-deletion':
    '旧恢复副本可能包含私密资料。请先到家长区清理恢复副本，再导入或删除。',
  'recovery-check-failed': '无法检查旧恢复副本，未执行导入或删除。请检查设备存储权限。',
};

export function dismissFor(notice: StoreNotice, dismiss: () => void) {
  return notice === 'corrupt-backup-failed' ||
    notice === 'storage-unavailable' ||
    notice === 'future-version' ||
    notice === 'damaged-notebook-lock' ||
    notice === 'damaged-parent-pin' ||
    notice === 'damaged-retry-state' ||
    notice === 'recovery-copies-block-deletion' ||
    notice === 'recovery-check-failed'
    ? undefined
    : dismiss;
}

export function themeFor(profile: Profile | null): 'junior' | 'senior-light' | 'senior-dark' {
  if (!profile || profile.band === 'junior') return 'junior';
  return profile.settings.theme === 'dark' ? 'senior-dark' : 'senior-light';
}

export function useThemeSync(profile: Profile | null) {
  const theme = themeFor(profile);
  const fontScale = profile?.settings.fontScale ?? 1;
  const reducedMotion = profile?.settings.reducedMotion ?? false;
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.dataset.reducedMotion = String(reducedMotion);
    root.style.setProperty('--font-scale', String(fontScale));
  }, [theme, fontScale, reducedMotion]);
}

function useNavigationCount(): number {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const bump = () => setCount((value) => value + 1);
    window.addEventListener('hashchange', bump);
    return () => window.removeEventListener('hashchange', bump);
  }, []);
  return count;
}

export function isChildRoute(route: Route): boolean {
  return route.name !== 'parent' && route.name !== 'what-parents-see';
}

function BreakReminder({
  minutes,
  suppressed,
}: {
  minutes: Profile['settings']['breakReminderMin'];
  suppressed: boolean;
}) {
  const { show, dismiss } = useBreakReminder(minutes);
  return (
    <Dialog open={show && !suppressed} title="休息一下吧" onClose={dismiss}>
      <p>站起来伸个懒腰，看看远处。</p>
      <button type="button" className="btn btn-primary" onClick={dismiss}>
        好的
      </button>
    </Dialog>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  const { profile, notice, dismissNotice } = useAppStore();
  const route = useRoute();
  const { stop } = useSpeech();
  const navigation = useNavigationCount();
  // The sheet belongs to the page it was opened on; any navigation closes it.
  const [calmAt, setCalmAt] = useState<number | null>(null);
  const showCalm = Boolean(profile) && isChildRoute(route);

  useEffect(() => {
    stop();
    document.documentElement.scrollTop = 0;
  }, [route, stop]);

  return (
    <div className="app-frame">
      <header className="app-header">
        <nav className="app-nav" aria-label="主菜单">
          <a className="brand" href="#/home">
            心语小镇
          </a>
          {profile && (
            <a className="profile-chip" href="#/me" aria-label={`我的小屋：${profile.nickname}`}>
              <Avatar emoji={profile.avatar} size="small" />
              <span className="profile-chip-name">{profile.nickname}</span>
              <span className="mode-chip">{MODE_LABELS[profile.band]}</span>
            </a>
          )}
          <span className="nav-spacer" />
          {profile && (
            <a className="nav-link" href="#/me/settings">
              设置
            </a>
          )}
          <a className="nav-link" href="#/parent">
            家长
          </a>
        </nav>
      </header>
      {notice && (
        <Notice message={NOTICE_TEXT[notice]} onDismiss={dismissFor(notice, dismissNotice)} />
      )}
      <main id="main" className="app-main">
        {children}
      </main>
      {showCalm && (
        <button
          type="button"
          className="calm-fab"
          aria-haspopup="dialog"
          onClick={() => setCalmAt(navigation)}
        >
          <span aria-hidden="true">😮‍💨</span> 需要冷静一下
        </button>
      )}
      {showCalm && calmAt === navigation && <CalmSheet open onClose={() => setCalmAt(null)} />}
      {showCalm && profile && (
        <BreakReminder
          key={`${profile.id}-${profile.settings.breakReminderMin}`}
          minutes={profile.settings.breakReminderMin}
          suppressed={calmAt === navigation}
        />
      )}
    </div>
  );
}

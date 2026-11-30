import { useEffect, type ReactNode } from 'react';
import { Avatar } from '../components/Avatar';
import { Notice } from '../components/Notice';
import { MODE_LABELS } from '../features/welcome/WelcomePage';
import type { Profile } from '../lib/schema';
import { useRoute } from './router';
import { useSpeech } from './speech';
import { useAppStore, type StoreNotice } from './store';

export const NOTICE_TEXT: Record<StoreNotice, string> = {
  'corrupt-recovered': '之前的记录读不出来，已经另存一份，现在从头开始。',
  'storage-unavailable': '这台设备暂时不能保存记录，关掉后记录会消失。',
  'future-version': '这份记录来自更新的版本，本次不会保存修改。',
  'save-failed': '保存失败：存储空间可能满了。',
};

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

export function Layout({ children }: { children: ReactNode }) {
  const { profile, notice, dismissNotice } = useAppStore();
  const route = useRoute();
  const { stop } = useSpeech();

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
      {notice && <Notice message={NOTICE_TEXT[notice]} onDismiss={dismissNotice} />}
      <main id="main" className="app-main">
        {children}
      </main>
    </div>
  );
}

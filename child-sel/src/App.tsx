import type { ReactNode } from 'react';
import { BrowserSeat } from './app/BrowserSeat';
import { Layout, useThemeSync, NOTICE_TEXT, dismissFor } from './app/Layout';
import { useRoute, type Route } from './app/router';
import { SpeechProvider } from './app/speech';
import { AppStoreProvider, useAppStore } from './app/store';
import { Notice } from './components/Notice';
import { AreaPage } from './features/area/AreaPage';
import { CheckinPage } from './features/checkin/CheckinPage';
import { HelpPage } from './features/help/HelpPage';
import { HomePage } from './features/home/HomePage';
import { MissionPlayer } from './features/mission/MissionPlayer';
import { MePage, WhatParentsSee } from './features/me/MePage';
import { ParentGate } from './features/parent/ParentGate';
import { ParentPage } from './features/parent/ParentPage';
import { ToolsPage } from './features/tools/ToolsPage';
import { WelcomePage } from './features/welcome/WelcomePage';

function SpeechBridge({ children }: { children: ReactNode }) {
  const { profile } = useAppStore();
  return <SpeechProvider rate={profile?.settings.rate ?? 1}>{children}</SpeechProvider>;
}

function NotFound() {
  return (
    <section className="page page-narrow">
      <h1>没有找到这个地方</h1>
      <p>这条路走不通，回到小镇再看看吧。</p>
      <a className="btn btn-primary" href="#/home">
        回到小镇
      </a>
    </section>
  );
}

function RoutedPage({ route }: { route: Route }) {
  switch (route.name) {
    case 'welcome':
      return <WelcomePage />;
    case 'home':
      return <HomePage />;
    case 'area':
      return <AreaPage areaId={route.areaId} />;
    case 'mission':
      return <MissionPlayer missionId={route.missionId} />;
    case 'checkin':
      return <CheckinPage />;
    case 'tools':
      return <ToolsPage toolId={route.toolId} />;
    case 'help':
      return <HelpPage />;
    case 'me':
      return <MePage tab={route.tab} />;
    case 'parent':
      return (
        <ParentGate>
          <ParentPage />
        </ParentGate>
      );
    case 'what-parents-see':
      return <WhatParentsSee />;
    case 'not-found':
      return <NotFound />;
  }
}

function Shell() {
  const { profile, notice, dismissNotice } = useAppStore();
  const route = useRoute();
  useThemeSync(profile);
  const open = route.name === 'parent' || route.name === 'what-parents-see';
  if (!profile && !open) {
    return (
      <div className="app-frame">
        {notice && (
          <Notice message={NOTICE_TEXT[notice]} onDismiss={dismissFor(notice, dismissNotice)} />
        )}
        <main id="main" className="app-main">
          <WelcomePage />
        </main>
      </div>
    );
  }
  return (
    <Layout>
      <RoutedPage route={route} />
    </Layout>
  );
}

export default function App({ storage, now }: { storage?: Storage | null; now?: () => Date }) {
  const app = (
    <AppStoreProvider storage={storage} now={now}>
      <SpeechBridge>
        <Shell />
      </SpeechBridge>
    </AppStoreProvider>
  );
  return storage === undefined ? <BrowserSeat>{app}</BrowserSeat> : app;
}

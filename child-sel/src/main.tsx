import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { shouldRegisterServiceWorker } from './lib/sw';
import './styles/themes.css';
import './styles/base.css';
import './styles/components.css';
import './styles/welcome.css';
import './styles/home.css';
import './styles/activities.css';
import './styles/mission.css';
import './styles/daily.css';
import './styles/room.css';
import './styles/print.css';

const root = document.getElementById('root');
if (!root) throw new Error('Missing #root element');

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

if (shouldRegisterServiceWorker(location.protocol, __PWA__) && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch((error: unknown) => {
    console.error('离线缓存未能启用。', error);
  });
}

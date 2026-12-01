import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles/themes.css';
import './styles/base.css';
import './styles/components.css';
import './styles/welcome.css';
import './styles/home.css';
import './styles/activities.css';
import './styles/mission.css';
import './styles/daily.css';
import './styles/room.css';

const root = document.getElementById('root');
if (!root) throw new Error('Missing #root element');

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

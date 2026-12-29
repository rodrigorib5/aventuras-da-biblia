import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import { startServiceWorker } from './offline/serviceWorker';
import { listenForInstall } from './stores/installStore';
import { initProfiles } from './stores/profileStore';
import { initSound } from './stores/soundStore';
import './styles/global.css';

listenForInstall();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Depois do render e sem esperar: "Jogar" não depende dos perfis.
void initProfiles();
void initSound();
void startServiceWorker();

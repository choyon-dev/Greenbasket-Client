import '@fontsource-variable/big-shoulders';
import '@fontsource-variable/figtree';
import '@fontsource-variable/instrument-sans';
import '@fontsource-variable/newsreader/opsz.css';
import './styles/index.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/app';

const container = document.getElementById('root');
if (!container) throw new Error('The #root element is missing from index.html.');

// Only the build: in development, a worker would keep serving pages after the code changed.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('/sw.js');
  });
}

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

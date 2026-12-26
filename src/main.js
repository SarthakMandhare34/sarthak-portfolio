/**
 * Application entry point.
 * Loads self-hosted fonts, imports stylesheets in exact cascade order,
 * renders the portfolio markup, and initializes interactive features
 * and the 5-brush self-painting director.
 */

import '@fontsource/bebas-neue/400.css';
import '@fontsource/instrument-sans/400.css';
import '@fontsource/instrument-sans/500.css';
import '@fontsource/instrument-sans/600.css';
import '@fontsource/instrument-sans/700.css';

import './styles/tokens.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/sections.css';
import './styles/paint.css';
import './styles/overlays.css';
import './styles/responsive.css';

import { renderApp } from './components/app.js';
import { initResumeModal } from './features/resumeModal.js';
import { initClipboard } from './features/clipboard.js';
import { initPaintDirector } from './paint/director.js';

function boot() {
  const root = document.getElementById('app');
  if (!root) return;

  root.innerHTML = renderApp();

  initResumeModal();
  initClipboard();
  initPaintDirector();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}

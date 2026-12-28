/**
 * Application entry point.
 * Imports stylesheets in exact cascade order, initializes the dual-theme system,
 * renders the portfolio, and starts interactive & compiler modules.
 */

import './styles/tokens.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/sections.css';
import './styles/ide.css';
import './styles/overlays.css';
import './styles/responsive.css';

import { renderApp } from './components/app.js';
import { initResumeModal } from './features/resumeModal.js';
import { initClipboard } from './features/clipboard.js';
import { initBootSequence } from './compiler/bootSequence.js';
import { initScrollCompiler } from './compiler/scrollCompiler.js';
import { initLiveEditor, initTheme } from './compiler/liveEditor.js';
import { initStatusBar } from './compiler/statusBar.js';

function boot() {
  const root = document.getElementById('app');
  if (!root) return;

  initTheme();
  root.innerHTML = renderApp();

  initResumeModal();
  initClipboard();
  initLiveEditor();
  initStatusBar();
  initBootSequence();
  initScrollCompiler();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}

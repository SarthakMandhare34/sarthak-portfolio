/**
 * @file entry.js
 * @description Application entry point for the real-time Code-to-Design compiler portfolio.
 * Coordinates initial DOM mount behind the inline network loader, awaits real browser
 * readiness signals via networkLoader.js, compiles Overview, and initializes scroll compilation.
 */

import './appearance/tokens.css';
import './appearance/base.css';
import './appearance/layout.css';
import './appearance/sections.css';
import './appearance/ide.css';
import './appearance/overlays.css';
import './appearance/responsive.css';

import { renderApp } from './interface/app.js';
import { initResumeModal } from './interface/resumeModal.js';
import { initClipboard } from './interface/clipboard.js';
import { initLiveEditor, initTheme } from './compiler/liveEditor.js';
import { initStatusBar } from './compiler/statusBar.js';
import { initNetworkLoader } from './compiler/networkLoader.js';
import { initScrollCompiler } from './compiler/scrollCompiler.js';
import {
  compileSection,
  initSectionCompiler,
  runInitialCompilePass,
} from './compiler/sectionCompiler.js';

function mount() {
  const root = document.getElementById('app');
  if (!root) return;

  const renderStart = performance.now();
  initTheme();

  root.innerHTML = renderApp();
  root.inert = true;
  document.body.classList.add('has-boot-open');

  initResumeModal();
  initClipboard();
  initLiveEditor();
  initStatusBar();
  initSectionCompiler();

  initNetworkLoader({
    onReady: async () => {
      root.inert = false;
      document.body.classList.remove('has-boot-open');

      const overviewPromise = compileSection(document.getElementById('overview'));
      initScrollCompiler();
      await overviewPromise;
      runInitialCompilePass(root, renderStart);
    },
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mount, { once: true });
} else {
  mount();
}

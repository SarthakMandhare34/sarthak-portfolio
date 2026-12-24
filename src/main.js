/**
 * Editorial Portfolio — Application Entry Point
 * Imports stylesheets in exact cascade order, mounts semantic layout,
 * and initializes zero-dependency vanilla JS feature modules.
 */

import './styles/tokens.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/sections.css';
import './styles/overlays.css';
import './styles/responsive.css';

import { renderHeader, renderMobileNav } from './components/header.js';
import { renderHero } from './components/hero.js';
import { renderAbout } from './components/about.js';
import { renderWork, renderCaseModal } from './components/work.js';
import { renderStack } from './components/stack.js';
import { renderCredentials } from './components/credentials.js';
import { renderContact } from './components/contact.js';
import { renderFooter, renderPdfModal, renderToast } from './components/footer.js';

import { initTheme } from './features/theme.js';
import { initNavigation } from './features/navigation.js';
import { initWorkFilter } from './features/workFilter.js';
import { initModals } from './features/modals.js';
import { initClipboard } from './features/clipboard.js';
import { initToast } from './features/toast.js';
import { initMotion } from './features/motion.js';

function mountApp() {
  const root = document.getElementById('app');
  if (!root) return;

  root.innerHTML = `
    <div class="page-shell" data-page-shell>
      ${renderHeader()}
      <main id="main-content" tabindex="-1">
        ${renderHero()}
        ${renderAbout()}
        ${renderWork()}
        ${renderStack()}
        ${renderCredentials()}
        ${renderContact()}
      </main>
      ${renderFooter()}
    </div>
    ${renderMobileNav()}
    ${renderCaseModal()}
    ${renderPdfModal()}
    ${renderToast()}
  `;
}

function initApp() {
  mountApp();
  initTheme();
  initToast();
  initNavigation();
  initWorkFilter();
  initModals();
  initClipboard();
  initMotion();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp, { once: true });
} else {
  initApp();
}

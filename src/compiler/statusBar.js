/**
 * @file statusBar.js
 * @description Persistent 32px VS Code bottom status bar, Split IDE live read-only
 * scroll-synced code panel, editable theme.config.css tab, full Code View,
 * mobile Split IDE drawer toggle, and Ctrl+K / Cmd+K Command Palette.
 */

import { CONTACT, RESUME } from '../data/portfolio.js';
import { copyTextToClipboard, showInlineToast } from '../features/clipboard.js';
import { replayBootSequence } from './bootSequence.js';
import {
  SECTION_CODE_META,
  bindThemeConfigPanel,
  getSectionCode,
  getTheme,
  highlightCode,
  renderThemeConfigPanel,
  toggleTheme,
} from './liveEditor.js';
import { getActiveSection } from './scrollCompiler.js';

const TAB_ORDER = ['hero', 'projects', 'credentials', 'contact', 'theme'];

let currentMode = 'design';
let activeTabId = 'hero';
let codeViewTabId = 'hero';
let userPinnedThemeTab = false;
let cleanupSplitTheme = null;
let cleanupCodeTheme = null;
let paletteIndex = 0;
let filteredCommands = [];

function buildLineNumbers(text) {
  const count = Math.max(1, String(text).split('\n').length);
  return Array.from({ length: count }, (_, i) => String(i + 1)).join('\n');
}

function getLockBadgeHtml(isReadOnly) {
  if (!isReadOnly) {
    return `<span class="lock-badge lock-badge--editable" title="Editable theme configuration">Editable</span>`;
  }
  return `
    <span class="lock-badge lock-badge--readonly" title="This file is strictly read-only">
      <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
        <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
      </svg>
      Read-Only
    </span>
  `.trim();
}

function renderTabsHtml(selectedId, attrName) {
  return TAB_ORDER.map((id) => {
    const meta = SECTION_CODE_META[id];
    const isActive = id === selectedId;
    return `
      <button type="button" class="ide-tab ${isActive ? 'is-active' : ''}" role="tab" aria-selected="${isActive}" ${attrName}="${id}">
        <span class="ide-tab__dot ${meta.readOnly ? '' : 'is-editable'}" aria-hidden="true"></span>
        <span>${meta.fileName}</span>
      </button>
    `.trim();
  }).join('');
}

function renderReadOnlyEditorBody(sectionId) {
  const file = getSectionCode(sectionId);
  return `
    <div class="ide-editor__header">
      <span class="ide-editor__path">${file.breadcrumb}</span>
      ${getLockBadgeHtml(true)}
    </div>
    <div class="ide-editor__scroll">
      <div class="ide-editor__code-grid is-fading-in">
        <div class="ide-editor__gutter" aria-hidden="true">${buildLineNumbers(file.code)}</div>
        <pre class="ide-editor__pre"><code data-readonly-code>${highlightCode(file.code, file.lang)}</code></pre>
      </div>
    </div>
  `.trim();
}

function renderSplitPaneContent() {
  const pane = document.querySelector('[data-split-ide-pane]');
  if (!pane) return;

  if (cleanupSplitTheme) {
    cleanupSplitTheme();
    cleanupSplitTheme = null;
  }

  const isTheme = activeTabId === 'theme';
  pane.innerHTML = `
    <div class="split-ide__shell">
      <div class="split-ide__topbar">
        <div class="ide-tabs" role="tablist" aria-label="Source files">
          ${renderTabsHtml(activeTabId, 'data-split-tab')}
        </div>
        <button type="button" class="split-ide__close-drawer" data-split-drawer-close aria-label="Close code drawer">
          Close
        </button>
      </div>
      <div class="split-ide__body" data-split-body>
        ${
          isTheme
            ? `<div class="ide-editor__header">
                 <span class="ide-editor__path">${SECTION_CODE_META.theme.breadcrumb}</span>
                 ${getLockBadgeHtml(false)}
               </div>
               <div class="ide-editor__scroll">${renderThemeConfigPanel('split')}</div>`
            : renderReadOnlyEditorBody(activeTabId)
        }
      </div>
    </div>
  `;

  if (isTheme) {
    cleanupSplitTheme = bindThemeConfigPanel(pane);
  }

  pane.querySelectorAll('[data-split-tab]').forEach((tab) => {
    tab.addEventListener('click', () => {
      const id = tab.getAttribute('data-split-tab');
      if (!id || !SECTION_CODE_META[id]) return;
      activeTabId = id;
      userPinnedThemeTab = id === 'theme';
      renderSplitPaneContent();
      updateStatusBarBreadcrumb(id);
    });
  });

  pane.querySelector('[data-split-drawer-close]')?.addEventListener('click', () => {
    setSplitDrawerOpen(false);
  });
}

function renderCodeViewContent() {
  const pane = document.querySelector('[data-code-view-pane]');
  if (!pane) return;

  if (cleanupCodeTheme) {
    cleanupCodeTheme();
    cleanupCodeTheme = null;
  }

  const isTheme = codeViewTabId === 'theme';
  pane.innerHTML = `
    <div class="code-view__shell">
      <div class="code-view__header">
        <div class="code-view__tabs" role="tablist" aria-label="Portfolio source code">
          ${renderTabsHtml(codeViewTabId, 'data-code-tab')}
        </div>
        <button type="button" class="btn btn--sm btn--ghost code-view__return" data-set-mode="design">
          Back to Design
        </button>
      </div>
      <div class="code-view__content">
        ${
          isTheme
            ? `<div class="ide-editor__header">
                 <span class="ide-editor__path">${SECTION_CODE_META.theme.breadcrumb}</span>
                 ${getLockBadgeHtml(false)}
               </div>
               <div class="code-view__theme-wrap">${renderThemeConfigPanel('code')}</div>`
            : renderReadOnlyEditorBody(codeViewTabId)
        }
      </div>
    </div>
  `;

  if (isTheme) {
    cleanupCodeTheme = bindThemeConfigPanel(pane);
  }

  pane.querySelectorAll('[data-code-tab]').forEach((tab) => {
    tab.addEventListener('click', () => {
      const id = tab.getAttribute('data-code-tab');
      if (!id || !SECTION_CODE_META[id]) return;
      codeViewTabId = id;
      renderCodeViewContent();
      updateStatusBarBreadcrumb(id);
    });
  });
}

function updateStatusBarBreadcrumb(sectionOrTabId) {
  const meta = SECTION_CODE_META[sectionOrTabId] || SECTION_CODE_META.hero;
  const el = document.querySelector('[data-status-breadcrumb]');
  if (el) {
    el.textContent = meta.fileName;
    el.title = `Active file: ${meta.breadcrumb}`;
  }
}

function setSplitDrawerOpen(isOpen) {
  const workspace = document.querySelector('[data-ide-workspace]');
  const toggleBtn = document.querySelector('[data-split-drawer-toggle]');
  workspace?.classList.toggle('is-split-drawer-open', isOpen);
  if (toggleBtn) {
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
  }
}

export function setViewMode(mode) {
  const next = mode === 'split' || mode === 'code' ? mode : 'design';
  currentMode = next;

  const workspace = document.querySelector('[data-ide-workspace]');
  const mainEl = document.querySelector('[data-main-content]');
  const footerEl = document.querySelector('.site-footer');
  const splitPane = document.querySelector('[data-split-ide-pane]');
  const codePane = document.querySelector('[data-code-view-pane]');
  const drawerToggle = document.querySelector('[data-split-drawer-toggle]');

  if (workspace) workspace.dataset.viewMode = next;

  document.querySelectorAll('[data-set-mode]').forEach((btn) => {
    const isMatch = btn.getAttribute('data-set-mode') === next;
    btn.classList.toggle('is-active', isMatch);
    btn.setAttribute('aria-pressed', String(isMatch));
  });

  if (next === 'code') {
    if (mainEl) mainEl.hidden = true;
    if (footerEl) footerEl.hidden = true;
    if (splitPane) splitPane.hidden = true;
    if (drawerToggle) drawerToggle.hidden = true;
    if (codePane) codePane.hidden = false;
    setSplitDrawerOpen(false);
    codeViewTabId = getActiveSection() || 'hero';
    renderCodeViewContent();
    updateStatusBarBreadcrumb(codeViewTabId);
  } else if (next === 'split') {
    if (mainEl) mainEl.hidden = false;
    if (footerEl) footerEl.hidden = false;
    if (codePane) codePane.hidden = true;
    if (splitPane) splitPane.hidden = false;
    if (drawerToggle) drawerToggle.hidden = false;
    if (!userPinnedThemeTab) {
      activeTabId = getActiveSection() || 'hero';
    }
    renderSplitPaneContent();
    updateStatusBarBreadcrumb(activeTabId);
  } else {
    if (mainEl) mainEl.hidden = false;
    if (footerEl) footerEl.hidden = false;
    if (splitPane) splitPane.hidden = true;
    if (codePane) codePane.hidden = true;
    if (drawerToggle) drawerToggle.hidden = true;
    setSplitDrawerOpen(false);
    updateStatusBarBreadcrumb(getActiveSection() || 'hero');
  }

  window.dispatchEvent(
    new CustomEvent('portfolio:view-mode-change', { detail: { mode: next } })
  );
}

function getCommands() {
  const theme = getTheme();
  return [
    {
      group: 'Theme',
      label: theme === 'dark' ? 'Switch to Light Mode (Sky Blue)' : 'Switch to Dark Mode (#02225D)',
      hint: 'Toggle',
      action: () => toggleTheme(),
    },
    {
      group: 'Theme',
      label: 'Edit Theme Variables (theme.config.css)',
      hint: 'Editable',
      action: () => {
        activeTabId = 'theme';
        userPinnedThemeTab = true;
        codeViewTabId = 'theme';
        setViewMode(currentMode === 'code' ? 'code' : 'split');
        if (window.innerWidth <= 900 && currentMode === 'split') {
          setSplitDrawerOpen(true);
        }
      },
    },
    {
      group: 'View',
      label: 'Switch to Design View',
      hint: 'Mode',
      action: () => setViewMode('design'),
    },
    {
      group: 'View',
      label: 'Switch to Split IDE View',
      hint: 'Mode',
      action: () => {
        userPinnedThemeTab = false;
        setViewMode('split');
      },
    },
    {
      group: 'View',
      label: 'Switch to Code View (Read-Only)',
      hint: 'Mode',
      action: () => setViewMode('code'),
    },
    {
      group: 'Jump',
      label: 'Go to Hero (hero.tsx)',
      hint: '#hero',
      action: () => jumpToSection('hero'),
    },
    {
      group: 'Jump',
      label: 'Go to Projects (projects.tsx)',
      hint: '#projects',
      action: () => jumpToSection('projects'),
    },
    {
      group: 'Jump',
      label: 'Go to Credentials & Stack (credentials.json)',
      hint: '#credentials',
      action: () => jumpToSection('credentials'),
    },
    {
      group: 'Jump',
      label: 'Go to Contact (contact.ts)',
      hint: '#contact',
      action: () => jumpToSection('contact'),
    },
    {
      group: 'Action',
      label: 'Open Resume PDF',
      hint: 'Modal',
      action: () => {
        const trigger = document.querySelector(`[data-open-resume]`);
        if (trigger) trigger.click();
      },
    },
    {
      group: 'Action',
      label: 'Copy Email Address',
      hint: CONTACT.email,
      action: async () => {
        const ok = await copyTextToClipboard(CONTACT.email);
        showInlineToast(ok ? `Copied ${CONTACT.email}` : CONTACT.email);
      },
    },
    {
      group: 'Action',
      label: 'Replay VS Code Build Sequence',
      hint: 'Reload',
      action: () => replayBootSequence(),
    },
  ];
}

function jumpToSection(id) {
  if (currentMode === 'code') {
    setViewMode('design');
  }
  window.requestAnimationFrame(() => {
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}

function renderPaletteList() {
  const list = document.querySelector('[data-cmd-list]');
  if (!list) return;

  if (filteredCommands.length === 0) {
    list.innerHTML = `<div class="cmd-palette__empty">No matching commands found.</div>`;
    return;
  }

  list.innerHTML = filteredCommands
    .map(
      (cmd, idx) => `
      <div class="cmd-palette__item ${idx === paletteIndex ? 'is-active' : ''}" role="option" aria-selected="${idx === paletteIndex}" data-cmd-idx="${idx}">
        <span class="cmd-palette__item-main">
          <span class="cmd-palette__group">${cmd.group}</span>
          <span class="cmd-palette__label">${cmd.label}</span>
        </span>
        <span class="cmd-palette__hint">${cmd.hint}</span>
      </div>`
    )
    .join('');

  list.querySelectorAll('[data-cmd-idx]').forEach((item) => {
    item.addEventListener('click', () => {
      const idx = Number(item.getAttribute('data-cmd-idx'));
      executeCommand(idx);
    });
  });
}

function executeCommand(idx) {
  const cmd = filteredCommands[idx];
  closePalette();
  cmd?.action();
}

export function openPalette() {
  const palette = document.querySelector('[data-cmd-palette]');
  const input = document.querySelector('[data-cmd-input]');
  if (!palette) return;

  filteredCommands = getCommands();
  paletteIndex = 0;
  palette.hidden = false;
  if (input) {
    input.value = '';
    input.focus();
  }
  renderPaletteList();
}

export function closePalette() {
  const palette = document.querySelector('[data-cmd-palette]');
  if (palette) palette.hidden = true;
}

export function initStatusBar() {
  // Delegated clicks for mode switching, replay build, command palette, drawer
  document.addEventListener('click', (event) => {
    const modeBtn = event.target.closest('[data-set-mode]');
    if (modeBtn) {
      const mode = modeBtn.getAttribute('data-set-mode');
      if (mode === 'split') userPinnedThemeTab = false;
      setViewMode(mode);
      return;
    }

    if (event.target.closest('[data-replay-build]')) {
      replayBootSequence();
      return;
    }

    if (event.target.closest('[data-open-palette]')) {
      openPalette();
      return;
    }

    if (event.target.closest('[data-close-palette]')) {
      closePalette();
      return;
    }

    const drawerBtn = event.target.closest('[data-split-drawer-toggle]');
    if (drawerBtn) {
      const isOpen = drawerBtn.getAttribute('aria-expanded') === 'true';
      setSplitDrawerOpen(!isOpen);
    }
  });

  // Search input inside Command Palette
  const input = document.querySelector('[data-cmd-input]');
  input?.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    filteredCommands = getCommands().filter(
      (cmd) =>
        cmd.label.toLowerCase().includes(q) ||
        cmd.group.toLowerCase().includes(q) ||
        cmd.hint.toLowerCase().includes(q)
    );
    paletteIndex = 0;
    renderPaletteList();
  });

  // Global keyboard shortcuts (Ctrl+K / Cmd+K, Arrow nav inside palette, Escape)
  document.addEventListener('keydown', (event) => {
    const palette = document.querySelector('[data-cmd-palette]');
    const isPaletteOpen = palette && !palette.hidden;

    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (isPaletteOpen) closePalette();
      else openPalette();
      return;
    }

    if (!isPaletteOpen) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      closePalette();
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      paletteIndex = (paletteIndex + 1) % Math.max(1, filteredCommands.length);
      renderPaletteList();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      paletteIndex =
        (paletteIndex - 1 + Math.max(1, filteredCommands.length)) %
        Math.max(1, filteredCommands.length);
      renderPaletteList();
    } else if (event.key === 'Enter') {
      event.preventDefault();
      executeCommand(paletteIndex);
    }
  });

  // Scroll-synced code updates from scrollCompiler.js
  window.addEventListener('portfolio:active-section-change', (event) => {
    const { sectionId } = event.detail || {};
    if (!sectionId || !SECTION_CODE_META[sectionId]) return;

    updateStatusBarBreadcrumb(sectionId);

    if (currentMode === 'split' && !userPinnedThemeTab && activeTabId !== sectionId) {
      activeTabId = sectionId;
      renderSplitPaneContent();
    }
  });

  // Initial breadcrumb sync
  updateStatusBarBreadcrumb(getActiveSection() || 'hero');
}

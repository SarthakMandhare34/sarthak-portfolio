/**
 * @file statusBar.js
 * @description Slim, responsive bottom VS Code Status Bar controller.
 * Displays active branch (`main`), real-time module compilation status
 * (`✓ X/4 modules compiled · X.XXms`), active visible section file,
 * and quick actions (Theme Customizer, Theme Toggle, Resume Modal, Email Copy).
 */

import { SECTION_CODE_META, getTheme } from './liveEditor.js';
import { getActiveSection } from './scrollCompiler.js';
import { getCompileStats } from './sectionCompiler.js';

const TOTAL_MODULES = 4;
const compiledMap = new Map();
let listenersBound = false;

function updateStatusBarBreadcrumb(sectionId) {
  const meta = SECTION_CODE_META[sectionId] || SECTION_CODE_META.overview;
  const el = document.querySelector('[data-status-breadcrumb]');
  if (el) {
    el.textContent = meta.fileName;
    el.title = `Active file: ${meta.breadcrumb}`;
  }
}

function updateStatusBarMetrics({ count, total = TOTAL_MODULES, ms = null, nodes = null, cssRules = null } = {}) {
  const metricsEl = document.querySelector('[data-status-metrics]');
  if (!metricsEl) return;

  const safeCount = Math.max(0, Math.min(total, Number(count) || 0));
  const msText = typeof ms === 'number' && Number.isFinite(ms) && ms > 0 ? ` · ${ms.toFixed(2)}ms` : '';
  metricsEl.textContent = `✓ ${safeCount}/${total} modules compiled${msText}`;

  const details = [`${safeCount}/${total} modules compiled`];
  if (msText) details.push(`${ms.toFixed(2)}ms`);
  if (typeof nodes === 'number' && nodes > 0) details.push(`${nodes} DOM nodes`);
  if (typeof cssRules === 'number' && cssRules > 0) details.push(`${cssRules} CSS rules`);
  metricsEl.title = details.join(' · ');
}

function syncStatusThemeLabel(theme = getTheme()) {
  const isLight = theme === 'light';
  const statusBar = document.querySelector('[data-ide-statusbar]');
  const btn = statusBar?.querySelector('[data-theme-toggle]');
  if (!btn) return;

  const labelEl = btn.querySelector('[data-theme-toggle-label="detailed"]');
  if (labelEl) {
    labelEl.textContent = isLight ? 'Light Sky Blue' : 'Dark #02225D';
  }
}

function syncFromCurrentStats() {
  const stats = getCompileStats();
  if (stats?.sections) {
    for (const [id, rec] of Object.entries(stats.sections)) {
      compiledMap.set(id, Number(rec?.ms) || 0);
    }
  }
  const count = typeof stats?.compiledCount === 'number' ? stats.compiledCount : compiledMap.size;
  const total = typeof stats?.totalModules === 'number' ? stats.totalModules : TOTAL_MODULES;
  const ms = typeof stats?.totalMs === 'number' && stats.totalMs > 0 ? stats.totalMs : null;

  updateStatusBarMetrics({
    count,
    total,
    ms,
    nodes: stats?.totalNodes,
    cssRules: stats?.totalCssRules,
  });
}

export function initStatusBar() {
  if (!listenersBound) {
    listenersBound = true;

    window.addEventListener('portfolio:active-section-change', (event) => {
      const { sectionId } = event.detail || {};
      if (!sectionId || !SECTION_CODE_META[sectionId]) return;
      updateStatusBarBreadcrumb(sectionId);
    });

    window.addEventListener('portfolio:section-compiled', (event) => {
      const detail = event.detail || {};
      const { id, ms, nodes, compiledCount, totalModules = TOTAL_MODULES } = detail;
      if (id) {
        compiledMap.set(id, Number(ms) || 0);
      }
      const count = typeof compiledCount === 'number' ? compiledCount : compiledMap.size;
      const stats = getCompileStats();
      const summedMs = Array.from(compiledMap.values()).reduce((sum, val) => sum + val, 0);
      const displayMs =
        typeof ms === 'number' && ms > 0
          ? ms
          : summedMs > 0
            ? summedMs
            : stats?.totalMs || null;

      updateStatusBarMetrics({
        count,
        total: totalModules,
        ms: displayMs,
        nodes: nodes ?? stats?.totalNodes,
        cssRules: stats?.totalCssRules,
      });
    });

    window.addEventListener('portfolio:compiled', (event) => {
      const stats = event.detail || getCompileStats();
      if (stats?.sections) {
        for (const [id, rec] of Object.entries(stats.sections)) {
          compiledMap.set(id, Number(rec?.ms) || 0);
        }
      }
      const count = typeof stats?.compiledCount === 'number' ? stats.compiledCount : compiledMap.size;
      const total = typeof stats?.totalModules === 'number' ? stats.totalModules : TOTAL_MODULES;
      updateStatusBarMetrics({
        count,
        total,
        ms: stats?.totalMs || null,
        nodes: stats?.totalNodes,
        cssRules: stats?.totalCssRules,
      });
    });

    const onThemeChange = (event) => {
      syncStatusThemeLabel(event.detail?.theme || getTheme());
    };
    window.addEventListener('portfolio:themechange', onThemeChange);
    window.addEventListener('portfolio:theme-change', onThemeChange);
  }

  updateStatusBarBreadcrumb(getActiveSection() || 'overview');
  syncStatusThemeLabel(getTheme());
  syncFromCurrentStats();
}

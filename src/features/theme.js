/**
 * Theme switcher for the editorial portfolio.
 * Defaults to warm archival light paper and persists user choice in localStorage.
 */

const STORAGE_KEY = 'editorial-portfolio-theme';
const THEME_COLORS = {
  light: '#F6F2EA',
  dark: '#141311',
};

function readStoredTheme() {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === 'dark' || value === 'light' ? value : null;
  } catch {
    return null;
  }
}

function writeStoredTheme(theme) {
  try {
    window.localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Ignore storage errors (private browsing, quota, disabled storage).
  }
}

export function getTheme() {
  const attr = document.documentElement.getAttribute('data-theme');
  if (attr === 'dark' || attr === 'light') return attr;
  return readStoredTheme() || 'light';
}

function syncThemeColorMeta(theme) {
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', THEME_COLORS[theme] || THEME_COLORS.light);
  }
}

function syncToggleButtons(theme) {
  const isDark = theme === 'dark';
  const label = isDark ? 'Switch to light theme' : 'Switch to dark theme';
  const buttons = document.querySelectorAll('[data-theme-toggle]');

  buttons.forEach((btn) => {
    btn.setAttribute('aria-pressed', String(isDark));
    btn.setAttribute('aria-label', label);
    btn.setAttribute('title', label);
  });
}

export function applyTheme(theme, { persist = false } = {}) {
  const next = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', next);
  syncThemeColorMeta(next);
  syncToggleButtons(next);

  if (persist) {
    writeStoredTheme(next);
  }

  return next;
}

export function initTheme() {
  const initial = readStoredTheme() || 'light';
  applyTheme(initial, { persist: false });

  document.addEventListener('click', (event) => {
    const toggle = event.target.closest('[data-theme-toggle]');
    if (!toggle) return;

    const current = getTheme();
    const next = current === 'dark' ? 'light' : 'dark';
    applyTheme(next, { persist: true });
  });
}

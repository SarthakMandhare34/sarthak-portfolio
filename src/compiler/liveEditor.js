/**
 * @file liveEditor.js
 * @description Dual-theme engine (Dark #02225D / Light Sky Blue #E6F3FC),
 * strict READ-ONLY Vanilla JS / JSON syntax-highlighted code renderer for all sections,
 * and the ONLY editable configuration: theme.config.css drawer/modal (7 CSS color tokens).
 *
 * Visitors CANNOT edit any portfolio data, copy, projects, or markup.
 */

import { CONTACT, JOURNEY, PERSON, PORTRAIT, PROJECTS, RESUME, SKILLS, STATS } from '../profile/portfolio.js';
import { showInlineToast } from '../interface/clipboard.js';
import { iconLock, iconMoon, iconSun } from '../interface/icons.js';

const THEME_STORAGE_KEY = 'portfolio-compiler-theme';
const THEME_VARS_STORAGE_KEY = 'portfolio-compiler-theme-vars';

export const THEME_PRESETS = {
  dark: {
    '--bg-primary': '#02225D',
    '--bg-band': '#031A47',
    '--surface-card': '#082D70',
    '--bg-editor': '#041B4A',
    '--text-primary': '#F4F8FF',
    '--text-muted': '#B9D2F2',
    '--accent-primary': '#38BDF8',
  },
  light: {
    '--bg-primary': '#E6F3FC',
    '--bg-band': '#D6ECFA',
    '--surface-card': '#FFFFFF',
    '--bg-editor': '#F0F8FF',
    '--text-primary': '#02225D',
    '--text-muted': '#2C4A7A',
    '--accent-primary': '#0284C7',
  },
};

export const EDITABLE_VAR_KEYS = [
  '--bg-primary',
  '--bg-band',
  '--surface-card',
  '--bg-editor',
  '--text-primary',
  '--text-muted',
  '--accent-primary',
];

const TOKEN_LABELS = {
  '--bg-primary': 'Canvas Background',
  '--bg-band': 'Secondary Band',
  '--surface-card': 'Elevated Card',
  '--bg-editor': 'Code Surface',
  '--text-primary': 'Primary Text',
  '--text-muted': 'Muted Text',
  '--accent-primary': 'Accent Color',
};

const ACCENT_DERIVED_KEYS = [
  '--accent-color-soft',
  '--accent-color-border',
  '--accent-color-glow',
  '--accent-soft',
  '--accent-border',
  '--accent-glow',
];

export const SECTION_CODE_META = {
  overview: {
    id: 'overview',
    fileName: 'overview.js',
    breadcrumb: 'src / profile / overview.js',
    lang: 'js',
    readOnly: true,
  },
  projects: {
    id: 'projects',
    fileName: 'projects.js',
    breadcrumb: 'src / profile / projects.js',
    lang: 'js',
    readOnly: true,
  },
  experience: {
    id: 'experience',
    fileName: 'experience.json',
    breadcrumb: 'src / profile / experience.json',
    lang: 'json',
    readOnly: true,
  },
  contact: {
    id: 'contact',
    fileName: 'contact.js',
    breadcrumb: 'src / profile / contact.js',
    lang: 'js',
    readOnly: true,
  },
  theme: {
    id: 'theme',
    fileName: 'theme.config.css',
    breadcrumb: 'src / appearance / theme.config.css',
    lang: 'css',
    readOnly: false,
  },
};

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

let currentTheme = 'dark';
let customVarsByTheme = { dark: {}, light: {} };
let modalCleanup = null;
let lastModalTrigger = null;

function escapeHtml(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function isValidCssColor(value) {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 64) return false;
  if (typeof CSS !== 'undefined' && typeof CSS.supports === 'function') {
    return CSS.supports('color', trimmed);
  }
  return /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(trimmed);
}

function parseColorToRgb(colorStr) {
  const val = String(colorStr || '').trim();
  const hex3 = /^#([0-9a-f]{3})$/i.exec(val);
  if (hex3) {
    const [r, g, b] = hex3[1].split('').map((c) => parseInt(c + c, 16));
    return { r, g, b };
  }
  const hex6 = /^#([0-9a-f]{6})([0-9a-f]{2})?$/i.exec(val);
  if (hex6) {
    return {
      r: parseInt(hex6[1].slice(0, 2), 16),
      g: parseInt(hex6[1].slice(2, 4), 16),
      b: parseInt(hex6[1].slice(4, 6), 16),
    };
  }
  const rgbMatch = /^rgba?\(\s*(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})/i.exec(val);
  if (rgbMatch) {
    return {
      r: Math.min(255, Number(rgbMatch[1])),
      g: Math.min(255, Number(rgbMatch[2])),
      b: Math.min(255, Number(rgbMatch[3])),
    };
  }

  if (typeof document !== 'undefined' && document.body) {
    const probe = document.createElement('span');
    probe.style.color = val;
    probe.style.display = 'none';
    document.body.appendChild(probe);
    const computed = window.getComputedStyle(probe).color;
    document.body.removeChild(probe);
    const computedMatch = /^rgba?\(\s*(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})/i.exec(computed);
    if (computedMatch) {
      return {
        r: Number(computedMatch[1]),
        g: Number(computedMatch[2]),
        b: Number(computedMatch[3]),
      };
    }
  }
  return null;
}

function rgbToHex(rgb, fallback = '#38BDF8') {
  if (!rgb) return fallback;
  const toHex = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${toHex(rgb.r)}${toHex(rgb.g)}${toHex(rgb.b)}`.toUpperCase();
}

function loadStoredTheme() {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore storage restrictions
  }
  const attr = document.documentElement.getAttribute('data-theme');
  return attr === 'light' ? 'light' : 'dark';
}

function sanitizeVarMap(map) {
  const clean = {};
  if (!map || typeof map !== 'object') return clean;
  for (const key of EDITABLE_VAR_KEYS) {
    if (typeof map[key] === 'string' && isValidCssColor(map[key])) {
      clean[key] = map[key].trim();
    }
  }
  return clean;
}

function loadStoredVars() {
  try {
    const raw = window.localStorage.getItem(THEME_VARS_STORAGE_KEY);
    if (!raw) return { dark: {}, light: {} };
    const parsed = JSON.parse(raw);
    return {
      dark: sanitizeVarMap(parsed?.dark),
      light: sanitizeVarMap(parsed?.light),
    };
  } catch {
    return { dark: {}, light: {} };
  }
}

function persistThemeVars() {
  try {
    window.localStorage.setItem(THEME_VARS_STORAGE_KEY, JSON.stringify(customVarsByTheme));
  } catch {
    // Ignore storage restrictions
  }
}

function applyAccentDerivedVars(root, accentValue) {
  if (!accentValue) {
    ACCENT_DERIVED_KEYS.forEach((key) => root.style.removeProperty(key));
    return;
  }

  const rgb = parseColorToRgb(accentValue);
  if (!rgb) {
    ACCENT_DERIVED_KEYS.forEach((key) => root.style.removeProperty(key));
    return;
  }

  const isLight = currentTheme === 'light';
  const soft = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${isLight ? 0.12 : 0.14})`;
  const border = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${isLight ? 0.36 : 0.38})`;
  const glow = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${isLight ? 0.22 : 0.24})`;

  root.style.setProperty('--accent-color-soft', soft);
  root.style.setProperty('--accent-color-border', border);
  root.style.setProperty('--accent-color-glow', glow);
  root.style.setProperty('--accent-soft', soft);
  root.style.setProperty('--accent-border', border);
  root.style.setProperty('--accent-glow', glow);
}

function applyActiveVarOverrides() {
  const root = document.documentElement;
  const overrides = customVarsByTheme[currentTheme] || {};

  for (const key of EDITABLE_VAR_KEYS) {
    if (overrides[key]) {
      root.style.setProperty(key, overrides[key]);
    } else {
      root.style.removeProperty(key);
    }
  }

  applyAccentDerivedVars(root, overrides['--accent-primary'] || null);

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    const bg = overrides['--bg-primary'] || THEME_PRESETS[currentTheme]['--bg-primary'];
    meta.setAttribute('content', bg);
  }
}

function syncThemeToggleButtons() {
  const isLight = currentTheme === 'light';
  const nextLabel = isLight ? 'Switch to Dark Mode (#02225D)' : 'Switch to Light Mode (Sky Blue)';

  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(isLight));
    btn.setAttribute('aria-label', nextLabel);
    btn.setAttribute('title', nextLabel);

    const labelEl = btn.querySelector('[data-theme-toggle-label]');
    if (labelEl) {
      const mode = labelEl.getAttribute('data-theme-toggle-label');
      labelEl.textContent =
        mode === 'detailed'
          ? isLight
            ? 'Light Sky Blue'
            : 'Dark #02225D'
          : isLight
            ? 'Light'
            : 'Dark';
    }

    const iconEl = btn.querySelector('[data-theme-toggle-icon]');
    if (iconEl) {
      iconEl.innerHTML = isLight ? iconSun(14) : iconMoon(14);
    }
  });
}

function emitThemeChange() {
  const detail = { theme: currentTheme, vars: getThemeOverrideState(currentTheme) };
  window.dispatchEvent(new CustomEvent('portfolio:themechange', { detail }));
  window.dispatchEvent(new CustomEvent('portfolio:theme-change', { detail }));
}

export function getTheme() {
  return currentTheme;
}

export function getThemeOverrideState(theme = currentTheme) {
  const base = THEME_PRESETS[theme] || THEME_PRESETS.dark;
  const overrides = customVarsByTheme[theme] || {};
  const state = {};
  for (const key of EDITABLE_VAR_KEYS) {
    state[key] = overrides[key] || base[key];
  }
  return state;
}

export function setTheme(mode, { silent = false } = {}) {
  const next = mode === 'light' ? 'light' : 'dark';
  currentTheme = next;
  document.documentElement.setAttribute('data-theme', next);
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, next);
  } catch {
    // Ignore storage restrictions
  }
  applyActiveVarOverrides();
  syncThemeToggleButtons();
  emitThemeChange();
  if (!silent) {
    showInlineToast(next === 'light' ? 'Light Mode (Sky Blue) active' : 'Dark Mode (#02225D) active');
  }
}

export function toggleTheme() {
  setTheme(currentTheme === 'dark' ? 'light' : 'dark');
}

export function applyThemeOverrides(nextVars) {
  const errors = [];
  const clean = {};

  for (const key of EDITABLE_VAR_KEYS) {
    const val = String(nextVars?.[key] ?? '').trim();
    if (!val) {
      errors.push(`${key} cannot be empty.`);
      continue;
    }
    if (!isValidCssColor(val)) {
      errors.push(`Invalid CSS color for ${key}: "${val}".`);
      continue;
    }
    clean[key] = val;
  }

  if (errors.length > 0) {
    return { ok: false, error: errors.join(' ') };
  }

  customVarsByTheme[currentTheme] = clean;
  persistThemeVars();
  applyActiveVarOverrides();
  emitThemeChange();
  showInlineToast('Theme variables applied');
  return { ok: true, vars: getThemeOverrideState(currentTheme) };
}

export function resetThemeOverrides() {
  customVarsByTheme[currentTheme] = {};
  persistThemeVars();
  applyActiveVarOverrides();
  emitThemeChange();
  showInlineToast(`Reset ${currentTheme} theme defaults`);
  return getThemeOverrideState(currentTheme);
}

export function initTheme() {
  currentTheme = loadStoredTheme();
  customVarsByTheme = loadStoredVars();
  document.documentElement.setAttribute('data-theme', currentTheme);
  applyActiveVarOverrides();
  syncThemeToggleButtons();
}

/**
 * Lightweight syntax highlighter for pure Vanilla JS, JSON, and CSS.
 */
export function highlightCode(source, lang = 'js') {
  const escaped = escapeHtml(source);

  if (lang === 'json') {
    const jsonTokenRegex =
      /(&quot;(?:\\.|[^&]|&(?!quot;))*&quot;)(\s*:)?|\b(true|false|null)\b|(?<!\w)(-?\d+(?:\.\d+)?)(?!\w)/g;
    return escaped.replace(jsonTokenRegex, (match, str, colon, kw, num) => {
      if (str !== undefined) {
        if (colon) {
          return `<span class="syn-prop">${str}</span>${colon}`;
        }
        return `<span class="syn-string">${str}</span>`;
      }
      if (kw !== undefined) {
        return `<span class="syn-keyword">${kw}</span>`;
      }
      if (num !== undefined) {
        return `<span class="syn-number">${num}</span>`;
      }
      return match;
    });
  }

  if (lang === 'css') {
    return escaped
      .replace(/(\/\*[\s\S]*?\*\/)/g, '<span class="syn-comment">$1</span>')
      .replace(/(--[a-z0-9-]+)\s*:/gi, '<span class="syn-prop">$1</span>:')
      .replace(/(#[0-9a-f]{3,8})\b/gi, '<span class="syn-string">$1</span>')
      .replace(/(\bhtml\[data-theme=&quot;[a-z]+&quot;\])/gi, '<span class="syn-type">$1</span>');
  }

  // Pure Vanilla JavaScript syntax highlighter
  const jsTokenRegex =
    /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|&quot;(?:\\.|[^&]|&(?!quot;))*&quot;|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b(?:import|export|from|const|let|return|default|function|for|of|if|else|new|true|false|null|undefined)\b|\b(?:document|window|Object|Array|JSON|Math)\b|\b\d+(?:\.\d+)?\b)/g;

  return escaped.replace(jsTokenRegex, (match) => {
    if (match.startsWith('//') || match.startsWith('/*')) {
      return `<span class="syn-comment">${match}</span>`;
    }
    if (match.startsWith('&quot;') || match.startsWith("'") || match.startsWith('`')) {
      return `<span class="syn-string">${match}</span>`;
    }
    if (
      /^(import|export|from|const|let|return|default|function|for|of|if|else|new|true|false|null|undefined)$/.test(
        match
      )
    ) {
      return `<span class="syn-keyword">${match}</span>`;
    }
    if (/^\d/.test(match)) {
      return `<span class="syn-number">${match}</span>`;
    }
    return `<span class="syn-type">${match}</span>`;
  });
}

/**
 * Renders line-wrapped syntax-highlighted code lines for `.vs-code-frame__pre > code`.
 */
export function renderCodeLines(source, lang = 'js') {
  const lines = String(source ?? '').split('\n');
  return lines
    .map((line, idx) => {
      const lineNo = idx + 1;
      const highlighted = line.length > 0 ? highlightCode(line, lang) : ' ';
      return `<span class="code-line" data-line="${lineNo}">${highlighted}</span>`;
    })
    .join('');
}

/**
 * Renders a complete read-only VS Code file frame with gutter line numbers and code lines.
 */
export function renderCodeFrame({
  sectionId = '',
  fileName = 'module.js',
  breadcrumb = '',
  source = '',
  lang = 'js',
  readOnly = true,
} = {}) {
  const lines = String(source ?? '').split('\n');
  const gutter = lines
    .map((_, idx) => `<span class="vs-code-frame__ln">${idx + 1}</span>`)
    .join('');

  const lockBadge = readOnly
    ? `<span class="lock-badge lock-badge--readonly" title="Strictly read-only portfolio source">${iconLock(11)} Read-Only</span>`
    : `<span class="lock-badge lock-badge--editable" title="Editable theme configuration">Editable</span>`;

  return `
    <div class="vs-code-frame" data-code-frame="${escapeHtml(sectionId)}">
      <div class="vs-code-frame__header">
        <div class="vs-code-frame__meta">
          <span class="vs-code-frame__dot" aria-hidden="true"></span>
          <span class="vs-code-frame__filename">${escapeHtml(fileName)}</span>
          ${breadcrumb ? `<span class="vs-code-frame__crumb">${escapeHtml(breadcrumb)}</span>` : ''}
        </div>
        <div class="vs-code-frame__badges">
          <span class="vs-code-frame__lang">${escapeHtml(lang.toUpperCase())}</span>
          ${lockBadge}
        </div>
      </div>
      <div class="vs-code-frame__body">
        <div class="vs-code-frame__gutter" aria-hidden="true">${gutter}</div>
        <pre class="vs-code-frame__pre"><code>${renderCodeLines(source, lang)}</code></pre>
      </div>
    </div>
  `.trim();
}

/**
 * Strict READ-ONLY Vanilla JS / JSON code generators synced directly with src/profile/portfolio.js.
 */
export function getSectionCode(sectionId) {
  switch (sectionId) {
    case 'overview': {
      const statsBlock = STATS.map(
        (s) => `    { id: ${JSON.stringify(s.id)}, display: ${JSON.stringify(s.display)}, label: ${JSON.stringify(s.label)} },`
      ).join('\n');
      const code = [
        `// READ-ONLY — Generated dynamically from src/profile/portfolio.js`,
        `import { PERSON, PORTRAIT, STATS, CONTACT } from '../profile/portfolio.js';`,
        ``,
        `export const profile = {`,
        `  name: ${JSON.stringify(PERSON.name)},`,
        `  role: ${JSON.stringify(PERSON.role)},`,
        `  specialty: ${JSON.stringify(PERSON.specialty)},`,
        `  location: ${JSON.stringify(PERSON.shortLocation)},`,
        `  portrait: ${JSON.stringify(PORTRAIT.colorSrc)},`,
        `  availability: ${JSON.stringify(CONTACT.availabilityNote)},`,
        `  metrics: [`,
        statsBlock,
        `  ],`,
        `};`,
        ``,
        `export function renderOverview(root) {`,
        `  const header = root.querySelector('[data-overview-header]');`,
        `  header.dataset.role = profile.role;`,
        `  return { title: profile.name, metricsCount: profile.metrics.length };`,
        `}`,
      ].join('\n');
      return { ...SECTION_CODE_META.overview, code };
    }

    case 'projects': {
      const projectEntries = PROJECTS.map((p) => {
        const links = p.links
          .map((l) => `${JSON.stringify(l.label)}: ${JSON.stringify(l.href)}`)
          .join(', ');
        return [
          `  {`,
          `    id: ${JSON.stringify(p.id)},`,
          `    title: ${JSON.stringify(p.title)},`,
          `    context: ${JSON.stringify(p.context)},`,
          `    year: ${JSON.stringify(p.year)},`,
          `    stack: ${JSON.stringify(p.stack)},`,
          `    links: { ${links} },`,
          `  },`,
        ].join('\n');
      }).join('\n');

      const code = [
        `// READ-ONLY — ${PROJECTS.length} shipped projects from src/profile/portfolio.js`,
        `import { PROJECTS } from '../profile/portfolio.js';`,
        ``,
        `export const projects = [`,
        projectEntries,
        `];`,
        ``,
        `export function renderProjects(gridEl) {`,
        `  return projects.map((project) => ({`,
        `    id: project.id,`,
        `    title: project.title,`,
        `    element: gridEl.querySelector(\`[data-project-id="\${project.id}"]\`),`,
        `  }));`,
        `}`,
      ].join('\n');
      return { ...SECTION_CODE_META.projects, code };
    }

    case 'experience': {
      const payload = {
        readOnly: true,
        curriculumVitae: {
          title: RESUME.title,
          file: RESUME.url,
          format: 'PDF',
        },
        educationAndInternships: JOURNEY.map((item) => ({
          id: item.id,
          period: item.period,
          title: item.title,
          organization: item.subtitle,
          details: item.meta,
          certificate: item.certificate ? item.certificate.href : null,
        })),
        technicalSkills: SKILLS.reduce((acc, cat) => {
          acc[cat.title] = cat.items;
          return acc;
        }, {}),
      };
      return {
        ...SECTION_CODE_META.experience,
        code: JSON.stringify(payload, null, 2),
      };
    }

    case 'contact': {
      const code = [
        `// READ-ONLY — Verified direct contact channels from src/profile/portfolio.js`,
        `import { CONTACT } from '../profile/portfolio.js';`,
        ``,
        `export const contactChannels = {`,
        `  email: ${JSON.stringify(CONTACT.email)},`,
        `  mailto: ${JSON.stringify(CONTACT.mailtoUrl)},`,
        `  gmailCompose: ${JSON.stringify(CONTACT.gmailUrl)},`,
        `  phone: ${JSON.stringify(CONTACT.phoneDisplay)},`,
        `  tel: ${JSON.stringify(CONTACT.phoneHref)},`,
        `  github: ${JSON.stringify(CONTACT.githubUrl)},`,
        `  linkedin: ${JSON.stringify(CONTACT.linkedinUrl)},`,
        `  location: ${JSON.stringify(CONTACT.location)},`,
        `};`,
        ``,
        `export function renderContact(container) {`,
        `  container.dataset.verified = 'true';`,
        `  return Object.keys(contactChannels);`,
        `}`,
      ].join('\n');
      return { ...SECTION_CODE_META.contact, code };
    }

    default:
      return getSectionCode('overview');
  }
}

export function getProjectReadOnlyCode(project) {
  const snippet = {
    id: project.id,
    title: project.title,
    subtitle: project.subtitle,
    year: project.year,
    context: project.context,
    stack: project.stack,
    architecture: project.description,
    links: project.links.map((l) => ({
      label: l.label,
      type: l.kind,
      url: l.href,
    })),
  };
  return JSON.stringify(snippet, null, 2);
}

/**
 * Generates the editable theme.config.css source preview string.
 */
export function buildThemeConfigCss(theme = currentTheme, vars = getThemeOverrideState(theme)) {
  const selector = theme === 'light' ? 'html[data-theme="light"]' : 'html[data-theme="dark"]';
  const lines = EDITABLE_VAR_KEYS.map((key) => `  ${key}: ${vars[key]};`);
  return [
    `/* Editable Theme Configuration — ONLY color variables are editable */`,
    `${selector} {`,
    ...lines,
    `}`,
  ].join('\n');
}

/**
 * Renders the interactive theme.config.css editor panel used inside [data-theme-modal].
 */
export function renderThemeConfigPanel(idPrefix = 'modal') {
  const theme = getTheme();
  const vars = getThemeOverrideState(theme);

  const fieldsHtml = EDITABLE_VAR_KEYS.map((key) => {
    const val = vars[key];
    const safeVal = escapeHtml(val);
    const hexPickerVal = /^#[0-9a-f]{6}$/i.test(val)
      ? val
      : rgbToHex(parseColorToRgb(val), THEME_PRESETS[theme][key]);
    const inputId = `${idPrefix}-${key.replace(/^--/, '')}`;
    const labelText = TOKEN_LABELS[key] || key;

    return `
      <div class="theme-field">
        <div class="theme-field__label-row">
          <label class="theme-field__label" for="${inputId}">${key}</label>
          <span class="theme-field__hint">${escapeHtml(labelText)}</span>
        </div>
        <div class="theme-field__controls">
          <input
            type="color"
            class="theme-field__swatch"
            data-color-picker="${key}"
            value="${escapeHtml(hexPickerVal)}"
            aria-label="Pick color for ${key}"
          />
          <input
            type="text"
            id="${inputId}"
            class="theme-field__input"
            data-color-input="${key}"
            value="${safeVal}"
            spellcheck="false"
            autocomplete="off"
          />
        </div>
      </div>
    `.trim();
  }).join('');

  return `
    <div class="theme-editor" data-theme-editor>
      <div class="theme-editor__intro">
        <div class="theme-editor__heading">
          <div class="theme-editor__badges">
            <span class="theme-editor__badge">Editable · theme.config.css</span>
            <span class="lock-badge lock-badge--readonly">${iconLock(10)} Portfolio Data &amp; Code: Read-Only</span>
          </div>
          <p class="theme-editor__sub">Customize color tokens for the active theme below. All portfolio copy, projects, and source modules remain strictly read-only.</p>
        </div>
        <div class="theme-mode-pills" role="group" aria-label="Color theme mode">
          <button type="button" class="theme-mode-pill ${theme === 'dark' ? 'is-active' : ''}" data-theme-select="dark" aria-pressed="${theme === 'dark'}">
            Dark (#02225D)
          </button>
          <button type="button" class="theme-mode-pill ${theme === 'light' ? 'is-active' : ''}" data-theme-select="light" aria-pressed="${theme === 'light'}">
            Light (Sky Blue)
          </button>
        </div>
      </div>

      <form class="theme-editor__form" data-theme-form novalidate>
        <div class="theme-editor__fields">
          ${fieldsHtml}
        </div>

        <div class="theme-editor__error" data-theme-error hidden role="alert"></div>

        <div class="theme-editor__actions">
          <button type="submit" class="btn btn--primary btn--sm" data-theme-apply>Apply Theme</button>
          <button type="button" class="btn btn--ghost btn--sm" data-theme-reset>Reset Defaults</button>
        </div>
      </form>

      <div class="theme-editor__preview">
        <div class="theme-editor__preview-head">Live CSS output</div>
        <pre class="theme-editor__pre"><code data-theme-css-output>${highlightCode(buildThemeConfigCss(theme, vars), 'css')}</code></pre>
      </div>
    </div>
  `.trim();
}

/**
 * Binds theme editor interactions inside a given container element.
 */
export function bindThemeConfigPanel(container) {
  if (!container) return () => {};

  const form = container.querySelector('[data-theme-form]');
  const errorEl = container.querySelector('[data-theme-error]');
  const cssOutput = container.querySelector('[data-theme-css-output]');
  const resetBtn = container.querySelector('[data-theme-reset]');

  const getDraftVars = () => {
    const draft = { ...getThemeOverrideState(getTheme()) };
    EDITABLE_VAR_KEYS.forEach((key) => {
      const textInput = container.querySelector(`[data-color-input="${key}"]`);
      if (textInput && isValidCssColor(textInput.value.trim())) {
        draft[key] = textInput.value.trim();
      }
    });
    return draft;
  };

  const syncFields = () => {
    const theme = getTheme();
    const vars = getThemeOverrideState(theme);

    container.querySelectorAll('[data-theme-select]').forEach((btn) => {
      const active = btn.getAttribute('data-theme-select') === theme;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    EDITABLE_VAR_KEYS.forEach((key) => {
      const textInput = container.querySelector(`[data-color-input="${key}"]`);
      const picker = container.querySelector(`[data-color-picker="${key}"]`);
      if (textInput) textInput.value = vars[key];
      if (picker) {
        const hex = /^#[0-9a-f]{6}$/i.test(vars[key])
          ? vars[key]
          : rgbToHex(parseColorToRgb(vars[key]), THEME_PRESETS[theme][key]);
        picker.value = hex;
      }
    });

    if (cssOutput) {
      cssOutput.innerHTML = highlightCode(buildThemeConfigCss(theme, vars), 'css');
    }
    if (errorEl) {
      errorEl.hidden = true;
      errorEl.textContent = '';
    }
  };

  container.querySelectorAll('[data-theme-select]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.getAttribute('data-theme-select');
      setTheme(next);
      syncFields();
    });
  });

  EDITABLE_VAR_KEYS.forEach((key) => {
    const picker = container.querySelector(`[data-color-picker="${key}"]`);
    const textInput = container.querySelector(`[data-color-input="${key}"]`);
    if (picker && textInput) {
      picker.addEventListener('input', () => {
        textInput.value = picker.value.toUpperCase();
        if (cssOutput) {
          cssOutput.innerHTML = highlightCode(
            buildThemeConfigCss(getTheme(), getDraftVars()),
            'css'
          );
        }
      });
      textInput.addEventListener('input', () => {
        const val = textInput.value.trim();
        if (/^#[0-9a-f]{6}$/i.test(val)) {
          picker.value = val;
        }
        if (isValidCssColor(val) && cssOutput) {
          cssOutput.innerHTML = highlightCode(
            buildThemeConfigCss(getTheme(), getDraftVars()),
            'css'
          );
        }
      });
    }
  });

  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    const values = {};
    EDITABLE_VAR_KEYS.forEach((key) => {
      const textInput = container.querySelector(`[data-color-input="${key}"]`);
      values[key] = textInput?.value ?? '';
    });

    const result = applyThemeOverrides(values);
    if (!result.ok) {
      if (errorEl) {
        errorEl.textContent = result.error;
        errorEl.hidden = false;
      }
      return;
    }
    syncFields();
  });

  resetBtn?.addEventListener('click', () => {
    resetThemeOverrides();
    syncFields();
  });

  const onThemeChange = () => syncFields();
  window.addEventListener('portfolio:themechange', onThemeChange);
  return () => window.removeEventListener('portfolio:themechange', onThemeChange);
}

function getFocusable(container) {
  return Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
    (el) => !el.hasAttribute('hidden') && el.offsetParent !== null
  );
}

function setBackgroundInert(isInert) {
  const workspace = document.querySelector('.ide-workspace, [data-ide-workspace]');
  if (workspace) {
    workspace.inert = isInert;
    return;
  }
  const targets = document.querySelectorAll('main.page-main, footer.site-footer, [data-page-shell]');
  targets.forEach((node) => {
    node.inert = isInert;
  });
}

export function openThemeModal(trigger = null) {
  const modal = document.querySelector('[data-theme-modal]');
  const body = modal?.querySelector('[data-theme-modal-body]');
  if (!modal || !body) return;

  if (trigger) {
    lastModalTrigger = trigger;
  }

  if (modalCleanup) {
    modalCleanup();
    modalCleanup = null;
  }

  body.innerHTML = renderThemeConfigPanel('modal');
  modalCleanup = bindThemeConfigPanel(body);

  modal.hidden = false;
  modal.setAttribute('aria-hidden', 'false');
  modal.classList.add('is-open');
  document.body.classList.add('has-modal-open');
  setBackgroundInert(true);

  window.requestAnimationFrame(() => {
    const closeBtn = modal.querySelector('[data-theme-modal-close]');
    if (closeBtn instanceof HTMLElement) {
      closeBtn.focus();
      return;
    }
    const focusable = getFocusable(modal);
    if (focusable.length) focusable[0].focus();
  });
}

export function closeThemeModal() {
  const modal = document.querySelector('[data-theme-modal]');
  if (!modal || !modal.classList.contains('is-open')) return;

  if (modalCleanup) {
    modalCleanup();
    modalCleanup = null;
  }

  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
  modal.hidden = true;

  const pdfOpen = document.querySelector('[data-pdf-modal].is-open');
  if (!pdfOpen) {
    document.body.classList.remove('has-modal-open');
    setBackgroundInert(false);
  }

  if (lastModalTrigger && typeof lastModalTrigger.focus === 'function') {
    lastModalTrigger.focus();
    lastModalTrigger = null;
  }
}

export function initThemeModal() {
  const modal = document.querySelector('[data-theme-modal]');
  if (!modal) return;

  const isOpen = () => modal.classList.contains('is-open');

  document.addEventListener('click', (event) => {
    const openTrigger = event.target.closest('[data-open-theme-customizer]');
    if (openTrigger) {
      event.preventDefault();
      openThemeModal(openTrigger);
      return;
    }

    if (
      event.target.closest('[data-theme-modal-close]') ||
      event.target.matches('[data-theme-modal-backdrop]')
    ) {
      event.preventDefault();
      closeThemeModal();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (!isOpen()) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      closeThemeModal();
      return;
    }

    if (event.key === 'Tab') {
      const focusable = getFocusable(modal);
      if (!focusable.length) {
        event.preventDefault();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey) {
        if (document.activeElement === first || !modal.contains(document.activeElement)) {
          event.preventDefault();
          last.focus();
        }
      } else if (document.activeElement === last || !modal.contains(document.activeElement)) {
        event.preventDefault();
        first.focus();
      }
    }
  });
}

/**
 * Wires global theme toggles (navbar & status bar) and per-card READ-ONLY project JSON flip toggles.
 */
export function initLiveEditor() {
  syncThemeToggleButtons();

  document.addEventListener('click', (event) => {
    const themeToggle = event.target.closest('[data-theme-toggle]');
    if (themeToggle) {
      toggleTheme();
      return;
    }

    const flipBtn = event.target.closest('[data-project-flip]');
    if (flipBtn) {
      const card = flipBtn.closest('[data-project-card]');
      if (!card) return;
      const preview = card.querySelector('[data-project-preview]');
      const codePane = card.querySelector('[data-project-code]');
      if (!preview || !codePane) return;

      const showCode = flipBtn.getAttribute('aria-pressed') !== 'true';
      flipBtn.setAttribute('aria-pressed', String(showCode));
      flipBtn.innerHTML = showCode
        ? '<span aria-hidden="true">◉</span> Preview'
        : '<span aria-hidden="true">&lt;/&gt;</span> Code';
      preview.hidden = showCode;
      codePane.hidden = !showCode;
    }
  });
}

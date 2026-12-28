/**
 * @file liveEditor.js
 * @description Dual-theme engine (Dark #02225D / Light Sky Blue #E6F3FC),
 * strict READ-ONLY syntax-highlighted code generators for all portfolio sections,
 * and the ONLY editable panel: theme.config.css (CSS color variables + Apply / Reset).
 *
 * Visitors CANNOT edit any portfolio content, headlines, bio, projects, or markup.
 */

import { CONTACT, JOURNEY, PERSON, PROJECTS, RESUME, SKILLS, STATS } from '../data/portfolio.js';
import { showInlineToast } from '../features/clipboard.js';

const THEME_STORAGE_KEY = 'portfolio-compiler-theme';
const THEME_VARS_STORAGE_KEY = 'portfolio-compiler-theme-vars';

export const THEME_PRESETS = {
  dark: {
    '--bg-primary': '#02225D',
    '--surface-card': '#082D70',
    '--accent-primary': '#38BDF8',
  },
  light: {
    '--bg-primary': '#E6F3FC',
    '--surface-card': '#FFFFFF',
    '--accent-primary': '#0284C7',
  },
};

export const SECTION_CODE_META = {
  hero: {
    id: 'hero',
    fileName: 'hero.tsx',
    breadcrumb: 'src / hero.tsx',
    lang: 'ts',
    readOnly: true,
  },
  projects: {
    id: 'projects',
    fileName: 'projects.tsx',
    breadcrumb: 'src / projects / index.tsx',
    lang: 'ts',
    readOnly: true,
  },
  credentials: {
    id: 'credentials',
    fileName: 'credentials.json',
    breadcrumb: 'src / credentials.json',
    lang: 'json',
    readOnly: true,
  },
  contact: {
    id: 'contact',
    fileName: 'contact.ts',
    breadcrumb: 'src / contact.ts',
    lang: 'ts',
    readOnly: true,
  },
  theme: {
    id: 'theme',
    fileName: 'theme.config.css',
    breadcrumb: 'src / styles / theme.config.css',
    lang: 'css',
    readOnly: false,
  },
};

const EDITABLE_VAR_KEYS = ['--bg-primary', '--surface-card', '--accent-primary'];

let currentTheme = 'dark';
let customVarsByTheme = { dark: {}, light: {} };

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

function persistThemeVars() {
  try {
    window.localStorage.setItem(THEME_VARS_STORAGE_KEY, JSON.stringify(customVarsByTheme));
  } catch {
    // Ignore storage restrictions
  }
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

  // Update theme-color meta tag
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    const bg = overrides['--bg-primary'] || THEME_PRESETS[currentTheme]['--bg-primary'];
    meta.setAttribute('content', bg);
  }
}

function syncThemeToggleButtons() {
  const isLight = currentTheme === 'light';
  const nextLabel = isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode';
  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(isLight));
    btn.setAttribute('aria-label', nextLabel);
    btn.setAttribute('title', nextLabel);
    const labelEl = btn.querySelector('[data-theme-toggle-label]');
    if (labelEl) {
      labelEl.textContent = isLight ? 'Light' : 'Dark';
    }
    const iconEl = btn.querySelector('[data-theme-toggle-icon]');
    if (iconEl) {
      iconEl.innerHTML = isLight
        ? '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>'
        : '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';
    }
  });
}

export function getTheme() {
  return currentTheme;
}

export function getThemeOverrideState(theme = currentTheme) {
  const base = THEME_PRESETS[theme] || THEME_PRESETS.dark;
  const overrides = customVarsByTheme[theme] || {};
  return {
    '--bg-primary': overrides['--bg-primary'] || base['--bg-primary'],
    '--surface-card': overrides['--surface-card'] || base['--surface-card'],
    '--accent-primary': overrides['--accent-primary'] || base['--accent-primary'],
  };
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
  window.dispatchEvent(
    new CustomEvent('portfolio:theme-change', {
      detail: { theme: next, vars: getThemeOverrideState(next) },
    })
  );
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
  window.dispatchEvent(
    new CustomEvent('portfolio:theme-change', {
      detail: { theme: currentTheme, vars: getThemeOverrideState(currentTheme) },
    })
  );
  showInlineToast('Theme variables applied');
  return { ok: true, vars: getThemeOverrideState(currentTheme) };
}

export function resetThemeOverrides() {
  customVarsByTheme[currentTheme] = {};
  persistThemeVars();
  applyActiveVarOverrides();
  window.dispatchEvent(
    new CustomEvent('portfolio:theme-change', {
      detail: { theme: currentTheme, vars: getThemeOverrideState(currentTheme) },
    })
  );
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
 * Lightweight regex syntax highlighter (TS / JSON / CSS) — no external dependencies.
 */
export function highlightCode(source, lang = 'ts') {
  const escaped = escapeHtml(source);

  if (lang === 'json') {
    return escaped
      .replace(/(&quot;(?:\\.|[^&]|&(?!quot;))*&quot;)\s*:/g, '<span class="syn-prop">$1</span>:')
      .replace(/:\s*(&quot;(?:\\.|[^&]|&(?!quot;))*&quot;)/g, ': <span class="syn-string">$1</span>')
      .replace(/\b(true|false|null)\b/g, '<span class="syn-keyword">$1</span>')
      .replace(/(?<!\w)(-?\d+(?:\.\d+)?)(?!\w)/g, '<span class="syn-number">$1</span>');
  }

  if (lang === 'css') {
    return escaped
      .replace(/(\/\*[\s\S]*?\*\/)/g, '<span class="syn-comment">$1</span>')
      .replace(/(--[a-z0-9-]+)\s*:/gi, '<span class="syn-prop">$1</span>:')
      .replace(/(#[0-9a-f]{3,8})\b/gi, '<span class="syn-string">$1</span>')
      .replace(/(\bhtml\[data-theme=&quot;[a-z]+&quot;\])/gi, '<span class="syn-type">$1</span>');
  }

  // TypeScript / JavaScript display snippet
  const tokenRegex =
    /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|&quot;(?:\\.|[^&]|&(?!quot;))*&quot;|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b(?:import|export|from|const|let|return|default|function|type|interface|as|true|false|null)\b|\b(?:[A-Z][A-Za-z0-9_]*)\b|\b\d+(?:\.\d+)?\b)/g;

  return escaped.replace(tokenRegex, (match) => {
    if (match.startsWith('//') || match.startsWith('/*')) {
      return `<span class="syn-comment">${match}</span>`;
    }
    if (match.startsWith('&quot;') || match.startsWith("'") || match.startsWith('`')) {
      return `<span class="syn-string">${match}</span>`;
    }
    if (/^(import|export|from|const|let|return|default|function|type|interface|as|true|false|null)$/.test(match)) {
      return `<span class="syn-keyword">${match}</span>`;
    }
    if (/^\d/.test(match)) {
      return `<span class="syn-number">${match}</span>`;
    }
    return `<span class="syn-type">${match}</span>`;
  });
}

/**
 * Strict read-only code generators synced directly with src/data/portfolio.js.
 */
export function getSectionCode(sectionId) {
  switch (sectionId) {
    case 'hero': {
      const statsBlock = STATS.map(
        (s) => `    { value: ${JSON.stringify(s.display)}, label: ${JSON.stringify(s.label)} },`
      ).join('\n');
      const code = [
        `// READ-ONLY — Generated from src/data/portfolio.js`,
        `import { HeroLayout, PortraitFrame, StatGrid } from '@sarthak/ui';`,
        ``,
        `export const profile = {`,
        `  name: ${JSON.stringify(PERSON.name)},`,
        `  role: ${JSON.stringify(PERSON.role)},`,
        `  focus: ${JSON.stringify(PERSON.specialty)},`,
        `  location: ${JSON.stringify(PERSON.shortLocation)},`,
        `  availability: ${JSON.stringify(CONTACT.availabilityNote)},`,
        `  stats: [`,
        statsBlock,
        `  ],`,
        `};`,
        ``,
        `export default function HeroSection() {`,
        `  return (`,
        `    <HeroLayout profile={profile}>`,
        `      <PortraitFrame src="/images/me-cutout.png" alt={profile.name} />`,
        `      <StatGrid items={profile.stats} />`,
        `    </HeroLayout>`,
        `  );`,
        `}`,
      ].join('\n');
      return { ...SECTION_CODE_META.hero, code };
    }

    case 'projects': {
      const projectEntries = PROJECTS.map((p) => {
        const links = p.links.map((l) => `${l.label}: ${JSON.stringify(l.href)}`).join(', ');
        return [
          `  {`,
          `    id: ${JSON.stringify(p.id)},`,
          `    title: ${JSON.stringify(p.title)},`,
          `    context: ${JSON.stringify(p.context)},`,
          `    year: ${JSON.stringify(p.year)},`,
          `    stack: ${JSON.stringify(p.stack)},`,
          `    summary: ${JSON.stringify(p.description)},`,
          `    links: { ${links} },`,
          `  },`,
        ].join('\n');
      }).join('\n');

      const code = [
        `// READ-ONLY — ${PROJECTS.length} shipped projects`,
        `import { ProjectGrid, ProjectCard } from '@sarthak/ui';`,
        ``,
        `export const projects = [`,
        projectEntries,
        `];`,
        ``,
        `export default function ProjectsSection() {`,
        `  return (`,
        `    <ProjectGrid layout="responsive-auto-fit">`,
        `      {projects.map((project) => (`,
        `        <ProjectCard key={project.id} data={project} readOnly />`,
        `      ))}`,
        `    </ProjectGrid>`,
        `  );`,
        `}`,
      ].join('\n');
      return { ...SECTION_CODE_META.projects, code };
    }

    case 'credentials': {
      const payload = {
        readOnly: true,
        resume: {
          title: RESUME.title,
          file: RESUME.url,
          updated: 'Latest PDF',
        },
        educationAndInternships: JOURNEY.map((item) => ({
          period: item.period,
          title: item.title,
          subtitle: item.subtitle,
          meta: item.meta,
        })),
        skills: SKILLS.reduce((acc, cat) => {
          acc[cat.title] = cat.items;
          return acc;
        }, {}),
      };
      return {
        ...SECTION_CODE_META.credentials,
        code: JSON.stringify(payload, null, 2),
      };
    }

    case 'contact': {
      const code = [
        `// READ-ONLY — Direct, verified contact channels (no fake forms)`,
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
        `export const transport = 'mailto + gmail + tel (zero backend required)';`,
      ].join('\n');
      return { ...SECTION_CODE_META.contact, code };
    }

    default:
      return getSectionCode('hero');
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
  return [
    `/* Editable Theme Configuration — ONLY color variables are editable */`,
    `${selector} {`,
    `  --bg-primary: ${vars['--bg-primary']};`,
    `  --surface-card: ${vars['--surface-card']};`,
    `  --accent-primary: ${vars['--accent-primary']};`,
    `}`,
  ].join('\n');
}

/**
 * Renders the interactive theme.config.css editor panel used inside Split IDE and Code View.
 */
export function renderThemeConfigPanel(idPrefix = 'panel') {
  const theme = getTheme();
  const vars = getThemeOverrideState(theme);
  const bgVal = escapeHtml(vars['--bg-primary']);
  const cardVal = escapeHtml(vars['--surface-card']);
  const accentVal = escapeHtml(vars['--accent-primary']);

  const toHexInput = (val, fallback) =>
    /^#[0-9a-f]{6}$/i.test(val) ? val : fallback;

  return `
    <div class="theme-editor" data-theme-editor>
      <div class="theme-editor__intro">
        <div class="theme-editor__heading">
          <span class="theme-editor__badge">Editable</span>
          <span class="theme-editor__sub">Only color theme variables can be changed. All portfolio code is read-only.</span>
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
        <div class="theme-field">
          <label class="theme-field__label" for="${idPrefix}-bg-primary">--bg-primary</label>
          <div class="theme-field__controls">
            <input type="color" class="theme-field__swatch" data-color-picker="--bg-primary" value="${toHexInput(vars['--bg-primary'], THEME_PRESETS[theme]['--bg-primary'])}" aria-label="Pick primary background color" />
            <input type="text" id="${idPrefix}-bg-primary" class="theme-field__input" data-color-input="--bg-primary" value="${bgVal}" spellcheck="false" autocomplete="off" />
          </div>
        </div>

        <div class="theme-field">
          <label class="theme-field__label" for="${idPrefix}-surface-card">--surface-card</label>
          <div class="theme-field__controls">
            <input type="color" class="theme-field__swatch" data-color-picker="--surface-card" value="${toHexInput(vars['--surface-card'], THEME_PRESETS[theme]['--surface-card'])}" aria-label="Pick card surface color" />
            <input type="text" id="${idPrefix}-surface-card" class="theme-field__input" data-color-input="--surface-card" value="${cardVal}" spellcheck="false" autocomplete="off" />
          </div>
        </div>

        <div class="theme-field">
          <label class="theme-field__label" for="${idPrefix}-accent-primary">--accent-primary</label>
          <div class="theme-field__controls">
            <input type="color" class="theme-field__swatch" data-color-picker="--accent-primary" value="${toHexInput(vars['--accent-primary'], THEME_PRESETS[theme]['--accent-primary'])}" aria-label="Pick accent color" />
            <input type="text" id="${idPrefix}-accent-primary" class="theme-field__input" data-color-input="--accent-primary" value="${accentVal}" spellcheck="false" autocomplete="off" />
          </div>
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
  if (!container) return;

  const form = container.querySelector('[data-theme-form]');
  const errorEl = container.querySelector('[data-theme-error]');
  const cssOutput = container.querySelector('[data-theme-css-output]');
  const resetBtn = container.querySelector('[data-theme-reset]');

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
      if (picker && /^#[0-9a-f]{6}$/i.test(vars[key])) {
        picker.value = vars[key];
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
            buildThemeConfigCss(getTheme(), {
              ...getThemeOverrideState(),
              [key]: picker.value.toUpperCase(),
            }),
            'css'
          );
        }
      });
      textInput.addEventListener('input', () => {
        if (/^#[0-9a-f]{6}$/i.test(textInput.value.trim())) {
          picker.value = textInput.value.trim();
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
  window.addEventListener('portfolio:theme-change', onThemeChange);
  return () => window.removeEventListener('portfolio:theme-change', onThemeChange);
}

/**
 * Wires global theme toggles (navbar & status bar) and strictly READ-ONLY project code flip toggles.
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

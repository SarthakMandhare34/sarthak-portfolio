/**
 * @file bootSequence.js
 * @description Act 1 — VS Code build/run loading screen.
 * Displays sarthak.config.ts statically as-is (no typing or auto-editing)
 * while running an extended ~7.5s sequential build/compile animation with
 * terminal progress logs, a steady progress bar, and a live-updating status bar.
 */

import { PERSON, PROJECTS, SKILLS } from '../data/portfolio.js';
import { showInlineToast } from '../features/clipboard.js';
import { highlightCode } from './liveEditor.js';

const STORAGE_KEY = 'portfolio_booted';
const COMPILE_DURATION_MS = 6850;
const EXIT_START_MS = 7200;
const COMPLETE_MS = 7580;

const BUILD_STEPS = [
  { at: 0, pct: 4, status: 'Starting Vite build...', text: '> npm run build && npm run preview', variant: 'cmd' },
  { at: 450, pct: 12, status: 'Initializing bundler...', text: 'vite v8.3.5 building client environment for production...', variant: 'info' },
  { at: 1150, pct: 24, status: 'Transforming modules (1/22)...', text: 'transforming (1/22) src/main.js', variant: 'muted' },
  { at: 1900, pct: 38, status: 'Transforming modules (9/22)...', text: 'transforming (9/22) src/data/portfolio.js', variant: 'muted' },
  { at: 2700, pct: 52, status: 'Transforming modules (16/22)...', text: 'transforming (16/22) src/compiler/scrollCompiler.js', variant: 'muted' },
  { at: 3500, pct: 64, status: 'Modules transformed (22/22)', text: '✓ 22 modules transformed.', variant: 'success' },
  { at: 4200, pct: 74, status: 'Rendering chunks...', text: 'rendering chunks (2)...', variant: 'info' },
  { at: 4950, pct: 82, status: 'Computing gzip size...', text: 'computing gzip size...', variant: 'muted' },
  { at: 5450, pct: 86, status: 'Bundling dist/index.html...', text: 'dist/index.html           1.96 kB │ gzip:  0.73 kB', variant: 'muted' },
  { at: 5750, pct: 89, status: 'Bundling stylesheet...', text: 'dist/assets/index.css    59.97 kB │ gzip: 10.72 kB', variant: 'muted' },
  { at: 6050, pct: 92, status: 'Bundling JavaScript...', text: 'dist/assets/index.js     97.62 kB │ gzip: 23.00 kB', variant: 'muted' },
  { at: 6450, pct: 97, status: 'Build complete (6.45s)', text: '✓ built in 6.45s', variant: 'success' },
  { at: 6850, pct: 100, status: 'Ready — Launching UI...', text: '➜ Local: http://localhost:3000/ — mounting UI...', variant: 'accent' },
];

let bootRunId = 0;
let activeTimeouts = [];
let activeRafs = [];
let keydownBound = false;

function prefersReducedMotion() {
  try {
    return Boolean(
      window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  } catch {
    return false;
  }
}

function getOverlay() {
  return document.querySelector('[data-boot-overlay]');
}

function clearScheduledWork() {
  for (const id of activeTimeouts) {
    window.clearTimeout(id);
  }
  activeTimeouts = [];

  for (const id of activeRafs) {
    window.cancelAnimationFrame(id);
  }
  activeRafs = [];
}

function scheduleTimeout(fn, delayMs, runId) {
  const id = window.setTimeout(() => {
    if (runId !== bootRunId) return;
    fn();
  }, delayMs);
  activeTimeouts.push(id);
  return id;
}

function scheduleRaf(fn, runId) {
  const id = window.requestAnimationFrame((timestamp) => {
    if (runId !== bootRunId) return;
    fn(timestamp);
  });
  activeRafs.push(id);
  return id;
}

function buildConfigSource() {
  const coreStack = SKILLS.slice(0, 5)
    .flatMap((cat) => cat.items.slice(0, 2));
  const stackLine1 = coreStack.slice(0, 5).map((s) => JSON.stringify(s)).join(', ');
  const stackLine2 = coreStack.slice(5).map((s) => JSON.stringify(s)).join(', ');
  const projectNames = PROJECTS.map((p) => JSON.stringify(p.title)).join(', ');

  return [
    `// Sky Blue Portfolio Compiler`,
    `import { compilePortfolio } from '@sarthak/compiler';`,
    ``,
    `export const portfolioConfig = {`,
    `  name: ${JSON.stringify(PERSON.name)},`,
    `  role: ${JSON.stringify(PERSON.role)},`,
    `  location: ${JSON.stringify(PERSON.shortLocation)},`,
    `  coreStack: [`,
    `    ${stackLine1},`,
    `    ${stackLine2},`,
    `  ],`,
    `  projects: [${projectNames}],`,
    `};`,
    ``,
    `export default compilePortfolio(portfolioConfig);`,
  ].join('\n');
}

function buildLineNumbers(source) {
  const lineCount = Math.max(1, source.split('\n').length);
  const nums = [];
  for (let i = 1; i <= lineCount; i += 1) {
    nums.push(String(i));
  }
  return nums.join('\n');
}

function renderBootMarkup(overlay, source) {
  overlay.innerHTML = `
    <div class="boot-window" role="dialog" aria-modal="true" aria-label="Portfolio build sequence">
      <div class="boot-window__titlebar">
        <div class="boot-window__controls" aria-hidden="true">
          <span class="boot-window__dot boot-window__dot--red"></span>
          <span class="boot-window__dot boot-window__dot--yellow"></span>
          <span class="boot-window__dot boot-window__dot--green"></span>
        </div>
        <div class="boot-window__tabs">
          <div class="boot-window__tab is-active">
            <span class="boot-window__tab-badge" aria-hidden="true">TS</span>
            <span>sarthak.config.ts</span>
          </div>
        </div>
        <button type="button" class="boot-window__skip" data-boot-skip>
          Skip [ESC]
        </button>
      </div>
      <div class="boot-window__editor">
        <div class="boot-window__gutter" aria-hidden="true">${buildLineNumbers(source)}</div>
        <pre class="boot-window__code"><code data-boot-code>${highlightCode(source, 'ts')}</code></pre>
      </div>
      <div class="boot-window__progress" role="progressbar" aria-label="Build progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" data-boot-progressbar>
        <div class="boot-window__progress-fill" data-boot-progress-fill></div>
      </div>
      <div class="boot-window__terminal" data-boot-terminal aria-live="polite">
        <div class="boot-window__terminal-bar">
          <span>TERMINAL — vite build</span>
          <span class="boot-window__terminal-meta" data-boot-pct>0%</span>
        </div>
        <div class="boot-window__terminal-lines" data-boot-terminal-lines></div>
      </div>
      <div class="boot-window__statusbar">
        <span class="boot-window__status-left">
          <span class="boot-window__status-branch">main*</span>
          <span class="boot-window__spinner" data-boot-spinner aria-hidden="true"></span>
          <span data-boot-status-text>Preparing build environment...</span>
        </span>
        <span class="boot-window__status-right">UTF-8 &nbsp;·&nbsp; Vite v8.3.5</span>
      </div>
    </div>
  `;

  const skipBtn = overlay.querySelector('[data-boot-skip]');
  skipBtn?.addEventListener('click', () => {
    skipBoot();
  });
}

function appendTerminalLine(overlay, text, variant = 'default') {
  const container = overlay.querySelector('[data-boot-terminal-lines]');
  if (!container) return;

  const line = document.createElement('div');
  line.className = `boot-terminal-line boot-terminal-line--${variant}`;
  line.textContent = text;
  container.appendChild(line);

  // Keep latest output scrolled into view
  container.scrollTop = container.scrollHeight;
}

function updateBootStatus(overlay, statusText, isDone = false) {
  const statusEl = overlay.querySelector('[data-boot-status-text]');
  const spinnerEl = overlay.querySelector('[data-boot-spinner]');
  if (statusEl) statusEl.textContent = statusText;
  if (spinnerEl) {
    spinnerEl.classList.toggle('is-done', isDone);
  }
}

function updateBootProgress(overlay, pct) {
  const clamped = Math.max(0, Math.min(100, Math.round(pct)));
  const fillEl = overlay.querySelector('[data-boot-progress-fill]');
  const barEl = overlay.querySelector('[data-boot-progressbar]');
  const pctEl = overlay.querySelector('[data-boot-pct]');
  if (fillEl) fillEl.style.transform = `scaleX(${(clamped / 100).toFixed(4)})`;
  if (barEl) barEl.setAttribute('aria-valuenow', String(clamped));
  if (pctEl) pctEl.textContent = `${clamped}%`;
}

function completeBootOverlay() {
  const overlay = getOverlay();
  if (overlay) {
    overlay.classList.remove('is-exiting', 'is-open');
    overlay.hidden = true;
  }

  window.__PORTFOLIO_BOOT_ACTIVE__ = false;

  try {
    window.sessionStorage.setItem(STORAGE_KEY, 'true');
  } catch {
    // Ignore storage access restrictions
  }

  window.dispatchEvent(new CustomEvent('portfolio:boot-complete'));
}

export function skipBoot() {
  bootRunId += 1;
  clearScheduledWork();
  completeBootOverlay();
}

function runBootAnimation() {
  const overlay = getOverlay();
  if (!overlay) {
    completeBootOverlay();
    return;
  }

  bootRunId += 1;
  const runId = bootRunId;
  clearScheduledWork();

  window.__PORTFOLIO_BOOT_ACTIVE__ = true;
  const source = buildConfigSource();
  renderBootMarkup(overlay, source);
  overlay.classList.remove('is-exiting');
  overlay.classList.add('is-open');
  overlay.hidden = false;

  // Steadily advance progress bar from 0% to 100% across COMPILE_DURATION_MS
  let startTs = null;
  const stepProgress = (timestamp) => {
    if (runId !== bootRunId) return;
    if (startTs === null) startTs = timestamp;
    const elapsed = timestamp - startTs;
    const progress = Math.min(1, elapsed / COMPILE_DURATION_MS);
    updateBootProgress(overlay, progress * 100);
    if (progress < 1) {
      scheduleRaf(stepProgress, runId);
    }
  };
  scheduleRaf(stepProgress, runId);

  // Stream sequential build/compile logs and live status bar updates
  BUILD_STEPS.forEach((step, idx) => {
    scheduleTimeout(() => {
      appendTerminalLine(overlay, step.text, step.variant);
      updateBootStatus(overlay, step.status, idx >= BUILD_STEPS.length - 1);
    }, step.at, runId);
  });

  scheduleTimeout(() => {
    overlay.classList.add('is-exiting');
  }, EXIT_START_MS, runId);

  scheduleTimeout(() => {
    completeBootOverlay();
  }, COMPLETE_MS, runId);
}

function bindGlobalEscape() {
  if (keydownBound) return;
  keydownBound = true;

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;

    const overlay = getOverlay();
    if (!overlay || overlay.hidden) return;

    const pdfOpen = Boolean(document.querySelector('[data-pdf-modal].is-open'));
    const paletteOpen = Boolean(
      document.querySelector('[data-cmd-palette]:not([hidden])')
    );

    if (pdfOpen || paletteOpen) return;

    event.preventDefault();
    skipBoot();
  });
}

export function initBootSequence() {
  bindGlobalEscape();

  let alreadyBooted = false;
  try {
    alreadyBooted = window.sessionStorage.getItem(STORAGE_KEY) === 'true';
  } catch {
    alreadyBooted = false;
  }

  if (alreadyBooted || prefersReducedMotion()) {
    completeBootOverlay();
    return;
  }

  runBootAnimation();
}

export function replayBootSequence() {
  bindGlobalEscape();

  if (prefersReducedMotion()) {
    window.scrollTo(0, 0);
    completeBootOverlay();
    showInlineToast('Build compiled (reduced motion)');
    return;
  }

  window.scrollTo({ top: 0, behavior: 'auto' });
  runBootAnimation();
}

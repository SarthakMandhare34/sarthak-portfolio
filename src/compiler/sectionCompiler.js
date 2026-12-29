/**
 * @file sectionCompiler.js
 * @description Real-time DOM/template section compiler engine.
 * Measures genuine synchronous compile verification via performance.now() before
 * executing a crisp ~180ms .code-line.is-executing visual sweep (skipped under
 * prefers-reduced-motion), then reveals the compiled UI and allows toggling
 * back to read-only source via </> View Source.
 */

const SWEEP_DURATION_MS = 180;

const compileStats = {
  totalMs: 0,
  totalNodes: 0,
  totalCssRules: 0,
  compiledSections: new Map(), // sectionId -> { id, ms, nodes, codeLines, compiledAt }
};

const inFlightCompiles = new Map(); // sectionId -> Promise
const runTokens = new Map(); // sectionId -> number
let nextToken = 1;
let actionListenerBound = false;

function countActiveCssRules() {
  let rules = 0;
  for (const sheet of document.styleSheets) {
    try {
      rules += sheet.cssRules ? sheet.cssRules.length : 0;
    } catch {
      // Cross-origin stylesheet (e.g. Google Fonts) — skip safely
    }
  }
  return rules;
}

function getTotalModulesCount() {
  return document.querySelectorAll('[data-compile-section]').length || 4;
}

function sumCompiledSectionMs() {
  let total = 0;
  for (const record of compileStats.compiledSections.values()) {
    total += Number(record.ms || 0);
  }
  return Number(Math.max(0.01, total).toFixed(2));
}

function updateSectionActionUi(sectionEl, state, record = null) {
  const id = sectionEl.id || sectionEl.dataset.compileSection || 'section';
  const pill = sectionEl.querySelector('[data-compile-pill]');
  const actionBtn = sectionEl.querySelector('[data-section-action]');

  if (pill) {
    pill.classList.toggle('is-compiling', state === 'compiling');
    pill.classList.toggle('is-compiled', state === 'compiled');
    pill.classList.toggle('is-source', state === 'source');
  }

  if (state === 'compiling') {
    if (pill) {
      pill.textContent = 'Compiling...';
    }
    if (actionBtn) {
      actionBtn.textContent = 'Compiling...';
      actionBtn.disabled = true;
      actionBtn.setAttribute('aria-busy', 'true');
    }
    return;
  }

  if (state === 'compiled') {
    const msText = record ? `${Number(record.ms).toFixed(2)}ms` : '';
    if (pill) {
      pill.textContent = msText ? `✓ Compiled · ${msText}` : '✓ Compiled';
    }
    if (actionBtn) {
      actionBtn.disabled = false;
      actionBtn.removeAttribute('aria-busy');
      actionBtn.textContent = '</> View Source';
      actionBtn.setAttribute('aria-label', `View read-only source for ${id}`);
    }
    return;
  }

  if (state === 'source') {
    if (pill) {
      pill.textContent = 'Inspecting · Read-Only';
    }
    if (actionBtn) {
      actionBtn.disabled = false;
      actionBtn.removeAttribute('aria-busy');
      actionBtn.textContent = 'View Compiled UI';
      actionBtn.setAttribute('aria-label', `View compiled UI for ${id}`);
    }
    return;
  }

  // raw
  if (pill) {
    pill.textContent = 'Uncompiled · Read-Only';
  }
  if (actionBtn) {
    actionBtn.disabled = false;
    actionBtn.removeAttribute('aria-busy');
    actionBtn.textContent = 'Run / Compile';
    actionBtn.setAttribute('aria-label', `Run and compile ${id}`);
  }
}

function clearExecutingLines(codeLines) {
  for (const line of codeLines) {
    line.classList.remove('is-executing');
  }
}

function runCodeLineSweep(sectionEl, codeLines, token, id) {
  const reducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reducedMotion || codeLines.length === 0) {
    clearExecutingLines(codeLines);
    return Promise.resolve(runTokens.get(id) === token);
  }

  return new Promise((resolve) => {
    const start = performance.now();
    let activeIdx = -1;
    let settled = false;
    let fallbackTimer = null;

    const finish = (completed) => {
      if (settled) return;
      settled = true;
      if (fallbackTimer !== null) {
        window.clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
      clearExecutingLines(codeLines);
      resolve(completed);
    };

    const step = (now) => {
      if (settled) return;
      if (runTokens.get(id) !== token || !sectionEl.isConnected) {
        finish(false);
        return;
      }

      const progress = Math.min(1, (now - start) / SWEEP_DURATION_MS);
      const nextIdx = Math.min(
        codeLines.length - 1,
        Math.floor(progress * codeLines.length)
      );

      if (nextIdx !== activeIdx) {
        if (activeIdx >= 0 && codeLines[activeIdx]) {
          codeLines[activeIdx].classList.remove('is-executing');
        }
        if (codeLines[nextIdx]) {
          codeLines[nextIdx].classList.add('is-executing');
        }
        activeIdx = nextIdx;
      }

      if (progress >= 1) {
        finish(true);
        return;
      }

      window.requestAnimationFrame(step);
    };

    // Safety timeout in case rAF is throttled in an unfocused tab
    fallbackTimer = window.setTimeout(() => {
      finish(runTokens.get(id) === token && sectionEl.isConnected);
    }, SWEEP_DURATION_MS + 60);

    window.requestAnimationFrame(step);
  });
}

/**
 * Compiles a single section element in real time.
 * Measures genuine synchronous DOM/template verification before the visual line sweep.
 */
export function compileSection(sectionEl, { force = false } = {}) {
  if (!sectionEl) return Promise.resolve(null);

  const id = sectionEl.id || sectionEl.dataset.compileSection || 'section';
  const state = sectionEl.dataset.compileState || 'raw';

  if (!force && state === 'compiling' && inFlightCompiles.has(id)) {
    return inFlightCompiles.get(id);
  }

  if (!force && (state === 'compiled' || state === 'source')) {
    return Promise.resolve(compileStats.compiledSections.get(id) || null);
  }

  const token = nextToken++;
  runTokens.set(id, token);

  const task = (async () => {
    sectionEl.dataset.compileState = 'compiling';
    sectionEl.classList.add('is-compiling');
    updateSectionActionUi(sectionEl, 'compiling');

    // Measure genuine synchronous compile/DOM verification work before visual sweep
    const t0 = performance.now();
    const sourceContainer = sectionEl.querySelector('[data-compile-source]');
    const compiledBody = sectionEl.querySelector('[data-compile-compiled]') || sectionEl;
    const codeLines = sourceContainer
      ? Array.from(sourceContainer.querySelectorAll('.code-line'))
      : [];
    const compiledNodes = compiledBody.querySelectorAll('*');
    const cssRules = countActiveCssRules();
    // Verify compiled container style & template readiness
    if (typeof window.getComputedStyle === 'function') {
      void window.getComputedStyle(compiledBody).display;
    }
    const t1 = performance.now();

    const ms = Number(Math.max(0.01, t1 - t0).toFixed(2));
    const nodes = compiledNodes.length;

    const completed = await runCodeLineSweep(sectionEl, codeLines, token, id);
    if (!completed || runTokens.get(id) !== token) {
      return compileStats.compiledSections.get(id) || null;
    }

    sectionEl.dataset.compileState = 'compiled';
    sectionEl.classList.remove('is-compiling');

    const record = {
      id,
      ms,
      nodes,
      codeLines: codeLines.length,
      compiledAt: Date.now(),
    };

    compileStats.compiledSections.set(id, record);
    compileStats.totalNodes = document.querySelectorAll('*').length;
    compileStats.totalCssRules = cssRules;
    compileStats.totalMs = sumCompiledSectionMs();

    updateSectionActionUi(sectionEl, 'compiled', record);

    const compiledCount = getActiveCompiledCount();
    const totalModules = getTotalModulesCount();

    window.dispatchEvent(
      new CustomEvent('portfolio:section-compiled', {
        detail: {
          id,
          ms,
          nodes,
          compiledCount,
          totalModules,
        },
      })
    );

    window.dispatchEvent(
      new CustomEvent('portfolio:compiled', {
        detail: getCompileStats(),
      })
    );

    return record;
  })();

  inFlightCompiles.set(id, task);
  task.finally(() => {
    if (inFlightCompiles.get(id) === task) {
      inFlightCompiles.delete(id);
    }
  });

  return task;
}

/**
 * Toggles a compiled section between its finished UI and read-only source view.
 */
export function toggleSectionSource(sectionEl) {
  if (!sectionEl) return null;
  const id = sectionEl.id || sectionEl.dataset.compileSection || 'section';
  const state = sectionEl.dataset.compileState || 'raw';

  if (state === 'compiling') return state;

  if (state === 'raw') {
    return compileSection(sectionEl);
  }

  if (state === 'compiled') {
    sectionEl.dataset.compileState = 'source';
    updateSectionActionUi(sectionEl, 'source');
    return 'source';
  }

  if (state === 'source') {
    sectionEl.dataset.compileState = 'compiled';
    const record = compileStats.compiledSections.get(id) || null;
    updateSectionActionUi(sectionEl, 'compiled', record);
    return 'compiled';
  }

  return state;
}

/**
 * Compiles all remaining uncompiled ('raw') sections without overwriting 'compiled' or 'source'.
 */
export function compileAllSectionsNow() {
  const sections = Array.from(document.querySelectorAll('[data-compile-section]'));
  const pending = sections
    .filter((sec) => (sec.dataset.compileState || 'raw') === 'raw')
    .map((sec) => compileSection(sec));
  return Promise.all(pending);
}

/**
 * Measures initial full-app mount & style compilation using real DOM/CSS metrics.
 */
export function runInitialCompilePass(rootEl, renderStartMs = performance.now()) {
  const nodes = rootEl
    ? rootEl.querySelectorAll('*').length
    : document.querySelectorAll('*').length;
  const cssRules = countActiveCssRules();

  compileStats.totalNodes = nodes;
  compileStats.totalCssRules = cssRules;

  const overviewEl = document.getElementById('overview');
  if (overviewEl && (overviewEl.dataset.compileState || 'raw') === 'raw') {
    compileSection(overviewEl);
  }

  compileStats.totalMs =
    compileStats.compiledSections.size > 0
      ? sumCompiledSectionMs()
      : Number(Math.max(0.01, performance.now() - renderStartMs).toFixed(2));

  const snapshot = getCompileStats();
  window.dispatchEvent(
    new CustomEvent('portfolio:compiled', { detail: snapshot })
  );
  return snapshot;
}

/**
 * Performs a real re-measurement & re-compile pass across all sections.
 */
export async function recompileAllSections() {
  const sections = Array.from(document.querySelectorAll('[data-compile-section]'));
  await Promise.all(sections.map((sec) => compileSection(sec, { force: true })));

  compileStats.totalNodes = document.querySelectorAll('*').length;
  compileStats.totalCssRules = countActiveCssRules();
  compileStats.totalMs = sumCompiledSectionMs();

  const snapshot = getCompileStats();
  window.dispatchEvent(
    new CustomEvent('portfolio:compiled', { detail: snapshot })
  );
  return snapshot;
}

export function getActiveCompiledCount() {
  const sections = document.querySelectorAll('[data-compile-section]');
  if (sections.length === 0) {
    return compileStats.compiledSections.size;
  }
  let count = 0;
  sections.forEach((sec) => {
    const id = sec.id || sec.dataset.compileSection;
    const state = sec.dataset.compileState;
    if (
      state === 'compiled' ||
      state === 'source' ||
      compileStats.compiledSections.has(id)
    ) {
      count += 1;
    }
  });
  return count;
}

export function getCompileStats() {
  return {
    totalMs: compileStats.totalMs,
    totalNodes: compileStats.totalNodes,
    totalCssRules: compileStats.totalCssRules,
    compiledCount: getActiveCompiledCount(),
    totalModules: getTotalModulesCount(),
    sections: Object.fromEntries(compileStats.compiledSections),
  };
}

/**
 * Owns the single delegated click listener for [data-section-action] controls.
 */
export function initSectionCompiler() {
  if (actionListenerBound) return;
  actionListenerBound = true;

  document.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-section-action]');
    if (!btn) return;

    const sectionEl = btn.closest('[data-compile-section]');
    if (!sectionEl) return;

    const state = sectionEl.dataset.compileState || 'raw';
    if (state === 'compiling') return;

    if (state === 'raw') {
      compileSection(sectionEl);
      return;
    }

    if (state === 'compiled' || state === 'source') {
      toggleSectionSource(sectionEl);
    }
  });
}

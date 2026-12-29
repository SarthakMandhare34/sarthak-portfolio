/**
 * @file networkLoader.js
 * @description Real-time browser network & asset readiness monitor for #boot-loader.
 * Flushes buffered PerformanceObserver entries from index.html without duplicates,
 * continues observing incoming resources until critical assets settle,
 * and awaits document.fonts.ready, portrait img.decode(), and window.load.
 */

function formatResourceName(rawName) {
  try {
    const u = new URL(rawName, window.location.href);
    if (u.origin === window.location.origin) {
      return u.pathname || rawName;
    }
    return `${u.hostname}${u.pathname}`;
  } catch {
    return String(rawName || 'resource');
  }
}

function getExistingDomKeys(logEl) {
  const keys = new Set();
  if (!logEl) return keys;
  logEl.querySelectorAll('[data-res-key]').forEach((node) => {
    const k = node.getAttribute('data-res-key');
    if (k) keys.add(k);
  });
  return keys;
}

function appendLogRow(logEl, domKeys, { key, label, meta, isMilestone = false }) {
  if (!logEl || !key || domKeys.has(key)) return;
  domKeys.add(key);

  const li = document.createElement('li');
  li.className = isMilestone
    ? 'boot-loader__item boot-loader__item--milestone'
    : 'boot-loader__item';
  li.setAttribute('data-res-key', key);
  if (isMilestone) {
    li.setAttribute('data-loader-milestone', 'true');
  }

  const nameSpan = document.createElement('span');
  nameSpan.className = 'boot-loader__item-name';
  nameSpan.textContent = label;

  const metaSpan = document.createElement('span');
  metaSpan.className = 'boot-loader__item-meta';
  metaSpan.textContent = meta;

  li.appendChild(nameSpan);
  li.appendChild(metaSpan);
  logEl.appendChild(li);
  logEl.scrollTop = logEl.scrollHeight;
}

async function waitForFontsReady() {
  const start = performance.now();
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Safe fallback if font loading rejects
    }
  }
  const elapsed = Math.max(0.1, performance.now() - start);
  return { ms: Number(elapsed.toFixed(1)), ok: true };
}

async function waitForPortraitDecode() {
  const start = performance.now();
  const img = document.querySelector('img.portrait-card__img');
  if (!img) {
    return { ms: 0, status: 'skipped' };
  }

  if (!img.complete) {
    await new Promise((resolve) => {
      const finish = () => {
        img.removeEventListener('load', finish);
        img.removeEventListener('error', finish);
        resolve();
      };
      img.addEventListener('load', finish, { once: true });
      img.addEventListener('error', finish, { once: true });
    });
  }

  if (img.naturalWidth > 0 && typeof img.decode === 'function') {
    try {
      await img.decode();
      const elapsed = Math.max(0.1, performance.now() - start);
      return { ms: Number(elapsed.toFixed(1)), status: 'decoded' };
    } catch {
      const elapsed = Math.max(0.1, performance.now() - start);
      return { ms: Number(elapsed.toFixed(1)), status: 'skipped' };
    }
  }

  const elapsed = Math.max(0.1, performance.now() - start);
  return { ms: Number(elapsed.toFixed(1)), status: 'skipped' };
}

async function waitForWindowLoad() {
  const start = performance.now();
  if (document.readyState !== 'complete') {
    await new Promise((resolve) => {
      window.addEventListener('load', resolve, { once: true });
    });
  }
  const elapsed = Math.max(0.1, performance.now() - start);
  return { ms: Number(elapsed.toFixed(1)), ok: true };
}

function hideBootLoader(loaderEl) {
  if (!loaderEl) return Promise.resolve();

  const reducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reducedMotion) {
    loaderEl.hidden = true;
    loaderEl.setAttribute('aria-hidden', 'true');
    return Promise.resolve();
  }

  return new Promise((resolve) => {
    let settled = false;
    const finalize = () => {
      if (settled) return;
      settled = true;
      loaderEl.removeEventListener('transitionend', onTransitionEnd);
      loaderEl.hidden = true;
      loaderEl.setAttribute('aria-hidden', 'true');
      resolve();
    };
    const onTransitionEnd = (event) => {
      if (event.target === loaderEl) finalize();
    };

    loaderEl.addEventListener('transitionend', onTransitionEnd);
    loaderEl.classList.add('is-exiting');
    window.setTimeout(finalize, 220);
  });
}

/**
 * Connects to the inline #boot-loader in index.html, flushes buffered resource entries,
 * observes live resources, awaits critical browser readiness signals, and calls onReady.
 */
export async function initNetworkLoader({ onReady } = {}) {
  const bootStart =
    typeof window.__PORTFOLIO_BOOT_START__ === 'number'
      ? window.__PORTFOLIO_BOOT_START__
      : performance.now();

  const buffer = Array.isArray(window.__PORTFOLIO_NET_BUFFER__)
    ? window.__PORTFOLIO_NET_BUFFER__
    : (window.__PORTFOLIO_NET_BUFFER__ = []);

  const loggedKeys =
    window.__PORTFOLIO_LOGGED_KEYS__ instanceof Set
      ? window.__PORTFOLIO_LOGGED_KEYS__
      : (window.__PORTFOLIO_LOGGED_KEYS__ = new Set());

  const loaderEl = document.getElementById('boot-loader');
  const logEl =
    document.getElementById('boot-loader-log') ||
    document.querySelector('[data-loader-log]');
  const statusEl =
    loaderEl?.querySelector('[data-loader-status]') ||
    document.querySelector('[data-loader-status]');
  const metricsEl =
    document.getElementById('boot-loader-metrics') ||
    document.querySelector('[data-loader-metrics]');

  const domKeys = getExistingDomKeys(logEl);
  let resourceCount = buffer.length;

  const updateMetrics = () => {
    if (!metricsEl) return;
    const elapsed = Math.max(0.1, performance.now() - bootStart).toFixed(1);
    const unit = resourceCount === 1 ? 'resource' : 'resources';
    metricsEl.textContent = `${resourceCount} ${unit} · ${elapsed}ms`;
  };

  const logBufferedItem = (item) => {
    if (!item || !item.name) return;
    const resKey = item.resKey || `${item.name}:${Math.round(item.startTime || 0)}`;
    loggedKeys.add(resKey);
    if (!domKeys.has(resKey)) {
      appendLogRow(logEl, domKeys, {
        key: resKey,
        label: `[${item.initiatorType || 'resource'}] ${formatResourceName(item.name)}`,
        meta: item.duration > 0 ? `${Number(item.duration).toFixed(1)}ms` : 'cached',
      });
    }
  };

  const recordResourceEntry = (entry) => {
    if (!entry || !entry.name) return;
    const resKey = `${entry.name}:${Math.round(entry.startTime || 0)}`;
    if (loggedKeys.has(resKey) || domKeys.has(resKey)) {
      loggedKeys.add(resKey);
      return;
    }

    loggedKeys.add(resKey);
    const item = {
      resKey,
      name: entry.name,
      initiatorType: entry.initiatorType || 'resource',
      duration: typeof entry.duration === 'number' ? entry.duration : 0,
      transferSize: typeof entry.transferSize === 'number' ? entry.transferSize : 0,
      startTime: typeof entry.startTime === 'number' ? entry.startTime : 0,
    };
    buffer.push(item);
    resourceCount = buffer.length;

    appendLogRow(logEl, domKeys, {
      key: resKey,
      label: `[${item.initiatorType}] ${formatResourceName(item.name)}`,
      meta: item.duration > 0 ? `${item.duration.toFixed(1)}ms` : 'cached',
    });
    updateMetrics();
  };

  // 1. Flush any buffered items from inline script that are not yet in DOM
  for (const item of buffer) {
    logBufferedItem(item);
  }

  // 2. Flush any performance resource entries not yet logged
  if (typeof performance !== 'undefined' && typeof performance.getEntriesByType === 'function') {
    for (const entry of performance.getEntriesByType('resource')) {
      recordResourceEntry(entry);
    }
  }
  resourceCount = buffer.length;
  updateMetrics();

  // 3. Hand off PerformanceObserver cleanly from inline boot observer to module observer
  if (window.__PORTFOLIO_BOOT_OBSERVER__ && typeof window.__PORTFOLIO_BOOT_OBSERVER__.disconnect === 'function') {
    try {
      window.__PORTFOLIO_BOOT_OBSERVER__.disconnect();
    } catch {
      // Ignore disconnect errors
    }
    window.__PORTFOLIO_BOOT_OBSERVER__ = null;
  }

  let observer = null;
  if (typeof PerformanceObserver !== 'undefined') {
    try {
      observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          recordResourceEntry(entry);
        }
      });
      observer.observe({ type: 'resource', buffered: true });
    } catch {
      observer = null;
    }
  }

  // 4. Await real browser signals in parallel, logging each milestone as it resolves
  const fontsPromise = waitForFontsReady().then((res) => {
    appendLogRow(logEl, domKeys, {
      key: 'milestone:fonts.ready',
      label: '[ready] document.fonts.ready',
      meta: `${res.ms.toFixed(1)}ms`,
      isMilestone: true,
    });
    return res;
  });

  const portraitPromise = waitForPortraitDecode().then((res) => {
    appendLogRow(logEl, domKeys, {
      key: 'milestone:portrait.decode',
      label: '[ready] portrait.decode()',
      meta: res.status === 'decoded' ? `${res.ms.toFixed(1)}ms` : 'skipped',
      isMilestone: true,
    });
    return res;
  });

  const windowLoadPromise = waitForWindowLoad().then((res) => {
    appendLogRow(logEl, domKeys, {
      key: 'milestone:window.load',
      label: '[ready] window.load',
      meta: `${res.ms.toFixed(1)}ms`,
      isMilestone: true,
    });
    return res;
  });

  await Promise.all([fontsPromise, portraitPromise, windowLoadPromise]);

  // 5. Disconnect observer once all critical signals have completed
  if (observer) {
    try {
      observer.disconnect();
    } catch {
      // Ignore disconnect errors
    }
    observer = null;
  }

  const totalMs = Number(Math.max(0.1, performance.now() - bootStart).toFixed(1));
  resourceCount = buffer.length;

  if (statusEl) {
    statusEl.textContent = 'ready';
    statusEl.classList.add('is-ready');
  }
  if (metricsEl) {
    const unit = resourceCount === 1 ? 'resource' : 'resources';
    metricsEl.textContent = `${resourceCount} ${unit} · ${totalMs}ms`;
  }

  await hideBootLoader(loaderEl);

  const summary = { totalMs, resourceCount };
  if (typeof onReady === 'function') {
    await onReady(summary);
  }
  return summary;
}

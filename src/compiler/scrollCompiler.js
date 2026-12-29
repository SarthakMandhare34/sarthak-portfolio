/**
 * @file scrollCompiler.js
 * @description Scroll-driven section compiler & active-section tracker.
 * Combines IntersectionObserver with a requestAnimationFrame scroll/resize
 * position fallback (rect.top <= window.innerHeight * 0.92) so fast scrolling
 * never skips a section. Strictly respects existing 'compiling', 'compiled',
 * and user-toggled 'source' states—only auto-compiles sections in 'raw' state.
 */

import { SECTION_CODE_META } from './liveEditor.js';
import { compileSection } from './sectionCompiler.js';

const SECTION_ORDER = ['overview', 'projects', 'experience', 'contact'];

let sectionObserver = null;
let compileObserver = null;
let activeSectionId = 'overview';
let scrollRaf = null;
let listenersBound = false;
let navLockUntil = 0;
let navJumpToken = 0;
let activeNavJumps = 0;

function getAllTrackedSections() {
  return SECTION_ORDER.map((id) => document.getElementById(id)).filter(Boolean);
}

function autoCompileIfRaw(sectionEl) {
  if (!sectionEl || sectionEl.dataset.compileState !== 'raw') return;
  compileSection(sectionEl);
  compileObserver?.unobserve(sectionEl);
}

function setActiveSection(nextId) {
  if (!nextId || !SECTION_CODE_META[nextId] || nextId === activeSectionId) return;
  activeSectionId = nextId;

  document.querySelectorAll('[data-nav-link]').forEach((link) => {
    const href = link.getAttribute('href') || '';
    const isActive = href === `#${nextId}`;
    link.classList.toggle('is-active', isActive);
    if (isActive) {
      link.setAttribute('aria-current', 'true');
    } else {
      link.removeAttribute('aria-current');
    }
  });

  const meta = SECTION_CODE_META[nextId];
  window.dispatchEvent(
    new CustomEvent('portfolio:active-section-change', {
      detail: {
        sectionId: nextId,
        fileName: meta.fileName,
        breadcrumb: meta.breadcrumb,
      },
    })
  );
}

export function setActiveSectionById(sectionId, { lockMs = 0 } = {}) {
  if (!SECTION_CODE_META[sectionId]) return;
  if (lockMs > 0) {
    navLockUntil = performance.now() + lockMs;
  }
  const el = document.getElementById(sectionId);
  if (el) {
    autoCompileIfRaw(el);
  }
  setActiveSection(sectionId);
}

function checkRawSectionsInViewport() {
  if (activeNavJumps > 0) return;
  const viewportH = window.innerHeight || 900;
  const triggerY = viewportH * 0.92;

  document.querySelectorAll('[data-compile-section]').forEach((sec) => {
    if (sec.dataset.compileState !== 'raw') return;
    const rect = sec.getBoundingClientRect();
    if ((rect.height > 0 || rect.width > 0) && rect.top <= triggerY) {
      autoCompileIfRaw(sec);
    }
  });
}

function detectActiveSectionByCenter() {
  checkRawSectionsInViewport();

  if (performance.now() < navLockUntil) return;

  const sections = getAllTrackedSections();
  if (sections.length === 0) return;

  const viewportH = window.innerHeight || 900;
  const targetY = viewportH * 0.38;

  if ((window.scrollY || 0) < 120) {
    autoCompileIfRaw(sections[0]);
    setActiveSection(sections[0].id);
    return;
  }

  const docH = document.documentElement.scrollHeight;
  if ((window.scrollY || 0) + viewportH >= docH - 60) {
    const lastEl = sections[sections.length - 1];
    autoCompileIfRaw(lastEl);
    setActiveSection(lastEl.id);
    return;
  }

  let bestId = activeSectionId;
  let bestDistance = Infinity;

  for (const el of sections) {
    const rect = el.getBoundingClientRect();
    if (rect.top <= targetY && rect.bottom >= targetY) {
      bestId = el.id;
      break;
    }
    const center = rect.top + rect.height / 2;
    const distance = Math.abs(center - targetY);
    if (distance < bestDistance) {
      bestDistance = distance;
      bestId = el.id;
    }
  }

  const activeEl = document.getElementById(bestId);
  if (activeEl) {
    autoCompileIfRaw(activeEl);
  }
  setActiveSection(bestId);
}

function scheduleActiveCheck() {
  if (scrollRaf !== null) return;
  scrollRaf = window.requestAnimationFrame(() => {
    scrollRaf = null;
    detectActiveSectionByCenter();
  });
}

function setupCompileObserver() {
  const compilables = document.querySelectorAll('[data-compile-section]');
  if (compilables.length === 0) return;

  if (typeof IntersectionObserver === 'undefined') {
    compilables.forEach((sec) => autoCompileIfRaw(sec));
    return;
  }

  if (compileObserver) compileObserver.disconnect();

  compileObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          autoCompileIfRaw(entry.target);
        }
      }
    },
    { threshold: [0.02, 0.12], rootMargin: '0px 0px -8% 0px' }
  );

  compilables.forEach((sec) => {
    if (sec.dataset.compileState === 'raw') {
      compileObserver.observe(sec);
    }
  });
}

function setupActiveSectionObserver() {
  const sections = getAllTrackedSections();
  if (sections.length === 0) return;

  if (typeof IntersectionObserver !== 'undefined') {
    if (sectionObserver) sectionObserver.disconnect();

    sectionObserver = new IntersectionObserver(
      () => {
        scheduleActiveCheck();
      },
      {
        rootMargin: '-28% 0px -42% 0px',
        threshold: [0, 0.25, 0.5, 0.75],
      }
    );

    sections.forEach((sec) => sectionObserver.observe(sec));
  }

  detectActiveSectionByCenter();
}

export function getActiveSection() {
  return activeSectionId;
}

export function compileAllSectionsNow() {
  const pending = [];
  document.querySelectorAll('[data-compile-section]').forEach((sec) => {
    if (sec.dataset.compileState === 'raw') {
      pending.push(compileSection(sec));
      compileObserver?.unobserve(sec);
    }
  });
  return Promise.all(pending);
}

export function initScrollCompiler() {
  setupCompileObserver();
  setupActiveSectionObserver();

  const meta = SECTION_CODE_META[activeSectionId];
  if (meta) {
    window.dispatchEvent(
      new CustomEvent('portfolio:active-section-change', {
        detail: {
          sectionId: activeSectionId,
          fileName: meta.fileName,
          breadcrumb: meta.breadcrumb,
        },
      })
    );
  }

  if (!listenersBound) {
    listenersBound = true;

    window.addEventListener('scroll', scheduleActiveCheck, { passive: true });
    window.addEventListener('resize', scheduleActiveCheck, { passive: true });

    const unlockNavScroll = () => {
      navLockUntil = 0;
      navJumpToken += 1;
    };
    window.addEventListener('wheel', unlockNavScroll, { passive: true });
    window.addEventListener('touchstart', unlockNavScroll, { passive: true });
    window.addEventListener('pointerdown', unlockNavScroll, { passive: true });

    document.addEventListener('click', async (event) => {
      const link = event.target.closest('[data-nav-link]');
      if (!link) return;
      if (
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const href = link.getAttribute('href') || '';
      if (!href.startsWith('#')) return;
      const targetId = href.slice(1);
      if (!SECTION_CODE_META[targetId]) return;

      event.preventDefault();
      if (window.location.hash !== `#${targetId}`) {
        try {
          window.history.replaceState(null, '', `#${targetId}`);
        } catch {
          // Ignore history restrictions
        }
      }

      const myJumpToken = ++navJumpToken;
      setActiveSectionById(targetId, { lockMs: 1200 });

      const targetEl = document.getElementById(targetId);
      const allSections = Array.from(document.querySelectorAll('[data-compile-section]'));
      const targetIdx = targetEl ? allSections.indexOf(targetEl) : -1;
      const sectionsUpToTarget =
        targetIdx >= 0
          ? allSections.slice(0, targetIdx + 1)
          : targetEl
            ? [targetEl]
            : [];

      const pendingCompiles = [];
      for (const sec of sectionsUpToTarget) {
        const state = sec.dataset.compileState || 'raw';
        if (state === 'raw' || state === 'compiling') {
          compileObserver?.unobserve(sec);
          pendingCompiles.push(compileSection(sec));
        }
      }

      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'auto', block: 'start' });
      }

      if (pendingCompiles.length > 0) {
        activeNavJumps += 1;
        try {
          await Promise.all(pendingCompiles);
        } finally {
          activeNavJumps = Math.max(0, activeNavJumps - 1);
        }
        if (myJumpToken !== navJumpToken) return;
        if (targetEl) {
          targetEl.scrollIntoView({ behavior: 'auto', block: 'start' });
        }
        setActiveSectionById(targetId, { lockMs: 500 });
        checkRawSectionsInViewport();
      }
    });

    window.addEventListener('portfolio:section-compiled', () => {
      scheduleActiveCheck();
    });
  }
}

/**
 * @file scrollCompiler.js
 * @description Scroll-synced compiler & active section tracker.
 *
 * 1) Compiles each section from raw blueprint → rendered UI as it enters view
 *    (respects prefers-reduced-motion: reduce).
 * 2) Reliably tracks the active visible section as the user scrolls UP or DOWN
 *    in BOTH Design mode (window scroll) AND Split IDE mode (preview pane scroll),
 *    dispatching `portfolio:active-section-change` so the code panel, active tab,
 *    navbar links, and bottom status bar breadcrumb stay continuously in sync.
 */

import { SECTION_CODE_META } from './liveEditor.js';

const SECTION_ORDER = ['hero', 'projects', 'credentials', 'contact'];
const COMPILE_DURATION_MS = 420;

let sectionObserver = null;
let compileObserver = null;
let activeSectionId = 'hero';
let scrollRaf = null;
let listenersBound = false;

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

function getAllTrackedSections() {
  return SECTION_ORDER.map((id) => document.getElementById(id)).filter(Boolean);
}

function markSectionCompiled(section, { animate = true } = {}) {
  if (!section || section.dataset.compileState === 'compiled') return;

  const pill = section.querySelector('[data-compile-pill]');
  if (!animate) {
    section.dataset.compileState = 'compiled';
    section.classList.remove('is-compiling');
    if (pill) {
      pill.classList.add('is-compiled');
      pill.textContent = '✓ Compiled';
    }
    return;
  }

  section.classList.add('is-compiling');
  window.setTimeout(() => {
    section.dataset.compileState = 'compiled';
    section.classList.remove('is-compiling');
    if (pill) {
      pill.classList.add('is-compiled');
      pill.textContent = '✓ HMR compiled';
    }
  }, COMPILE_DURATION_MS);
}

function setActiveSection(nextId) {
  if (!nextId || !SECTION_CODE_META[nextId] || nextId === activeSectionId) return;
  activeSectionId = nextId;

  // Highlight active nav link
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

function detectActiveSectionByCenter() {
  const sections = getAllTrackedSections();
  if (sections.length === 0) return;

  const viewportH = window.innerHeight || 900;
  const targetY = viewportH * 0.38;

  // If near top of page, always hero
  if ((window.scrollY || 0) < 120) {
    setActiveSection(sections[0].id);
    return;
  }

  // If near bottom of page, always contact
  const docH = document.documentElement.scrollHeight;
  if ((window.scrollY || 0) + viewportH >= docH - 60) {
    setActiveSection(sections[sections.length - 1].id);
    return;
  }

  let bestId = activeSectionId;
  let bestDistance = Infinity;

  for (const el of sections) {
    const rect = el.getBoundingClientRect();
    // Section spans across target line -> immediate winner
    if (rect.top <= targetY && rect.bottom >= targetY) {
      bestId = el.id;
      bestDistance = 0;
      break;
    }
    const center = rect.top + rect.height / 2;
    const distance = Math.abs(center - targetY);
    if (distance < bestDistance) {
      bestDistance = distance;
      bestId = el.id;
    }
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

  if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
    compilables.forEach((sec) => markSectionCompiled(sec, { animate: false }));
    return;
  }

  if (compileObserver) compileObserver.disconnect();

  compileObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          markSectionCompiled(entry.target, { animate: true });
          compileObserver?.unobserve(entry.target);
        }
      }
    },
    { threshold: [0.12, 0.28], rootMargin: '0px 0px -8% 0px' }
  );

  compilables.forEach((sec) => {
    if (sec.dataset.compileState !== 'compiled') {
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
        rootMargin: '-30% 0px -45% 0px',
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
  document.querySelectorAll('[data-compile-section]').forEach((sec) => {
    markSectionCompiled(sec, { animate: false });
  });
}

export function refreshScrollCompiler() {
  setupCompileObserver();
  setupActiveSectionObserver();
  scheduleActiveCheck();
}

export function initScrollCompiler() {
  setupCompileObserver();
  setupActiveSectionObserver();

  // Emit initial state cleanly so status bar & nav start synced
  const meta = SECTION_CODE_META[activeSectionId];
  window.dispatchEvent(
    new CustomEvent('portfolio:active-section-change', {
      detail: {
        sectionId: activeSectionId,
        fileName: meta.fileName,
        breadcrumb: meta.breadcrumb,
      },
    })
  );

  if (!listenersBound) {
    listenersBound = true;
    window.addEventListener('scroll', scheduleActiveCheck, { passive: true });
    window.addEventListener('resize', scheduleActiveCheck, { passive: true });
    window.addEventListener('portfolio:view-mode-change', () => {
      window.requestAnimationFrame(() => {
        setupActiveSectionObserver();
        detectActiveSectionByCenter();
      });
    });
    window.addEventListener('portfolio:boot-complete', () => {
      window.requestAnimationFrame(() => {
        scheduleActiveCheck();
      });
    });
  }
}

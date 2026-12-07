/**
 * @file scrollAnimations.js
 * @description Scroll system for the portfolio.
 *
 * Provides:
 *   - Reading progress bar (CSS scroll-timeline with JS --p fallback)
 *   - Reliable staggered section/card reveal animations via IntersectionObserver
 *   - About: pinned storytelling (active stage, pin progress, clickable tabs, and a11y sync)
 *   - Hero: depth parallax on background layers
 */

const desktopQuery = window.matchMedia('(min-width: 861px)');
const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));

/** 0 when the sticky stage engages at top, 1 when it unsticks at bottom. */
function rangeProgress(el) {
  const rect = el.getBoundingClientRect();
  const stage = el.firstElementChild;
  const stickyTop = stage ? parseFloat(getComputedStyle(stage).top) || 0 : 0;
  const total = el.offsetHeight - window.innerHeight + stickyTop;
  if (total <= 0) return 0;
  return clamp((stickyTop - rect.top) / total);
}

function initRevealCascade() {
  const blocks = [...document.querySelectorAll('.reveal-block')];
  if (!blocks.length) return;

  if (reduceQuery.matches || typeof IntersectionObserver === 'undefined') {
    blocks.forEach((el) => el.classList.add('in'));
    return;
  }

  document.documentElement.classList.add('js');
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
  );
  blocks.forEach((el) => io.observe(el));
}

function initProgressFallback() {
  const bar = document.querySelector('[data-progress]');
  if (!bar || CSS.supports('animation-timeline: scroll()')) return;
  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.setProperty('--p', max > 0 ? (window.scrollY / max).toFixed(4) : '0');
  };
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
}

function initPinnedAbout() {
  const section = document.querySelector('[data-pin]');
  if (!section) return;
  const stages = [...section.querySelectorAll('[data-stage]')];
  const stageBtns = [...section.querySelectorAll('[data-stage-btn]')];
  const count = section.querySelector('[data-stage-count]');
  const bar = section.querySelector('[data-pin-bar]');
  let active = -1;

  const syncStageA11y = (pinnedMode, activeIndex) => {
    stages.forEach((s, i) => {
      if (!pinnedMode) {
        s.removeAttribute('aria-hidden');
        s.inert = false;
      } else {
        const isCurrent = i === activeIndex;
        s.setAttribute('aria-hidden', String(!isCurrent));
        s.inert = !isCurrent;
      }
    });
  };

  stageBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.getAttribute('data-stage-btn') || '0', 10);
      const stage = section.firstElementChild;
      const stickyTop = stage ? parseFloat(getComputedStyle(stage).top) || 0 : 0;
      const total = section.offsetHeight - window.innerHeight + stickyTop;
      if (total <= 0) return;
      const sectionTop = section.getBoundingClientRect().top + window.scrollY;
      const targetProgress = clamp((idx + 0.15) / stages.length);
      window.scrollTo({
        top: sectionTop - stickyTop + targetProgress * total,
        behavior: reduceQuery.matches ? 'auto' : 'smooth',
      });
    });
  });

  const update = () => {
    const pinnedMode = desktopQuery.matches && !reduceQuery.matches;
    if (!pinnedMode) {
      active = -1;
      syncStageA11y(false, -1);
      return;
    }
    const p = rangeProgress(section);
    if (bar) bar.style.setProperty('--pin-p', p.toFixed(4));
    const idx = Math.min(stages.length - 1, Math.floor(p * stages.length));
    if (idx !== active) {
      active = idx;
      stages.forEach((s, i) => s.classList.toggle('is-active', i === idx));
      stageBtns.forEach((b, i) => b.classList.toggle('is-active', i === idx));
      syncStageA11y(true, idx);
      if (count) count.textContent = `0${idx + 1} / 0${stages.length}`;
    }
  };

  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  desktopQuery.addEventListener('change', update);
  reduceQuery.addEventListener('change', update);
  update();
}

function initParallax() {
  const layers = [...document.querySelectorAll('[data-depth]')];
  if (!layers.length) return;
  let ticking = false;
  const apply = () => {
    ticking = false;
    if (reduceQuery.matches) {
      layers.forEach((el) => { el.style.transform = ''; });
      return;
    }
    const y = window.scrollY;
    layers.forEach((el) => {
      const depth = parseFloat(el.dataset.depth || '0');
      el.style.transform = `translate3d(0, ${(y * depth).toFixed(1)}px, 0)`;
    });
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(apply); }
  }, { passive: true });
  reduceQuery.addEventListener('change', apply);
  apply();
}

export function initScrollAnimations() {
  initRevealCascade();
  initProgressFallback();
  initPinnedAbout();
  initParallax();
}

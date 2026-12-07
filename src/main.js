/**
 * @file main.js
 * @description App entry: preloader, theme, toast, resume sheet (with drag-to-dismiss),
 *              downloads, email copy, active nav, project carousel, scroll system.
 */

import './index.css';
import { downloadBlobFile } from './utils/download.js';
import { initScrollAnimations } from './utils/scrollAnimations.js';

const root = document.documentElement;
const reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

/* ── Branded loading screen (max 2.5s, 400ms fade, instant on reduce) ───── */
function initPreloader() {
  const preloader = document.querySelector('[data-preloader]');
  if (!preloader) return;

  const previewMode = new URLSearchParams(window.location.search).has('preview-loader');
  let dismissed = false;

  const slowTimer = window.setTimeout(() => {
    if (!dismissed) preloader.classList.add('is-slow');
  }, 1100);

  const dismiss = () => {
    if (dismissed) return;
    dismissed = true;
    window.clearTimeout(slowTimer);
    window.clearTimeout(maxTimer);

    if (reduceMotionQuery.matches) {
      preloader.remove();
      return;
    }

    preloader.classList.add('is-done');
    preloader.setAttribute('aria-hidden', 'true');
    window.setTimeout(() => preloader.remove(), 420);
  };

  // Hard 2.5s cap so slow networks never block the page
  const maxTimer = window.setTimeout(dismiss, 2500);

  const onWindowLoad = () => {
    const fontsReady = document.fonts?.ready ?? Promise.resolve();
    if (previewMode) {
      fontsReady.finally(() => window.setTimeout(dismiss, 1800));
      return;
    }
    fontsReady.finally(dismiss);
  };

  if (document.readyState === 'complete') {
    onWindowLoad();
  } else {
    window.addEventListener('load', onWindowLoad, { once: true });
  }
}

/* ── Toast feedback ────────────────────────────────────────────────────── */
const showToast = (() => {
  let hideTimer = 0;
  let clearTimer = 0;

  return (message) => {
    const toast = document.querySelector('[data-toast]');
    if (!toast || !message) return;

    window.clearTimeout(hideTimer);
    window.clearTimeout(clearTimer);

    toast.textContent = message;
    toast.hidden = false;
    void toast.offsetWidth;
    toast.classList.add('is-visible');

    hideTimer = window.setTimeout(() => {
      toast.classList.remove('is-visible');
      const delay = reduceMotionQuery.matches ? 200 : 340;
      clearTimer = window.setTimeout(() => {
        toast.hidden = true;
      }, delay);
    }, 2600);
  };
})();

/* ── Theme ─────────────────────────────────────────────────────────────── */
function syncThemeUI(theme) {
  const nextLabel = theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    btn.setAttribute('aria-label', nextLabel);
    btn.setAttribute('aria-pressed', String(theme === 'light'));
  });
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme === 'dark' ? '#0B0B12' : '#F2F2F7');
}

function setTheme(theme) {
  root.setAttribute('data-theme', theme);
  try { localStorage.setItem('portfolio-theme', theme); } catch (e) {}
  syncThemeUI(theme);
}

function initTheme() {
  const initial = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  syncThemeUI(initial);
  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    });
  });
}

/* ── Resume download ───────────────────────────────────────────────────── */
function initResumeDownload() {
  document.querySelectorAll('[data-download-resume]').forEach((link) => {
    link.addEventListener('click', async (e) => {
      e.preventDefault();
      const url = link.getAttribute('href') || '/Sarthak_Mandhare_Resume.pdf';
      const filename = link.getAttribute('download') || 'Sarthak_Mandhare_Resume.pdf';
      const downloaded = await downloadBlobFile(url, filename);
      showToast(downloaded ? 'Downloaded resume' : 'Opened resume in new tab');
    });
  });
}

/* ── Copy email ────────────────────────────────────────────────────────── */
function initCopyEmail() {
  document.querySelectorAll('[data-copy-email]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const email = btn.getAttribute('data-copy-email');
      if (!email) return;

      let copied = false;
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(email);
          copied = true;
        }
      } catch (e) {
        copied = false;
      }

      if (!copied) {
        const input = document.createElement('textarea');
        input.value = email;
        input.setAttribute('readonly', '');
        input.style.position = 'fixed';
        input.style.opacity = '0';
        document.body.appendChild(input);
        input.select();
        try { copied = document.execCommand('copy'); } catch (e) { copied = false; }
        document.body.removeChild(input);
      }

      showToast(copied ? 'Copied email' : `Email: ${email}`);
    });
  });
}

/* ── Resume sheet (spring pop-up + drag-to-dismiss + lazy iframe) ──────── */
function initSheet() {
  const sheet = document.querySelector('.sheet');
  const backdrop = document.querySelector('.sheet-backdrop');
  if (!sheet || !backdrop) return;

  const frame = sheet.querySelector('iframe[data-src]');
  const dragZone = sheet.querySelector('[data-sheet-drag]');
  const backgroundEls = [...document.querySelectorAll('header, main, footer, .tabbar')];
  let lastFocused = null;
  let closeTimer = 0;

  const getFocusable = () =>
    [...sheet.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')]
      .filter((el) => !el.hidden && el.offsetParent !== null);

  const open = (trigger) => {
    window.clearTimeout(closeTimer);
    lastFocused = trigger instanceof HTMLElement ? trigger : document.activeElement;
    if (frame && !frame.getAttribute('src')) {
      frame.setAttribute('src', frame.dataset.src);
    }
    sheet.style.transform = '';
    backdrop.style.opacity = '';
    sheet.hidden = false;
    backdrop.hidden = false;
    void sheet.offsetWidth;
    sheet.classList.add('is-open');
    backdrop.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    backgroundEls.forEach((el) => { el.inert = true; });
    getFocusable()[0]?.focus();
  };

  const close = () => {
    if (sheet.hidden) return;
    sheet.classList.remove('is-open', 'is-dragging');
    backdrop.classList.remove('is-open');
    sheet.style.transform = '';
    backdrop.style.opacity = '';
    document.body.style.overflow = '';
    backgroundEls.forEach((el) => { el.inert = false; });

    const delay = reduceMotionQuery.matches ? 200 : 420;
    closeTimer = window.setTimeout(() => {
      sheet.hidden = true;
      backdrop.hidden = true;
    }, delay);

    if (lastFocused instanceof HTMLElement && lastFocused.isConnected) {
      lastFocused.focus();
    }
  };

  // Drag-to-dismiss on grab handle / header drag zone (> 120px downward)
  if (dragZone) {
    let dragging = false;
    let startY = 0;
    let deltaY = 0;

    dragZone.addEventListener('pointerdown', (e) => {
      if (e.target instanceof Element && e.target.closest('a, button')) return;
      dragging = true;
      startY = e.clientY;
      deltaY = 0;
      dragZone.setPointerCapture(e.pointerId);
      sheet.classList.add('is-dragging');
    });

    dragZone.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      deltaY = Math.max(0, e.clientY - startY);
      sheet.style.transform = `translate3d(-50%, ${deltaY}px, 0)`;
      backdrop.style.opacity = String(Math.max(0.15, 1 - deltaY / 360));
    });

    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      sheet.classList.remove('is-dragging');
      if (deltaY > 120) {
        close();
      } else {
        sheet.style.transform = '';
        backdrop.style.opacity = '';
      }
    };

    dragZone.addEventListener('pointerup', endDrag);
    dragZone.addEventListener('pointercancel', endDrag);
  }

  document.querySelectorAll('[data-open-resume]').forEach((btn) => {
    btn.addEventListener('click', () => open(btn));
  });
  document.querySelectorAll('[data-sheet-close]').forEach((btn) => {
    btn.addEventListener('click', close);
  });

  document.addEventListener('keydown', (e) => {
    if (sheet.hidden) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
      return;
    }
    if (e.key === 'Tab') {
      const focusable = getFocusable();
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
}

/* ── Active section highlight in top nav and tab bar ───────────────────── */
function initActiveNav() {
  const links = [...document.querySelectorAll('.topnav a, .tabbar a')];
  const sections = ['home', 'about', 'projects', 'skills', 'education', 'contact']
    .map((id) => document.getElementById(id))
    .filter(Boolean);
  if (!sections.length) return;

  const setCurrent = (id) => {
    links.forEach((a) => {
      if (a.getAttribute('href') === `#${id}`) {
        a.setAttribute('aria-current', 'page');
      } else {
        a.removeAttribute('aria-current');
      }
    });
  };

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) setCurrent(e.target.id);
      });
    },
    { rootMargin: '-45% 0px -50% 0px' }
  );
  sections.forEach((s) => io.observe(s));
}

/* ── Mobile project carousel controls (<= 759px) ───────────────────────── */
function initProjectCarousel() {
  const viewport = document.querySelector('[data-scrub-viewport]');
  const dotsWrap = document.querySelector('[data-carousel-dots]');
  const prevBtn = document.querySelector('[data-carousel-prev]');
  const nextBtn = document.querySelector('[data-carousel-next]');
  if (!viewport || !dotsWrap) return;

  const cards = [...viewport.querySelectorAll('.project-card')];
  if (!cards.length) return;

  let currentIndex = 0;

  const updateUI = (index) => {
    currentIndex = Math.max(0, Math.min(cards.length - 1, index));
    dots.forEach((d, i) => {
      if (i === currentIndex) d.setAttribute('aria-current', 'true');
      else d.removeAttribute('aria-current');
    });
    if (prevBtn) prevBtn.disabled = currentIndex <= 0;
    if (nextBtn) nextBtn.disabled = currentIndex >= cards.length - 1;
  };

  const goTo = (index) => {
    const clamped = Math.max(0, Math.min(cards.length - 1, index));
    const target = cards[clamped];
    if (!target) return;
    target.scrollIntoView({
      behavior: reduceMotionQuery.matches ? 'auto' : 'smooth',
      inline: 'center',
      block: 'nearest',
    });
    updateUI(clamped);
  };

  const dots = cards.map((_, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'carousel-dot';
    dot.setAttribute('aria-label', `Go to project ${i + 1} of ${cards.length}`);
    dot.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(dot);
    return dot;
  });

  prevBtn?.addEventListener('click', () => goTo(currentIndex - 1));
  nextBtn?.addEventListener('click', () => goTo(currentIndex + 1));

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const idx = cards.indexOf(entry.target);
          if (idx !== -1) updateUI(idx);
        }
      });
    },
    { root: viewport, threshold: 0.55 }
  );
  cards.forEach((card) => io.observe(card));
  updateUI(0);
}

initPreloader();
initTheme();
initResumeDownload();
initCopyEmail();
initSheet();
initActiveNav();
initProjectCarousel();
initScrollAnimations();

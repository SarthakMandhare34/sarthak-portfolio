/**
 * Header scroll state, reading progress hairline, active section tracking,
 * and accessible mobile navigation drawer with focus trap and Escape dismiss.
 */

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

function getFocusable(container) {
  return Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
    (el) => !el.hasAttribute('hidden') && el.offsetParent !== null
  );
}

function setBackgroundInert(active, overlayEl) {
  const pageShell = document.querySelector('[data-page-shell]');
  if (pageShell && !pageShell.contains(overlayEl)) {
    pageShell.inert = active;
    return;
  }

  // Fallback if the mobile drawer is nested inside <header> / [data-page-shell]:
  // mark non-containing landmarks inert so the drawer stays interactive.
  const main = document.querySelector('main');
  const footer = document.querySelector('footer');
  if (main && !main.contains(overlayEl)) main.inert = active;
  if (footer && !footer.contains(overlayEl)) footer.inert = active;

  const header = document.querySelector('[data-header]');
  if (header && !header.contains(overlayEl)) header.inert = active;
}

export function initNavigation() {
  const header = document.querySelector('[data-header]');
  const progressBar = document.querySelector('[data-reading-progress]');
  const navLinks = Array.from(document.querySelectorAll('[data-nav-link]'));
  const mobileNav = document.querySelector('[data-mobile-nav]');
  const navToggle = document.querySelector('[data-nav-toggle]');
  const navCloseButtons = Array.from(document.querySelectorAll('[data-nav-close]'));

  let lastTrigger = null;
  let ticking = false;

  // --- Scroll state + reading progress ---
  const updateScrollUI = () => {
    const scrollY = window.scrollY || window.pageYOffset;

    if (header) {
      header.classList.toggle('is-scrolled', scrollY > 12);
    }

    if (progressBar) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;
      progressBar.style.transform = `scaleX(${ratio})`;
      progressBar.setAttribute('aria-valuenow', String(Math.round(ratio * 100)));
    }

    // Top / bottom edge active link handling
    if (navLinks.length) {
      if (scrollY < 160) {
        setActiveLink(null);
      } else if (scrollY + window.innerHeight >= document.documentElement.scrollHeight - 48) {
        const lastHref = navLinks[navLinks.length - 1].getAttribute('href');
        setActiveLink(lastHref ? lastHref.slice(1) : null);
      }
    }

    ticking = false;
  };

  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateScrollUI);
    }
  };

  // --- Active section tracking ---
  const sectionMap = new Map();
  navLinks.forEach((link) => {
    const href = link.getAttribute('href');
    if (href && href.startsWith('#')) {
      const id = href.slice(1);
      const section = document.getElementById(id);
      if (section) {
        sectionMap.set(id, section);
      }
    }
  });

  function setActiveLink(activeId) {
    navLinks.forEach((link) => {
      const href = link.getAttribute('href');
      const id = href && href.startsWith('#') ? href.slice(1) : null;
      const isActive = Boolean(activeId && id === activeId);
      if (isActive) {
        link.setAttribute('aria-current', 'page');
        link.classList.add('is-active');
      } else {
        link.removeAttribute('aria-current');
        link.classList.remove('is-active');
      }
    });
  }

  if (sectionMap.size > 0 && typeof window.IntersectionObserver === 'function') {
    const visibleRatios = new Map();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const id = entry.target.id;
          if (entry.isIntersecting) {
            visibleRatios.set(id, entry.intersectionRatio);
          } else {
            visibleRatios.delete(id);
          }
        });

        const scrollY = window.scrollY || window.pageYOffset;
        if (scrollY < 160) {
          setActiveLink(null);
          return;
        }
        if (scrollY + window.innerHeight >= document.documentElement.scrollHeight - 48) {
          const lastId = Array.from(sectionMap.keys()).pop();
          setActiveLink(lastId || null);
          return;
        }

        if (visibleRatios.size > 0) {
          // Pick the section closest to the top portion of the viewport
          let bestId = null;
          let bestScore = -Infinity;

          visibleRatios.forEach((ratio, id) => {
            const el = sectionMap.get(id);
            if (!el) return;
            const top = el.getBoundingClientRect().top;
            const distancePenalty = Math.abs(top - 120) / 1000;
            const score = ratio - distancePenalty;
            if (score > bestScore) {
              bestScore = score;
              bestId = id;
            }
          });

          if (bestId) setActiveLink(bestId);
        }
      },
      {
        rootMargin: '-15% 0px -45% 0px',
        threshold: [0, 0.15, 0.35, 0.6, 1],
      }
    );

    sectionMap.forEach((section) => observer.observe(section));
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  updateScrollUI();

  // --- Accessible Mobile Navigation Drawer ---
  if (!mobileNav || !navToggle) return;

  const isDrawerCurrentlyOpen = () => mobileNav.classList.contains('is-open');

  const openDrawer = () => {
    if (isDrawerCurrentlyOpen()) return;
    lastTrigger = document.activeElement instanceof HTMLElement ? document.activeElement : navToggle;

    mobileNav.hidden = false;
    mobileNav.setAttribute('aria-hidden', 'false');
    mobileNav.classList.add('is-open');
    navToggle.setAttribute('aria-expanded', 'true');

    document.body.classList.add('has-modal-open');
    setBackgroundInert(true, mobileNav);

    window.requestAnimationFrame(() => {
      const focusable = getFocusable(mobileNav);
      if (focusable.length) {
        focusable[0].focus();
      }
    });
  };

  const closeDrawer = ({ restoreFocus = true } = {}) => {
    if (!isDrawerCurrentlyOpen()) return;

    mobileNav.classList.remove('is-open');
    mobileNav.setAttribute('aria-hidden', 'true');
    mobileNav.hidden = true;
    navToggle.setAttribute('aria-expanded', 'false');

    setBackgroundInert(false, mobileNav);
    if (!document.querySelector('[data-case-modal].is-open, [data-pdf-modal].is-open')) {
      document.body.classList.remove('has-modal-open');
    }

    if (restoreFocus && lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
    lastTrigger = null;
  };

  navToggle.addEventListener('click', () => {
    if (isDrawerCurrentlyOpen()) {
      closeDrawer();
    } else {
      openDrawer();
    }
  });

  navCloseButtons.forEach((btn) => {
    if (btn.matches('a[href^="#"]')) return;
    btn.addEventListener('click', () => closeDrawer());
  });

  // Clicking any in-page link inside the drawer closes it cleanly
  mobileNav.addEventListener('click', (event) => {
    if (event.target.closest('a[href^="#"]')) {
      closeDrawer({ restoreFocus: false });
      return;
    }

    // Close when tapping backdrop or overlay container outside the panel
    if (event.target === mobileNav || event.target.classList.contains('mobile-nav-backdrop')) {
      closeDrawer();
    }
  });

  // Keyboard handling: Escape + Tab focus trap
  document.addEventListener('keydown', (event) => {
    if (!isDrawerCurrentlyOpen()) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      closeDrawer();
      return;
    }

    if (event.key === 'Tab') {
      const focusable = getFocusable(mobileNav);
      if (!focusable.length) {
        event.preventDefault();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey) {
        if (document.activeElement === first || !mobileNav.contains(document.activeElement)) {
          event.preventDefault();
          last.focus();
        }
      } else if (document.activeElement === last || !mobileNav.contains(document.activeElement)) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  // Close drawer automatically if resized up to desktop breakpoint
  const mq = window.matchMedia('(min-width: 960px)');
  const onBreakpointChange = (e) => {
    if (e.matches && isDrawerCurrentlyOpen()) {
      closeDrawer({ restoreFocus: false });
    }
  };
  if (typeof mq.addEventListener === 'function') {
    mq.addEventListener('change', onBreakpointChange);
  }
}

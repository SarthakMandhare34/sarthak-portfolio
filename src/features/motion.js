/**
 * Lightweight editorial reveal via IntersectionObserver.
 * Immediately reveals elements already in or above the viewport and respects reduced motion.
 */

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function isInOrAboveViewport(el) {
  const rect = el.getBoundingClientRect();
  const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
  return rect.top <= viewportHeight * 0.98;
}

export function revealAll(root = document) {
  root.querySelectorAll('.reveal').forEach((el) => {
    el.classList.add('is-visible');
  });
}

export function initMotion() {
  const targets = Array.from(document.querySelectorAll('.reveal'));
  if (!targets.length) return;

  if (prefersReducedMotion() || typeof window.IntersectionObserver !== 'function') {
    revealAll();
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    },
    {
      root: null,
      rootMargin: '0px 0px -40px 0px',
      threshold: 0.05,
    }
  );

  targets.forEach((el) => {
    if (isInOrAboveViewport(el)) {
      el.classList.add('is-visible');
    } else {
      observer.observe(el);
    }
  });

  // Safety check on scroll end/jump (e.g., anchor navigation to bottom sections)
  const revealPassed = () => {
    targets.forEach((el) => {
      if (!el.classList.contains('is-visible') && isInOrAboveViewport(el)) {
        el.classList.add('is-visible');
        observer.unobserve(el);
      }
    });
  };

  window.addEventListener('hashchange', () => {
    window.requestAnimationFrame(revealPassed);
  });

  // Listen for live reduced-motion changes
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (typeof mq.addEventListener === 'function') {
    mq.addEventListener('change', (e) => {
      if (e.matches) {
        revealAll();
        observer.disconnect();
      }
    });
  }
}

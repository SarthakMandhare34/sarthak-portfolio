/**
 * Restrained bottom editorial status notification.
 */

const DEFAULT_DURATION = 2600;
const HIDE_TRANSITION_MS = 320;
let dismissTimer = null;
let hideTimer = null;

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function showToast(message, duration = DEFAULT_DURATION) {
  const toast = document.querySelector('[data-toast]');
  if (!toast || !message) return;

  const textTarget = toast.querySelector('[data-toast-message]') || toast;
  textTarget.textContent = message;

  if (dismissTimer) {
    window.clearTimeout(dismissTimer);
    dismissTimer = null;
  }
  if (hideTimer) {
    window.clearTimeout(hideTimer);
    hideTimer = null;
  }

  toast.hidden = false;
  toast.setAttribute('data-state', 'open');

  if (prefersReducedMotion()) {
    toast.classList.add('is-visible');
  } else {
    // Force reflow when re-triggering an already-hidden toast so CSS transitions run.
    void toast.offsetWidth;
    toast.classList.add('is-visible');
  }

  dismissTimer = window.setTimeout(() => {
    toast.classList.remove('is-visible');
    toast.setAttribute('data-state', 'closed');
    dismissTimer = null;

    if (prefersReducedMotion()) {
      toast.hidden = true;
    } else {
      hideTimer = window.setTimeout(() => {
        toast.hidden = true;
        hideTimer = null;
      }, HIDE_TRANSITION_MS);
    }
  }, duration);
}

export function initToast() {
  const toast = document.querySelector('[data-toast]');
  if (!toast) return;

  if (!toast.hasAttribute('role')) {
    toast.setAttribute('role', 'status');
  }
  if (!toast.hasAttribute('aria-live')) {
    toast.setAttribute('aria-live', 'polite');
  }
  toast.setAttribute('aria-atomic', 'true');
  toast.setAttribute('data-state', 'closed');
}

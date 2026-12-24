/**
 * Clipboard copy handler for [data-copy-text] controls.
 * Uses navigator.clipboard.writeText with a textarea execCommand fallback.
 */

import { showToast } from './toast.js';

const RESET_DELAY = 2000;
const activeTimers = new WeakMap();
const originalLabels = new WeakMap();

async function copyTextToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to legacy textarea fallback
    }
  }

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.top = '-9999px';
  textarea.style.left = '-9999px';
  textarea.style.opacity = '0';

  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();

  let copied = false;
  try {
    copied = document.execCommand('copy');
  } catch {
    copied = false;
  } finally {
    document.body.removeChild(textarea);
  }

  return copied;
}

function getLabelNode(button) {
  return (
    button.querySelector('[data-copy-feedback]') ||
    button.querySelector('[data-copy-btn-label]') ||
    button.querySelector('.copy-label') ||
    (button.children.length === 0 ? button : null)
  );
}

function setCopiedState(button, copied) {
  const prevTimer = activeTimers.get(button);
  if (prevTimer) {
    window.clearTimeout(prevTimer);
    activeTimers.delete(button);
  }

  const labelNode = getLabelNode(button);

  if (copied) {
    button.classList.add('is-copied');
    button.setAttribute('data-copied', 'true');

    if (labelNode) {
      if (!originalLabels.has(button)) {
        originalLabels.set(button, labelNode.textContent);
      }
      labelNode.textContent = 'Copied';
    }

    const timer = window.setTimeout(() => {
      button.classList.remove('is-copied');
      button.removeAttribute('data-copied');
      if (labelNode && originalLabels.has(button)) {
        labelNode.textContent = originalLabels.get(button);
      }
      activeTimers.delete(button);
    }, RESET_DELAY);

    activeTimers.set(button, timer);
  }
}

export function initClipboard() {
  document.addEventListener('click', async (event) => {
    const button = event.target.closest('[data-copy-text]');
    if (!button) return;

    const text = button.getAttribute('data-copy-text');
    if (!text) return;

    const label = button.getAttribute('data-copy-label') || text;
    const ok = await copyTextToClipboard(text);

    if (ok) {
      setCopiedState(button, true);
      showToast(`Copied ${label}`);
    } else {
      showToast(`Could not copy ${label}`);
    }
  });
}

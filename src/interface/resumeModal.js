/**
 * Accessible PDF viewer modal for Resume and internship certificates.
 * Supports Escape/backdrop dismissal, Tab focus trapping, body scroll lock,
 * background inert state, modifier-click preservation, and resilient blob downloads.
 */

import { RESUME } from '../profile/portfolio.js';
import { downloadBlobFile } from './download.js';
import { showInlineToast } from './clipboard.js';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'iframe',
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

function isPlainLeftClick(event) {
  return (
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey
  );
}

function setBackgroundInert(inert) {
  const workspace = document.querySelector('.ide-workspace, [data-ide-workspace]');
  if (workspace) {
    workspace.inert = inert;
    return;
  }
  const targets = document.querySelectorAll('main.page-main, footer.site-footer, [data-page-shell]');
  targets.forEach((node) => {
    node.inert = inert;
  });
}

export function initResumeModal() {
  const pdfModal = document.querySelector('[data-pdf-modal]');
  let lastTrigger = null;

  const isOpen = () => Boolean(pdfModal && pdfModal.classList.contains('is-open'));

  const openPdfModal = ({ url, title, filename }, trigger = null) => {
    if (!pdfModal || !url) return;

    if (trigger) {
      lastTrigger = trigger;
    }

    const titleEl =
      pdfModal.querySelector('[data-pdf-modal-title]') ||
      pdfModal.querySelector('[data-pdf-title-el]') ||
      pdfModal.querySelector('.pdf-modal__title');
    const frame =
      pdfModal.querySelector('[data-pdf-modal-frame]') ||
      pdfModal.querySelector('[data-pdf-frame]');
    const externalLink =
      pdfModal.querySelector('[data-pdf-modal-open]') ||
      pdfModal.querySelector('[data-pdf-external]');
    const downloadBtn =
      pdfModal.querySelector('[data-pdf-modal-download]') ||
      pdfModal.querySelector('[data-download-pdf]');

    const displayTitle = title || 'File Preview';
    const fileLabel = filename || url.split('/').pop() || 'document.pdf';

    if (titleEl) {
      titleEl.textContent = displayTitle;
    }
    if (frame) {
      frame.setAttribute('title', displayTitle);
      frame.setAttribute('src', `${url}#toolbar=1&navpanes=0&view=FitH&zoom=page-width`);
    }
    if (externalLink) {
      externalLink.setAttribute('href', url);
    }
    if (downloadBtn) {
      downloadBtn.setAttribute('data-download-pdf', url);
      downloadBtn.setAttribute('data-pdf-filename', fileLabel);
      if (downloadBtn.tagName === 'A') {
        downloadBtn.setAttribute('href', url);
        downloadBtn.setAttribute('download', fileLabel);
      }
    }

    pdfModal.hidden = false;
    pdfModal.setAttribute('aria-hidden', 'false');
    pdfModal.classList.add('is-open');
    document.body.classList.add('has-modal-open');
    setBackgroundInert(true);

    window.requestAnimationFrame(() => {
      const closeBtn = pdfModal.querySelector('[data-pdf-close]');
      if (closeBtn instanceof HTMLElement) {
        closeBtn.focus();
        return;
      }
      const focusable = getFocusable(pdfModal);
      if (focusable.length) focusable[0].focus();
    });
  };

  const closePdfModal = () => {
    if (!isOpen()) return;

    pdfModal.classList.remove('is-open');
    pdfModal.setAttribute('aria-hidden', 'true');
    pdfModal.hidden = true;

    const frame =
      pdfModal.querySelector('[data-pdf-modal-frame]') ||
      pdfModal.querySelector('[data-pdf-frame]');
    if (frame) {
      frame.removeAttribute('src');
    }

    const themeOpen = document.querySelector('[data-theme-modal].is-open');
    if (!themeOpen) {
      document.body.classList.remove('has-modal-open');
      setBackgroundInert(false);
    }

    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
      lastTrigger = null;
    }
  };

  document.addEventListener('click', async (event) => {
    const downloadTrigger = event.target.closest('[data-download-pdf]');
    if (downloadTrigger) {
      if (!isPlainLeftClick(event)) return;
      event.preventDefault();

      const url =
        downloadTrigger.getAttribute('data-download-pdf') ||
        downloadTrigger.getAttribute('data-url') ||
        downloadTrigger.getAttribute('href') ||
        RESUME.url;
      const filename =
        downloadTrigger.getAttribute('data-pdf-filename') ||
        downloadTrigger.getAttribute('data-filename') ||
        downloadTrigger.getAttribute('download') ||
        RESUME.filename;

      showInlineToast(`Downloading ${filename}`);
      const ok = await downloadBlobFile(url, filename);
      if (!ok) {
        showInlineToast('Opened document in a new tab');
      }
      return;
    }

    const resumeTrigger = event.target.closest('[data-open-resume]');
    if (resumeTrigger) {
      if (resumeTrigger.tagName === 'A' && !isPlainLeftClick(event)) return;
      event.preventDefault();
      const url =
        resumeTrigger.getAttribute('data-pdf-url') ||
        resumeTrigger.getAttribute('href') ||
        RESUME.url;
      openPdfModal(
        {
          url,
          title: resumeTrigger.getAttribute('data-pdf-title') || RESUME.title,
          filename: resumeTrigger.getAttribute('data-pdf-filename') || RESUME.filename,
        },
        resumeTrigger
      );
      return;
    }

    const pdfTrigger = event.target.closest('[data-open-pdf]');
    if (pdfTrigger) {
      if (pdfTrigger.tagName === 'A' && !isPlainLeftClick(event)) return;
      event.preventDefault();

      const url =
        pdfTrigger.getAttribute('data-open-pdf') ||
        pdfTrigger.getAttribute('data-pdf-url') ||
        pdfTrigger.getAttribute('href');
      if (!url) return;

      openPdfModal(
        {
          url,
          title: pdfTrigger.getAttribute('data-pdf-title') || pdfTrigger.textContent.trim(),
          filename: pdfTrigger.getAttribute('data-pdf-filename') || url.split('/').pop(),
        },
        pdfTrigger
      );
      return;
    }

    if (event.target.closest('[data-pdf-close]') || event.target.matches('[data-pdf-backdrop]')) {
      event.preventDefault();
      closePdfModal();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (!isOpen()) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      closePdfModal();
      return;
    }

    if (event.key === 'Tab') {
      const focusable = getFocusable(pdfModal);
      if (!focusable.length) {
        event.preventDefault();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey) {
        if (document.activeElement === first || !pdfModal.contains(document.activeElement)) {
          event.preventDefault();
          last.focus();
        }
      } else if (document.activeElement === last || !pdfModal.contains(document.activeElement)) {
        event.preventDefault();
        first.focus();
      }
    }
  });
}

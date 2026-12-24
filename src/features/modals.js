/**
 * Accessible PDF Viewer Modal and Project Case-Study Reader Drawer.
 * Handles focus trapping, Escape/backdrop dismissal, body scroll lock,
 * background inert state, modifier-click preservation, and blob PDF downloads.
 */

import { PROJECTS, RESUME } from '../data/portfolio.js';
import { escapeHtml, renderLinks } from '../utils/dom.js';
import { downloadBlobFile } from '../utils/download.js';
import { showToast } from './toast.js';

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

function setShellInert(inert) {
  const pageShell = document.querySelector('[data-page-shell]');
  if (pageShell) {
    pageShell.inert = inert;
  }
}

function syncBodyScrollLock() {
  const anyOpen = Boolean(
    document.querySelector('[data-pdf-modal].is-open, [data-case-modal].is-open, [data-mobile-nav].is-open')
  );
  document.body.classList.toggle('has-modal-open', anyOpen);
  setShellInert(anyOpen);
}

function buildCaseMarkup(project) {
  const mediaHtml = project.image
    ? `
      <figure class="case-hero">
        <div class="case-img-frame">
          <img
            src="${escapeHtml(project.image)}"
            alt="${escapeHtml(project.imageAlt || project.title)}"
            width="${escapeHtml(String(project.imageWidth || ''))}"
            height="${escapeHtml(String(project.imageHeight || ''))}"
            loading="lazy"
          />
        </div>
        ${project.imageCaption ? `<figcaption class="hero-caption">${escapeHtml(project.imageCaption)}</figcaption>` : ''}
      </figure>
    `
    : '';

  const metricsHtml =
    Array.isArray(project.metrics) && project.metrics.length
      ? `
        <dl class="case-meta-grid">
          ${project.metrics
            .map(
              (m) => `
              <div class="case-meta-item">
                <dt class="case-meta-label mono">${escapeHtml(m.label)}</dt>
                <dd class="case-meta-value serif">${escapeHtml(m.value)}</dd>
              </div>
            `
            )
            .join('')}
        </dl>
      `
      : '';

  const detailParagraphs = Array.isArray(project.detail)
    ? project.detail.map((p) => `<p>${escapeHtml(p)}</p>`).join('')
    : `<p>${escapeHtml(project.summary || '')}</p>`;

  const stackHtml =
    Array.isArray(project.stack) && project.stack.length
      ? `
        <div class="case-section">
          <h3 class="case-section-label mono">Tools Used</h3>
          <ul class="case-stack" aria-label="Technologies used">
            ${project.stack.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}
          </ul>
        </div>
      `
      : '';

  const linksHtml =
    Array.isArray(project.links) && project.links.length
      ? `
        <div class="case-section case-links">
          <h3 class="case-section-label mono">Links &amp; Files</h3>
          <div class="case-links-row">
            ${renderLinks(project.links, {
              baseClass: 'btn',
              primaryClass: 'btn-primary',
              secondaryClass: 'btn-quiet',
              showArrow: true,
            })}
          </div>
        </div>
      `
      : '';

  return `
    <div class="case-intro">
      <p class="case-context mono">${escapeHtml(project.categoryLabel || '')}${project.context ? ` · ${escapeHtml(project.context)}` : ''}</p>
      <p class="case-subtitle serif italic">${escapeHtml(project.subtitle || '')}</p>
      ${project.availability ? `<p class="case-availability mono">${escapeHtml(project.availability)}</p>` : ''}
    </div>
    ${mediaHtml}
    ${metricsHtml}
    <div class="case-section case-prose">
      <h3 class="case-section-label mono">How It Works</h3>
      ${detailParagraphs}
    </div>
    ${stackHtml}
    ${linksHtml}
  `;
}

export function initModals() {
  const pdfModal = document.querySelector('[data-pdf-modal]');
  const caseModal = document.querySelector('[data-case-modal]');

  let activeModal = null;
  let lastTrigger = null;
  let returnCaseId = null;

  const focusInside = (modalEl) => {
    window.requestAnimationFrame(() => {
      const closeBtn = modalEl.querySelector('[data-pdf-close], [data-case-close]');
      if (closeBtn instanceof HTMLElement) {
        closeBtn.focus();
        return;
      }
      const focusable = getFocusable(modalEl);
      if (focusable.length) focusable[0].focus();
    });
  };

  const closeOverlay = (modalEl, { restoreFocus = true } = {}) => {
    if (!modalEl || !modalEl.classList.contains('is-open')) return;

    modalEl.classList.remove('is-open');
    modalEl.setAttribute('aria-hidden', 'true');
    modalEl.hidden = true;

    if (modalEl === pdfModal) {
      const frame = pdfModal.querySelector('[data-pdf-frame]');
      if (frame) {
        frame.removeAttribute('src');
      }
    }

    if (activeModal === modalEl) {
      activeModal = null;
    }

    syncBodyScrollLock();

    if (restoreFocus && lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
      lastTrigger = null;
    }
  };

  const closeMobileNavIfOpen = () => {
    const mobileNav = document.querySelector('[data-mobile-nav].is-open');
    if (!mobileNav) return;

    mobileNav.classList.remove('is-open');
    mobileNav.setAttribute('aria-hidden', 'true');
    mobileNav.hidden = true;

    const navToggle = document.querySelector('[data-nav-toggle]');
    if (navToggle) {
      navToggle.setAttribute('aria-expanded', 'false');
    }
  };

  const openPdfModal = ({ url, title, filename }, trigger = null) => {
    if (!pdfModal || !url) return;

    closeMobileNavIfOpen();

    // If opened from inside the case-study drawer, close the drawer cleanly first
    if (caseModal && caseModal.classList.contains('is-open')) {
      returnCaseId = caseModal.getAttribute('data-active-case') || null;
      closeOverlay(caseModal, { restoreFocus: false });
    } else {
      returnCaseId = null;
    }

    if (trigger) {
      lastTrigger = trigger;
    }

    const titleEl = pdfModal.querySelector('[data-pdf-title-el]');
    const frame = pdfModal.querySelector('[data-pdf-frame]');
    const externalLink = pdfModal.querySelector('[data-pdf-external]');
    const downloadBtn = pdfModal.querySelector('[data-download-pdf]');

    const displayTitle = title || 'File Preview';
    const fileLabel = filename || url.split('/').pop() || 'document.pdf';

    if (titleEl) titleEl.textContent = displayTitle;
    if (frame) {
      frame.setAttribute('title', displayTitle);
      frame.setAttribute('src', `${url}#view=FitH`);
    }
    if (externalLink) {
      externalLink.setAttribute('href', url);
    }
    if (downloadBtn) {
      downloadBtn.setAttribute('data-url', url);
      downloadBtn.setAttribute('data-filename', fileLabel);
      if (downloadBtn.tagName === 'A') {
        downloadBtn.setAttribute('href', url);
        downloadBtn.setAttribute('download', fileLabel);
      }
    }

    pdfModal.hidden = false;
    pdfModal.setAttribute('aria-hidden', 'false');
    pdfModal.classList.add('is-open');
    activeModal = pdfModal;

    syncBodyScrollLock();
    focusInside(pdfModal);
  };

  const openCaseModal = (projectId, trigger = null) => {
    if (!caseModal || !projectId) return;

    const project = PROJECTS.find((item) => item.id === projectId);
    if (!project) return;

    if (pdfModal && pdfModal.classList.contains('is-open')) {
      closeOverlay(pdfModal, { restoreFocus: false });
    }

    if (trigger) {
      lastTrigger = trigger;
    }

    const titleEl = caseModal.querySelector('[data-case-title]');
    const eyebrowEl = caseModal.querySelector('[data-case-eyebrow]');
    const bodyEl = caseModal.querySelector('[data-case-body]');

    if (eyebrowEl) {
      eyebrowEl.textContent = `Project ${project.num} · Details`;
    }
    if (titleEl) {
      titleEl.textContent = project.title;
    }
    if (bodyEl) {
      bodyEl.innerHTML = buildCaseMarkup(project);
      bodyEl.scrollTop = 0;
    }

    caseModal.setAttribute('data-active-case', project.id);
    caseModal.hidden = false;
    caseModal.setAttribute('aria-hidden', 'false');
    caseModal.classList.add('is-open');
    activeModal = caseModal;

    syncBodyScrollLock();
    focusInside(caseModal);
  };

  const handleClosePdf = () => {
    const reopenId = returnCaseId;
    returnCaseId = null;
    if (reopenId && caseModal) {
      closeOverlay(pdfModal, { restoreFocus: false });
      openCaseModal(reopenId, null);
    } else {
      closeOverlay(pdfModal, { restoreFocus: true });
    }
  };

  const handleCloseCase = () => {
    returnCaseId = null;
    caseModal?.removeAttribute('data-active-case');
    closeOverlay(caseModal, { restoreFocus: true });
  };

  // --- Delegated Click Handlers ---
  document.addEventListener('click', async (event) => {
    // 1. Resilient Blob Download handler
    const downloadTrigger = event.target.closest('[data-download-pdf]');
    if (downloadTrigger) {
      if (!isPlainLeftClick(event)) return;
      event.preventDefault();

      const url =
        downloadTrigger.getAttribute('data-url') ||
        downloadTrigger.getAttribute('href') ||
        RESUME.url;
      const filename =
        downloadTrigger.getAttribute('data-filename') ||
        downloadTrigger.getAttribute('download') ||
        RESUME.filename;

      showToast(`Downloading ${filename}`);
      const ok = await downloadBlobFile(url, filename);
      if (!ok) {
        showToast('Opened document in a new tab');
      }
      return;
    }

    // 2. Open Resume PDF Modal (preserving modifier clicks)
    const resumeTrigger = event.target.closest('[data-open-resume]');
    if (resumeTrigger) {
      if (resumeTrigger.tagName === 'A' && !isPlainLeftClick(event)) return;
      event.preventDefault();
      openPdfModal(
        {
          url: resumeTrigger.getAttribute('href') || RESUME.url,
          title: resumeTrigger.getAttribute('data-pdf-title') || RESUME.title,
          filename: resumeTrigger.getAttribute('data-pdf-filename') || RESUME.filename,
        },
        resumeTrigger
      );
      return;
    }

    // 3. Open Certificate / generic PDF Modal (preserving modifier clicks)
    const pdfTrigger = event.target.closest('[data-open-pdf]');
    if (pdfTrigger) {
      if (pdfTrigger.tagName === 'A' && !isPlainLeftClick(event)) return;
      event.preventDefault();

      const url = pdfTrigger.getAttribute('href') || pdfTrigger.getAttribute('data-pdf-url');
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

    // 4. Open Project Case-Study Reader Drawer
    const caseTrigger = event.target.closest('[data-open-case]');
    if (caseTrigger) {
      event.preventDefault();
      const projectId = caseTrigger.getAttribute('data-open-case');
      openCaseModal(projectId, caseTrigger);
      return;
    }

    // 5. Close controls & backdrops
    if (event.target.closest('[data-pdf-close]') || event.target.matches('[data-pdf-backdrop]')) {
      event.preventDefault();
      handleClosePdf();
      return;
    }

    if (event.target.closest('[data-case-close]') || event.target.matches('[data-case-backdrop]')) {
      event.preventDefault();
      handleCloseCase();
    }
  });

  // --- Global Keyboard Handling: Escape & Tab Focus Trap ---
  document.addEventListener('keydown', (event) => {
    if (!activeModal || !activeModal.classList.contains('is-open')) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      if (activeModal === pdfModal) {
        handleClosePdf();
      } else if (activeModal === caseModal) {
        handleCloseCase();
      }
      return;
    }

    if (event.key === 'Tab') {
      const focusable = getFocusable(activeModal);
      if (!focusable.length) {
        event.preventDefault();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey) {
        if (document.activeElement === first || !activeModal.contains(document.activeElement)) {
          event.preventDefault();
          last.focus();
        }
      } else if (document.activeElement === last || !activeModal.contains(document.activeElement)) {
        event.preventDefault();
        first.focus();
      }
    }
  });
}

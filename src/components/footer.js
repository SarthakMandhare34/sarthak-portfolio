/**
 * @file footer.js
 * @description Minimal archival colophon footer, accessible PDF preview modal,
 * and restrained bottom status toast.
 */

import { NAV_ITEMS, PERSON, RESUME } from '../data/portfolio.js';
import { escapeHtml } from '../utils/dom.js';
import { iconArrowUp, iconArrowUpRight, iconClose, iconDownload } from './icons.js';

export function renderFooter() {
  const navLinks = NAV_ITEMS.map(
    (item) => `<a class="footer-link mono" href="${escapeHtml(item.href)}">${escapeHtml(item.label)}</a>`,
  ).join('');

  return `
    <footer class="site-footer rule-top">
      <div class="container footer-inner">
        <div class="footer-colophon">
          <p class="footer-copy serif">© ${escapeHtml(PERSON.year)} ${escapeHtml(PERSON.name)}</p>
          <p class="footer-meta mono">${escapeHtml(PERSON.shortLocation)} · ${escapeHtml(PERSON.edition)}</p>
        </div>

        <nav class="footer-nav" aria-label="Footer navigation">
          ${navLinks}
        </nav>

        <a class="footer-top mono" href="#top">
          <span>Back to top</span>
          ${iconArrowUp(13)}
        </a>
      </div>
    </footer>
  `;
}

export function renderPdfModal() {
  return `
    <div class="modal" data-pdf-modal hidden>
      <div class="modal-backdrop" data-pdf-backdrop aria-hidden="true"></div>
      <div
        class="modal-dialog modal-dialog--pdf"
        role="dialog"
        aria-modal="true"
        aria-labelledby="pdf-modal-title"
      >
        <div class="modal-header">
          <div class="modal-header-text">
            <p class="modal-eyebrow mono">File preview</p>
            <h2 class="modal-title serif" id="pdf-modal-title" data-pdf-title-el>${escapeHtml(RESUME.title)}</h2>
          </div>

          <div class="modal-actions">
            <a
              class="btn btn-quiet modal-action-btn"
              href="${escapeHtml(RESUME.url)}"
              target="_blank"
              rel="noopener noreferrer"
              data-pdf-external
            >
              <span>Open in tab</span>
              ${iconArrowUpRight(13)}
            </a>

            <button
              type="button"
              class="btn btn-primary modal-action-btn"
              data-download-pdf
              data-url="${escapeHtml(RESUME.url)}"
              data-filename="${escapeHtml(RESUME.filename)}"
            >
              ${iconDownload(13)}
              <span>Download</span>
            </button>

            <button
              type="button"
              class="modal-close"
              data-pdf-close
              aria-label="Close file preview"
            >
              ${iconClose(18)}
            </button>
          </div>
        </div>

        <div class="modal-body modal-body--pdf">
          <iframe
            class="pdf-frame"
            title="${escapeHtml(RESUME.title)}"
            data-pdf-frame
          ></iframe>
        </div>
      </div>
    </div>
  `;
}

export function renderToast() {
  return `
    <div class="toast" data-toast role="status" aria-live="polite" aria-atomic="true" hidden>
      <span class="toast-message mono" data-toast-message></span>
    </div>
  `;
}

/**
 * @file dom.js
 * @description Small, rock-solid DOM, event, and HTML-escaping helpers.
 */

const HTML_ESCAPE_MAP = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

const SAFE_URL_PROTOCOLS = /^(https?:|mailto:|tel:|\/|#)/i;

/**
 * Escapes untrusted or dynamic text for safe insertion into HTML template strings.
 *
 * @param {unknown} value
 * @returns {string}
 */
export function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value).replace(/[&<>"']/g, (char) => HTML_ESCAPE_MAP[char]);
}

/**
 * Returns a sanitized URL string suitable for an href attribute.
 *
 * @param {string} href
 * @returns {string}
 */
function sanitizeHref(href) {
  const trimmed = String(href ?? '').trim();
  if (!trimmed) return '#';
  return SAFE_URL_PROTOCOLS.test(trimmed) ? trimmed : '#';
}

/**
 * Returns the first matching element within root.
 *
 * @template {Element} T
 * @param {string} selector
 * @param {ParentNode} [root=document]
 * @returns {T | null}
 */
export function qs(selector, root = document) {
  return root.querySelector(selector);
}

/**
 * Returns all matching elements within root as a plain Array.
 *
 * @template {Element} T
 * @param {string} selector
 * @param {ParentNode} [root=document]
 * @returns {T[]}
 */
export function qsa(selector, root = document) {
  return Array.from(root.querySelectorAll(selector));
}

/**
 * Attaches an event listener and returns a cleanup function that removes it.
 *
 * @param {EventTarget | null | undefined} target
 * @param {string} event
 * @param {EventListenerOrEventListenerObject} handler
 * @param {boolean | AddEventListenerOptions} [options]
 * @returns {() => void}
 */
export function on(target, event, handler, options) {
  if (!target || typeof target.addEventListener !== 'function') {
    return () => {};
  }
  target.addEventListener(event, handler, options);
  return () => target.removeEventListener(event, handler, options);
}

/**
 * Renders a list of link descriptors (external, pdf, download, or internal)
 * as escaped HTML anchor elements.
 *
 * @param {Array<{
 *   label: string,
 *   href: string,
 *   kind?: 'external' | 'pdf' | 'download' | 'internal',
 *   primary?: boolean,
 *   title?: string,
 *   filename?: string,
 *   ariaLabel?: string
 * }>} links
 * @param {{
 *   baseClass?: string,
 *   primaryClass?: string,
 *   secondaryClass?: string,
 *   showArrow?: boolean
 * }} [options]
 * @returns {string}
 */
export function renderLinks(links = [], options = {}) {
  if (!Array.isArray(links) || links.length === 0) return '';

  const {
    baseClass = 'ed-link',
    primaryClass = 'is-primary',
    secondaryClass = '',
    showArrow = true,
  } = options;

  return links
    .map((link) => {
      const href = escapeHtml(sanitizeHref(link.href));
      const label = escapeHtml(link.label);
      const cls = [baseClass, link.primary ? primaryClass : secondaryClass]
        .filter(Boolean)
        .join(' ');
      const attrs = [`href="${href}"`, `class="${escapeHtml(cls)}"`];

      if (link.ariaLabel) {
        attrs.push(`aria-label="${escapeHtml(link.ariaLabel)}"`);
      }

      let arrow = '';

      if (link.kind === 'pdf') {
        attrs.push('target="_blank"', 'rel="noopener noreferrer"', 'data-open-pdf');
        if (link.title) {
          attrs.push(`data-pdf-title="${escapeHtml(link.title)}"`);
        }
        if (link.filename) {
          attrs.push(`data-pdf-filename="${escapeHtml(link.filename)}"`);
        }
        if (showArrow) arrow = ' <span aria-hidden="true">↗</span>';
      } else if (link.kind === 'external') {
        attrs.push('target="_blank"', 'rel="noopener noreferrer"');
        if (showArrow) arrow = ' <span aria-hidden="true">↗</span>';
      } else if (link.kind === 'download') {
        if (link.filename) {
          attrs.push(`download="${escapeHtml(link.filename)}"`);
        } else {
          attrs.push('download');
        }
        if (showArrow) arrow = ' <span aria-hidden="true">↓</span>';
      }

      return `<a ${attrs.join(' ')}>${label}${arrow}</a>`;
    })
    .join('');
}

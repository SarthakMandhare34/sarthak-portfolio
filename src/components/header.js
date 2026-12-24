/**
 * @file header.js
 * @description Editorial masthead, reading-progress hairline, and accessible mobile navigation drawer.
 * Export renderMobileNav() separately so main.js can mount it outside [data-page-shell]
 * for airtight inert background handling.
 */

import { CONTACT, NAV_ITEMS, PERSON, RESUME } from '../data/portfolio.js';
import { escapeHtml } from '../utils/dom.js';
import { iconClose, iconDocument, iconMenu, iconMoon, iconSun } from './icons.js';

export function renderHeader() {
  const navLinks = NAV_ITEMS.map(
    (item) =>
      `<a class="nav-link" href="${escapeHtml(item.href)}" data-nav-link="${escapeHtml(item.id)}">` +
      `<span class="nav-num mono" aria-hidden="true">${escapeHtml(item.num)}</span>` +
      `<span>${escapeHtml(item.label)}</span>` +
      `</a>`,
  ).join('');

  return `
    <header class="site-header" data-header>
      <div class="reading-progress" data-reading-progress aria-hidden="true"></div>
      <div class="container header-inner">
        <a class="brand-link" href="#top" aria-label="${escapeHtml(PERSON.name)} — Home">
          <span class="brand-mark serif">${escapeHtml(PERSON.shortName)}</span>
          <span class="brand-meta mono">${escapeHtml(PERSON.edition)}</span>
        </a>

        <nav class="site-nav" aria-label="Primary navigation">
          ${navLinks}
        </nav>

        <div class="header-actions">
          <button
            type="button"
            class="theme-toggle"
            data-theme-toggle
            aria-pressed="false"
            aria-label="Switch to dark theme"
            title="Switch light or dark theme"
          >
            ${iconSun(16)}
            ${iconMoon(16)}
          </button>

          <a
            class="btn-nav-resume"
            href="${escapeHtml(RESUME.url)}"
            target="_blank"
            rel="noopener noreferrer"
            data-open-resume
            data-pdf-title="${escapeHtml(RESUME.title)}"
            data-pdf-filename="${escapeHtml(RESUME.filename)}"
          >
            ${iconDocument(13)}
            <span>Resume</span>
          </a>

          <button
            type="button"
            class="nav-menu-btn"
            data-nav-toggle
            aria-expanded="false"
            aria-controls="mobile-nav"
            aria-label="Open navigation menu"
          >
            ${iconMenu(18)}
          </button>
        </div>
      </div>
    </header>
  `;
}

export function renderMobileNav() {
  const drawerLinks = NAV_ITEMS.map(
    (item) =>
      `<li>` +
      `<a class="mobile-nav-link" href="${escapeHtml(item.href)}" data-nav-link="${escapeHtml(item.id)}" data-nav-close>` +
      `<span class="mobile-nav-num mono" aria-hidden="true">${escapeHtml(item.num)}</span>` +
      `<span class="mobile-nav-label serif">${escapeHtml(item.label)}</span>` +
      `</a>` +
      `</li>`,
  ).join('');

  return `
    <div class="mobile-nav" id="mobile-nav" data-mobile-nav hidden>
      <div class="mobile-nav-backdrop" data-nav-close aria-hidden="true"></div>
      <div
        class="mobile-nav-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Site navigation"
      >
        <div class="mobile-nav-header">
          <span class="mono eyebrow">${escapeHtml(PERSON.edition)}</span>
          <button
            type="button"
            class="mobile-nav-close"
            data-nav-close
            aria-label="Close navigation menu"
          >
            ${iconClose(18)}
          </button>
        </div>

        <nav aria-label="Mobile navigation">
          <ul class="mobile-nav-list">
            ${drawerLinks}
          </ul>
        </nav>

        <div class="mobile-nav-footer">
          <a
            class="btn btn-primary"
            href="${escapeHtml(RESUME.url)}"
            target="_blank"
            rel="noopener noreferrer"
            data-open-resume
            data-pdf-title="${escapeHtml(RESUME.title)}"
            data-pdf-filename="${escapeHtml(RESUME.filename)}"
          >
            ${iconDocument(14)}
            <span>View Resume</span>
          </a>
          <div class="mobile-nav-meta">
            <a class="link-editorial" href="${escapeHtml(CONTACT.mailtoUrl)}">${escapeHtml(CONTACT.email)}</a>
            <a class="link-editorial" href="${escapeHtml(CONTACT.phoneHref)}">${escapeHtml(CONTACT.phoneDisplay)}</a>
          </div>
        </div>
      </div>
    </div>
  `;
}

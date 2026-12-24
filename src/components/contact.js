/**
 * @file contact.js
 * @description Editorial correspondence colophon with genuine direct contact methods:
 * mailto, Gmail webmail compose, tel, copy buttons, GitHub, LinkedIn, and Resume view/download.
 * Strictly zero fake contact forms or submission inputs.
 */

import { CONTACT, PERSON, RESUME } from '../data/portfolio.js';
import { escapeHtml } from '../utils/dom.js';
import {
  iconArrowUpRight,
  iconCheck,
  iconCopy,
  iconDocument,
  iconDownload,
  iconMail,
  iconPhone,
} from './icons.js';

export function renderContact() {
  return `
    <section class="section contact rule-top" id="contact" aria-labelledby="contact-heading">
      <div class="container">
        <div class="contact-header reveal">
          <p class="section-kicker mono">05 / Contact</p>
          <h2 class="contact-headline serif" id="contact-heading">
            Open to developer roles &amp; <em class="italic">software</em> projects.
          </h2>
          <p class="contact-lead">
            ${escapeHtml(PERSON.availabilityNote)} Reach out directly by email, phone, or either profile below.
          </p>
        </div>

        <div class="directory reveal" role="list" aria-label="Direct contact directory">
          <div class="directory-row" role="listitem">
            <span class="directory-label mono">Email</span>
            <div class="directory-value">
              <a class="directory-primary serif" href="${escapeHtml(CONTACT.mailtoUrl)}">
                ${escapeHtml(CONTACT.email)}
              </a>
              <span class="directory-note">${escapeHtml(CONTACT.responseNote)}</span>
            </div>
            <div class="directory-actions">
              <button
                type="button"
                class="copy-btn mono"
                data-copy-text="${escapeHtml(CONTACT.email)}"
                data-copy-label="email address"
              >
                ${iconCopy(13)}
                ${iconCheck(13)}
                <span data-copy-feedback>Copy</span>
              </button>
              <a
                class="link-editorial"
                href="${escapeHtml(CONTACT.gmailUrl)}"
                target="_blank"
                rel="noopener noreferrer"
              >
                ${iconMail(13)}
                <span>Open in Gmail</span>
                ${iconArrowUpRight(13)}
              </a>
            </div>
          </div>

          <div class="directory-row" role="listitem">
            <span class="directory-label mono">Phone</span>
            <div class="directory-value">
              <a class="directory-primary serif" href="${escapeHtml(CONTACT.phoneHref)}">
                ${escapeHtml(CONTACT.phoneDisplay)}
              </a>
              <span class="directory-note">India Standard Time (IST, UTC+5:30)</span>
            </div>
            <div class="directory-actions">
              <button
                type="button"
                class="copy-btn mono"
                data-copy-text="${escapeHtml(CONTACT.phoneRaw)}"
                data-copy-label="phone number"
              >
                ${iconCopy(13)}
                ${iconCheck(13)}
                <span data-copy-feedback>Copy</span>
              </button>
              <a class="link-editorial" href="${escapeHtml(CONTACT.phoneHref)}">
                ${iconPhone(13)}
                <span>Call now</span>
              </a>
            </div>
          </div>

          <div class="directory-row" role="listitem">
            <span class="directory-label mono">Profiles</span>
            <div class="directory-value">
              <div class="directory-profiles">
                <a
                  class="directory-primary serif"
                  href="${escapeHtml(CONTACT.githubUrl)}"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>GitHub</span>
                  ${iconArrowUpRight(15)}
                </a>
                <span class="directory-sep" aria-hidden="true">/</span>
                <a
                  class="directory-primary serif"
                  href="${escapeHtml(CONTACT.linkedinUrl)}"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>LinkedIn</span>
                  ${iconArrowUpRight(15)}
                </a>
              </div>
              <span class="directory-note">Code projects, work history, and profile</span>
            </div>
            <div class="directory-actions">
              <span class="mono directory-handle">@${escapeHtml(CONTACT.githubHandle)}</span>
            </div>
          </div>

          <div class="directory-row" role="listitem">
            <span class="directory-label mono">Resume</span>
            <div class="directory-value">
              <span class="directory-primary serif">${escapeHtml(RESUME.filename)}</span>
              <span class="directory-note">PDF file · View here or download</span>
            </div>
            <div class="directory-actions">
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
                <span>View PDF</span>
              </a>
              <button
                type="button"
                class="btn btn-quiet"
                data-download-pdf
                data-url="${escapeHtml(RESUME.url)}"
                data-filename="${escapeHtml(RESUME.filename)}"
              >
                ${iconDownload(14)}
                <span>Download</span>
              </button>
            </div>
          </div>

          <div class="directory-row" role="listitem">
            <span class="directory-label mono">Location</span>
            <div class="directory-value">
              <span class="directory-primary serif">${escapeHtml(PERSON.location)}</span>
              <span class="directory-note">Available for on-site, hybrid, and remote roles</span>
            </div>
            <div class="directory-actions">
              <span class="mono directory-handle">${escapeHtml(PERSON.year)}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

/**
 * @file credentials.js
 * @description Chronological editorial curriculum vitae: degree entry with academic facts
 * and spoken languages, followed by two AICTE internship entries with certificate previews.
 */

import { EDUCATION, INTERNSHIPS } from '../data/portfolio.js';
import { escapeHtml } from '../utils/dom.js';
import { iconArrowUpRight, iconDocument } from './icons.js';

function renderEducationEntry() {
  const stats = EDUCATION.facts
    .map(
      (fact) => `
        <div class="cv-stat">
          <span class="cv-stat-value serif">${escapeHtml(fact.value)}</span>
          <span class="cv-stat-label mono">${escapeHtml(fact.label)}</span>
        </div>
      `,
    )
    .join('');

  const languages = EDUCATION.languages
    .map(
      (lang) =>
        `<span class="cv-lang">${escapeHtml(lang.name)} <em class="serif italic">${escapeHtml(lang.level)}</em></span>`,
    )
    .join('<span class="cv-lang-sep" aria-hidden="true">·</span>');

  return `
    <article class="cv-entry cv-entry--education reveal">
      <div class="cv-date">
        <span class="mono cv-period">${escapeHtml(EDUCATION.status)}</span>
        <span class="mono cv-subdate">Class of ${escapeHtml(EDUCATION.expectedGraduation)}</span>
      </div>

      <div class="cv-content">
        <p class="eyebrow cv-kicker">Education</p>
        <h3 class="cv-role serif">${escapeHtml(EDUCATION.degree)}</h3>
        <p class="cv-org">${escapeHtml(EDUCATION.institution)} — ${escapeHtml(EDUCATION.location)}</p>

        <div class="cv-stats" aria-label="Academic record">
          ${stats}
        </div>

        <p class="cv-languages">
          <span class="mono cv-languages-label">Languages</span>
          <span class="cv-languages-list">${languages}</span>
        </p>
      </div>
    </article>
  `;
}

function renderInternshipEntry(item) {
  const cert = item.certificate;
  const issuedPart = item.issued
    ? `<span class="cv-cert-sep" aria-hidden="true">·</span><span>Issued ${escapeHtml(item.issued)}</span>`
    : '';

  return `
    <article class="cv-entry reveal">
      <div class="cv-date">
        <span class="mono cv-period">${escapeHtml(item.period)}</span>
        <span class="mono cv-subdate">${escapeHtml(item.duration)}</span>
      </div>

      <div class="cv-content">
        <p class="eyebrow cv-kicker">${escapeHtml(item.issuer)}</p>
        <h3 class="cv-role serif">${escapeHtml(item.program)}</h3>
        <p class="cv-org serif italic">${escapeHtml(item.focus)}</p>
        <p class="cv-summary">${escapeHtml(item.summary)}</p>

        <div class="cv-cert-row">
          <p class="cv-cert-id mono">
            <span>${escapeHtml(item.credentialLabel)}: <strong>${escapeHtml(item.credentialId)}</strong></span>
            ${issuedPart}
          </p>

          <div class="cv-actions">
            <a
              class="btn btn-quiet"
              href="${escapeHtml(cert.href)}"
              target="_blank"
              rel="noopener noreferrer"
              data-open-pdf
              data-pdf-title="${escapeHtml(cert.title)}"
              data-pdf-filename="${escapeHtml(cert.filename)}"
            >
              ${iconDocument(14)}
              <span>${escapeHtml(cert.label)}</span>
            </a>

            <a
              class="link-editorial"
              href="${escapeHtml(cert.href)}"
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>Open PDF</span>
              ${iconArrowUpRight(13)}
            </a>
          </div>
        </div>
      </div>
    </article>
  `;
}

export function renderCredentials() {
  const internshipRows = INTERNSHIPS.map(renderInternshipEntry).join('');

  return `
    <section class="section credentials rule-top" id="credentials" aria-labelledby="credentials-heading">
      <div class="container section-spread">
        <div class="section-index">
          <p class="section-kicker mono">04 / Education &amp; Internships</p>
          <h2 class="section-heading serif" id="credentials-heading">
            Education &amp; <em class="italic">experience.</em>
          </h2>
          <p class="section-note">
            My college degree along with two AICTE online internships focused on AI.
          </p>
        </div>

        <div class="cv-list">
          ${renderEducationEntry()}
          ${internshipRows}
        </div>
      </div>
    </section>
  `;
}

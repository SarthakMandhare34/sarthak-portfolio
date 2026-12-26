/**
 * @file app.js
 * @description Semantic one-page portfolio markup for the #FFF0DC / #790B13 / #2B1416
 * Bebas Neue + Instrument Sans paint-brush portfolio. Pure JavaScript — no TypeScript.
 */

import {
  CONTACT,
  JOURNEY,
  PERSON,
  PORTRAIT,
  PROJECTS,
  RESUME,
  SKILLS,
  STATS,
} from '../data/portfolio.js';
import {
  getStatIcon,
  iconArrowRight,
  iconArrowUp,
  iconClose,
  iconCopy,
  iconDocument,
  iconDownload,
  iconExternal,
} from './icons.js';
import { renderMockup } from './mockups.js';

const escapeHtml = (value) =>
  String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

function renderHeroSection() {
  const statsMarkup = STATS.map(
    (stat, index) => `
      <li class="stat-band" data-paint-band="hero-stat-${index + 1}">
        <span class="stat-band__icon" aria-hidden="true">${getStatIcon(stat.icon, 22)}</span>
        <span class="stat-band__body">
          <strong class="stat-band__value" data-count-to="${escapeHtml(stat.count)}">${escapeHtml(stat.display)}</strong>
          <span class="stat-band__label">${escapeHtml(stat.label)}</span>
        </span>
      </li>`
  ).join('');

  return `
    <section class="hero" id="top" data-paint-section="hero" aria-labelledby="hero-name">
      <div class="hero__word-wrap">
        <p class="hero__word" data-paint-letters="hero" data-brush-budget="2" aria-hidden="true">${escapeHtml(PERSON.heroWord)}</p>
      </div>

      <div class="hero__inner">
        <div class="hero__left">
          <p class="eyebrow hero__role" data-paint-band="hero-role">${escapeHtml(PERSON.role)}</p>
          <h1 class="hero__name" id="hero-name" data-paint-letters="hero" data-brush-budget="3" aria-label="${escapeHtml(PERSON.name)}.">
            <span class="hero__name-line">${escapeHtml(PERSON.displayLines[0])}</span>
            <span class="hero__name-line">${escapeHtml(PERSON.displayLines[1])}</span>
          </h1>
          <p class="hero__intro" data-paint-band="hero-intro">${escapeHtml(PERSON.intro)}</p>
          <div class="hero__cta-wrap" data-paint-band="hero-cta">
            <a class="pill-btn pill-btn--primary hero__cta" href="#projects">
              <span>See projects</span>
              <span class="pill-btn__arrow" aria-hidden="true">${iconArrowRight(15)}</span>
            </a>
          </div>
        </div>

        <div class="hero__center">
          <figure class="portrait-print" data-paint-portrait>
            <span class="portrait-print__tape portrait-print__tape--left" aria-hidden="true"></span>
            <span class="portrait-print__tape portrait-print__tape--right" aria-hidden="true"></span>
            <div class="portrait-print__frame">
              <img
                class="portrait-print__img portrait-print__img--sketch"
                src="${escapeHtml(PORTRAIT.sketchSrc)}"
                width="${escapeHtml(PORTRAIT.width)}"
                height="${escapeHtml(PORTRAIT.height)}"
                alt=""
                aria-hidden="true"
                data-paint-sketch
                decoding="sync"
                fetchpriority="high"
              />
              <img
                class="portrait-print__img portrait-print__img--color"
                src="${escapeHtml(PORTRAIT.colorSrc)}"
                width="${escapeHtml(PORTRAIT.width)}"
                height="${escapeHtml(PORTRAIT.height)}"
                alt="${escapeHtml(PORTRAIT.alt)}"
                data-paint-color
                decoding="sync"
                fetchpriority="high"
              />
            </div>
          </figure>
        </div>

        <div class="hero__right">
          <ul class="stat-list" aria-label="Key numbers">
            ${statsMarkup}
          </ul>
        </div>
      </div>
    </section>
  `;
}

function renderProjectLinks(links) {
  return links
    .map((link) => {
      if (link.kind === 'pdf') {
        return `
          <button
            type="button"
            class="text-link project-card__link"
            data-open-pdf="${escapeHtml(link.href)}"
            data-pdf-title="${escapeHtml(link.title)}"
            data-pdf-filename="${escapeHtml(link.filename)}"
          >
            <span>${escapeHtml(link.label)}</span>
            ${iconDocument(13)}
          </button>`;
      }

      return `
        <a
          class="text-link project-card__link"
          href="${escapeHtml(link.href)}"
          target="_blank"
          rel="noopener noreferrer"
        >
          <span>${escapeHtml(link.label)}</span>
          ${iconExternal(12)}
        </a>`;
    })
    .join('');
}

function renderProjectsSection() {
  const cardsMarkup = PROJECTS.map((project) => {
    const tagsMarkup = project.stack
      .map((item) => `<li class="project-tag">${escapeHtml(item)}</li>`)
      .join('');

    const mediaMarkup = project.image
      ? `<img
          class="project-card__img"
          src="${escapeHtml(project.image)}"
          width="${escapeHtml(project.imageWidth)}"
          height="${escapeHtml(project.imageHeight)}"
          alt="${escapeHtml(project.imageAlt || project.title)}"
          loading="lazy"
          decoding="async"
        />`
      : renderMockup(project.mockup);

    return `
      <article class="project-card" data-paint-band="project-${escapeHtml(project.id)}" data-project-id="${escapeHtml(project.id)}">
        <div class="project-card__mockup">
          ${mediaMarkup}
        </div>
        <div class="project-card__info">
          <p class="eyebrow project-card__meta">
            <span>${escapeHtml(project.type)}</span>
            <span class="project-card__dot" aria-hidden="true">·</span>
            <span>${escapeHtml(project.year)}</span>
            <span class="project-card__dot" aria-hidden="true">·</span>
            <span>${escapeHtml(project.context)}</span>
          </p>
          <h3 class="project-card__title">${escapeHtml(project.title)}</h3>
          <p class="project-card__subtitle">${escapeHtml(project.subtitle)}</p>
          <p class="project-card__desc">${escapeHtml(project.description)}</p>
          <div class="project-card__footer">
            <ul class="project-card__tags" aria-label="Technologies used in ${escapeHtml(project.title)}">
              ${tagsMarkup}
            </ul>
            <div class="project-card__links">
              ${renderProjectLinks(project.links)}
            </div>
          </div>
        </div>
      </article>`;
  }).join('');

  return `
    <section class="projects" id="projects" data-paint-section="projects" aria-labelledby="projects-heading">
      <div class="section-bg-layer projects__bg" data-paint-bg="projects-bg" aria-hidden="true"></div>
      <div class="section-content projects__content">
        <h2 class="section-heading section-heading--light projects__heading" id="projects-heading" data-paint-letters="heading" data-brush-budget="3">PROJECTS</h2>
        <div class="projects__grid">
          ${cardsMarkup}
        </div>
      </div>
    </section>
  `;
}

function renderSkillsSection() {
  const cardsMarkup = SKILLS.map((category) => {
    const itemsMarkup = category.items
      .map((item) => `<li class="skill-chip">${escapeHtml(item)}</li>`)
      .join('');

    return `
      <article class="skill-card" data-paint-band="skill-${escapeHtml(category.num)}">
        <div class="skill-card__header">
          <span class="eyebrow skill-card__num">${escapeHtml(category.num)}</span>
          <h3 class="skill-card__title">${escapeHtml(category.title)}</h3>
        </div>
        <ul class="skill-card__items">
          ${itemsMarkup}
        </ul>
      </article>`;
  }).join('');

  return `
    <section class="skills" id="skills" data-paint-section="skills" aria-labelledby="skills-heading">
      <div class="section-content skills__content">
        <h2 class="section-heading skills__heading" id="skills-heading" data-paint-letters="heading" data-brush-budget="3">TECHNICAL SKILLS</h2>
        <div class="skills__grid">
          ${cardsMarkup}
        </div>
      </div>
    </section>
  `;
}

function renderJourneySection() {
  const entriesMarkup = JOURNEY.map((entry, index) => {
    const certActions = entry.certificate
      ? `
        <div class="journey-item__actions">
          <button
            type="button"
            class="text-link journey-item__cert"
            data-open-pdf="${escapeHtml(entry.certificate.href)}"
            data-pdf-title="${escapeHtml(entry.certificate.title)}"
            data-pdf-filename="${escapeHtml(entry.certificate.filename)}"
          >
            <span>${escapeHtml(entry.certificate.label)}</span>
            ${iconDocument(12)}
          </button>
          <a
            class="text-link journey-item__download"
            href="${escapeHtml(entry.certificate.href)}"
            download="${escapeHtml(entry.certificate.filename)}"
            data-download-pdf="${escapeHtml(entry.certificate.href)}"
            data-pdf-filename="${escapeHtml(entry.certificate.filename)}"
          >
            <span>${escapeHtml(entry.certificate.downloadLabel)}</span>
            ${iconDownload(12)}
          </a>
        </div>`
      : '';

    return `
      <li class="journey-item" data-paint-band="journey-${index + 1}">
        <span class="eyebrow journey-item__period">${escapeHtml(entry.period)}</span>
        <div class="journey-item__body">
          <h3 class="journey-item__title">${escapeHtml(entry.title)}</h3>
          <p class="journey-item__subtitle">${escapeHtml(entry.subtitle)}</p>
          <p class="journey-item__note">${escapeHtml(entry.note)}</p>
          <p class="journey-item__meta">${escapeHtml(entry.meta)}</p>
          ${certActions}
        </div>
      </li>`;
  }).join('');

  return `
    <section class="journey" id="journey" data-paint-section="journey" aria-labelledby="journey-heading">
      <div class="section-content journey__content">
        <h2 class="section-heading journey__heading" id="journey-heading" data-paint-letters="heading" data-brush-budget="3">JOURNEY</h2>

        <div class="notebook-page">
          <div class="notebook-page__paper" data-paint-bg="journey-paper" aria-hidden="true">
            <span class="notebook-page__holes">
              <span class="notebook-page__hole"></span>
              <span class="notebook-page__hole"></span>
              <span class="notebook-page__hole"></span>
              <span class="notebook-page__hole"></span>
              <span class="notebook-page__hole"></span>
            </span>
            <span class="notebook-page__margin"></span>
          </div>
          <ol class="journey-list">
            ${entriesMarkup}
          </ol>
        </div>
      </div>
    </section>
  `;
}

function renderContactSection() {
  return `
    <section class="contact" id="contact" data-paint-section="contact" aria-labelledby="contact-heading">
      <div class="section-content contact__content">
        <h2 class="section-heading contact__heading" id="contact-heading" data-paint-letters="heading" data-brush-budget="3">CONTACT</h2>
        <p class="contact__lead" data-paint-band="contact-lead">${escapeHtml(CONTACT.availabilityNote)}</p>

        <div class="contact__layout">
          <div class="contact__rows">
            <div class="contact-row" data-paint-band="contact-email">
              <span class="eyebrow contact-row__label">EMAIL</span>
              <div class="contact-row__main">
                <a class="contact-row__value" href="${escapeHtml(CONTACT.mailtoUrl)}">${escapeHtml(CONTACT.email)}</a>
                <p class="contact-row__sub">${escapeHtml(CONTACT.emailNote)}</p>
                <div class="contact-row__actions">
                  <a class="text-link" href="${escapeHtml(CONTACT.gmailUrl)}" target="_blank" rel="noopener noreferrer">
                    <span>Open in Gmail</span>
                    ${iconExternal(12)}
                  </a>
                  <button
                    type="button"
                    class="text-link copy-btn"
                    data-copy-text="${escapeHtml(CONTACT.email)}"
                    data-copy-label="Email"
                  >
                    ${iconCopy(13)}
                    <span data-copy-feedback>Copy</span>
                  </button>
                </div>
              </div>
            </div>

            <div class="contact-row" data-paint-band="contact-phone">
              <span class="eyebrow contact-row__label">PHONE</span>
              <div class="contact-row__main">
                <a class="contact-row__value" href="${escapeHtml(CONTACT.phoneHref)}">${escapeHtml(CONTACT.phoneDisplay)}</a>
                <p class="contact-row__sub">${escapeHtml(CONTACT.phoneNote)}</p>
                <div class="contact-row__actions">
                  <a class="text-link" href="${escapeHtml(CONTACT.phoneHref)}">
                    <span>Call now</span>
                    ${iconArrowRight(12)}
                  </a>
                  <button
                    type="button"
                    class="text-link copy-btn"
                    data-copy-text="${escapeHtml(CONTACT.phoneRaw)}"
                    data-copy-label="Phone"
                  >
                    ${iconCopy(13)}
                    <span data-copy-feedback>Copy</span>
                  </button>
                </div>
              </div>
            </div>

            <div class="contact-row" data-paint-band="contact-links">
              <span class="eyebrow contact-row__label">LINKS &amp; RESUME</span>
              <div class="contact-row__main contact-row__links">
                <a class="text-link text-link--strong" href="${escapeHtml(CONTACT.githubUrl)}" target="_blank" rel="noopener noreferrer">
                  <span>GitHub (${escapeHtml(CONTACT.githubHandle)})</span>
                  ${iconExternal(12)}
                </a>
                <a class="text-link text-link--strong" href="${escapeHtml(CONTACT.linkedinUrl)}" target="_blank" rel="noopener noreferrer">
                  <span>LinkedIn</span>
                  ${iconExternal(12)}
                </a>
                <button
                  type="button"
                  class="text-link text-link--strong"
                  data-open-resume
                  data-pdf-url="${escapeHtml(RESUME.url)}"
                  data-pdf-title="${escapeHtml(RESUME.title)}"
                  data-pdf-filename="${escapeHtml(RESUME.filename)}"
                >
                  <span>View resume</span>
                  ${iconDocument(13)}
                </button>
                <a
                  class="text-link text-link--strong"
                  href="${escapeHtml(RESUME.url)}"
                  download="${escapeHtml(RESUME.filename)}"
                  data-download-pdf="${escapeHtml(RESUME.url)}"
                  data-pdf-filename="${escapeHtml(RESUME.filename)}"
                >
                  <span>Download PDF</span>
                  ${iconDownload(13)}
                </a>
              </div>
            </div>

            <div class="contact-row" data-paint-band="contact-location">
              <span class="eyebrow contact-row__label">LOCATION</span>
              <div class="contact-row__main">
                <span class="contact-row__value">${escapeHtml(CONTACT.location)}</span>
                <p class="contact-row__sub">${escapeHtml(CONTACT.locationNote)}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderFooter() {
  return `
    <footer class="site-footer">
      <div class="site-footer__inner">
        <p class="site-footer__copy">${escapeHtml(PERSON.copyright)}</p>
        <div class="site-footer__return">
          <div class="brush-dock" data-brush-dock aria-hidden="true"></div>
          <a class="back-to-top" href="#top" data-back-to-top>
            <span>Back to top</span>
            <span class="back-to-top__arrow" aria-hidden="true">${iconArrowUp(14)}</span>
          </a>
        </div>
      </div>
    </footer>
  `;
}

function renderGlobalLayers() {
  return `
    <div class="brush-stage" data-brush-stage aria-hidden="true"></div>

    <div class="paint-status" data-paint-status role="status" aria-live="polite" aria-atomic="true">
      <span class="paint-status__dot" aria-hidden="true"></span>
      <span class="paint-status__item" data-status-brushes>0 brushes painting</span>
      <span class="paint-status__sep" aria-hidden="true">·</span>
      <span class="paint-status__item" data-status-layers>0 / 0 layers</span>
    </div>

    <div class="pdf-modal" data-pdf-modal role="dialog" aria-modal="true" aria-labelledby="pdf-modal-title" hidden>
      <div class="pdf-modal__backdrop" data-pdf-close></div>
      <div class="pdf-modal__dialog">
        <div class="pdf-modal__header">
          <h2 class="pdf-modal__title" id="pdf-modal-title" data-pdf-modal-title>${escapeHtml(RESUME.title)}</h2>
          <div class="pdf-modal__actions">
            <a class="text-link" href="${escapeHtml(RESUME.url)}" target="_blank" rel="noopener noreferrer" data-pdf-modal-open>
              <span>Open tab</span>
              ${iconExternal(12)}
            </a>
            <a
              class="text-link"
              href="${escapeHtml(RESUME.url)}"
              download="${escapeHtml(RESUME.filename)}"
              data-pdf-modal-download
              data-download-pdf="${escapeHtml(RESUME.url)}"
              data-pdf-filename="${escapeHtml(RESUME.filename)}"
            >
              <span>Download</span>
              ${iconDownload(12)}
            </a>
            <button type="button" class="icon-btn pdf-modal__close" data-pdf-close aria-label="Close preview">
              ${iconClose(18)}
            </button>
          </div>
        </div>
        <div class="pdf-modal__body">
          <iframe class="pdf-modal__frame" data-pdf-modal-frame title="Document preview" loading="lazy"></iframe>
        </div>
      </div>
    </div>

    <div class="toast" data-toast role="status" aria-live="polite" hidden></div>
  `;
}

export function renderApp() {
  return `
    <main id="main-content" class="page-main">
      ${renderHeroSection()}
      ${renderProjectsSection()}
      ${renderSkillsSection()}
      ${renderJourneySection()}
      ${renderContactSection()}
    </main>
    ${renderFooter()}
    ${renderGlobalLayers()}
  `;
}

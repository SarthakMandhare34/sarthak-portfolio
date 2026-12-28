/**
 * @file app.js
 * @description Semantic one-page portfolio markup for the dual-theme
 * (Dark #02225D & Light Sky Blue #E6F3FC) Code-to-Design Live Compiler portfolio.
 * Pure JavaScript — strictly READ-ONLY code views, zero fake forms.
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
import { getProjectReadOnlyCode, highlightCode } from '../compiler/liveEditor.js';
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

const LINE_COUNT = 64;

const escapeHtml = (value) =>
  String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

function renderLockIcon(size = 11) {
  return `
    <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
      <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
    </svg>
  `.trim();
}

function renderTopNavbar() {
  return `
    <header class="site-navbar" data-site-navbar>
      <div class="site-navbar__inner">
        <a class="navbar-brand" href="#hero" aria-label="${escapeHtml(PERSON.shortName)} — Home">
          <span class="navbar-brand__mark" aria-hidden="true">${escapeHtml(PERSON.initials)}</span>
          <span class="navbar-brand__name">${escapeHtml(PERSON.shortName)}</span>
        </a>

        <nav class="navbar-links" aria-label="Primary navigation">
          <a class="navbar-link is-active" href="#hero" data-nav-link aria-current="true">Hero</a>
          <a class="navbar-link" href="#projects" data-nav-link>Projects</a>
          <a class="navbar-link" href="#credentials" data-nav-link>Credentials</a>
          <a class="navbar-link" href="#contact" data-nav-link>Contact</a>
        </nav>

        <div class="navbar-actions">
          <button
            type="button"
            class="theme-toggle-btn"
            data-theme-toggle
            aria-pressed="false"
            aria-label="Switch to Light Mode"
            title="Switch to Light Mode"
          >
            <span class="theme-toggle-btn__icon" data-theme-toggle-icon aria-hidden="true">
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
            </span>
            <span class="theme-toggle-btn__label" data-theme-toggle-label>Dark</span>
          </button>

          <button
            type="button"
            class="btn btn--sm btn--primary navbar-resume-btn"
            data-open-resume
            data-pdf-url="${escapeHtml(RESUME.url)}"
            data-pdf-title="${escapeHtml(RESUME.title)}"
            data-pdf-filename="${escapeHtml(RESUME.filename)}"
          >
            ${iconDocument(13)}
            <span>Resume</span>
          </button>
        </div>
      </div>
    </header>
  `;
}

function renderLineRail() {
  const lines = Array.from({ length: LINE_COUNT }, (_, idx) => {
    const num = String(idx + 1).padStart(2, '0');
    return `<span class="line-rail__num">${num}</span>`;
  }).join('');

  return `<aside class="line-rail" data-line-rail aria-hidden="true">${lines}</aside>`;
}

function renderBreadcrumb(path, { compilable = false } = {}) {
  const pillMarkup = compilable
    ? `<span class="compile-pill" data-compile-pill aria-live="polite">raw blueprint</span>`
    : `<span class="breadcrumb-badge">entry · read-only</span>`;

  return `
    <div class="section-breadcrumb">
      <span class="section-breadcrumb__path">${escapeHtml(path)}</span>
      ${pillMarkup}
    </div>
  `;
}

function renderRawOverlay(title, blueprintText, wireframeBlocks = 3) {
  const boxes = Array.from({ length: wireframeBlocks }, () => '<div class="compile-wireframe__box"></div>').join('');
  return `
    <div class="compile-raw" data-compile-raw aria-hidden="true">
      <div class="compile-raw__chrome">
        <span class="compile-raw__badge">compiling...</span>
        <span class="compile-raw__label">${escapeHtml(title)}</span>
      </div>
      <div class="compile-raw__body">
        <pre class="compile-raw__code"><code>${escapeHtml(blueprintText)}</code></pre>
        <div class="compile-wireframe">
          ${boxes}
        </div>
      </div>
    </div>
  `;
}

function renderHeroSection() {
  const statsMarkup = STATS.map(
    (stat) => `
      <li class="stat-band">
        <span class="stat-band__icon" aria-hidden="true">${getStatIcon(stat.icon, 20)}</span>
        <span class="stat-band__body">
          <strong class="stat-band__value">${escapeHtml(stat.display)}</strong>
          <span class="stat-band__label">${escapeHtml(stat.label)}</span>
        </span>
      </li>`
  ).join('');

  return `
    <section class="hero" id="hero" aria-labelledby="hero-name">
      <span id="top" class="sr-only">Top of page</span>
      <div class="section-content hero__content">
        ${renderBreadcrumb('src / hero.tsx')}

        <div class="hero__grid">
          <div class="hero__main">
            <ul class="hero__badges" aria-label="Role and location">
              <li class="role-badge role-badge--accent">${escapeHtml(PERSON.role)}</li>
              <li class="role-badge">${escapeHtml(PERSON.specialty)}</li>
              <li class="role-badge">${escapeHtml(PERSON.shortLocation)}</li>
            </ul>

            <div class="hero__availability-wrap">
              <span class="hero__status-dot" aria-hidden="true"></span>
              <p class="hero__availability">${escapeHtml(CONTACT.availabilityNote)}</p>
            </div>

            <h1 class="hero__headline" id="hero-name">${escapeHtml(PERSON.name)}</h1>

            <p class="hero__intro">${escapeHtml(PERSON.intro)}</p>

            <div class="hero__actions">
              <a class="btn btn--primary" href="#projects">
                <span>View Projects</span>
                ${iconArrowRight(15)}
              </a>

              <button
                type="button"
                class="btn btn--secondary"
                data-open-resume
                data-pdf-url="${escapeHtml(RESUME.url)}"
                data-pdf-title="${escapeHtml(RESUME.title)}"
                data-pdf-filename="${escapeHtml(RESUME.filename)}"
              >
                ${iconDocument(14)}
                <span>Resume PDF</span>
              </button>

              <button
                type="button"
                class="btn btn--ghost copy-btn"
                data-copy-text="${escapeHtml(CONTACT.email)}"
                data-copy-label="Email"
              >
                ${iconCopy(14)}
                <span data-copy-feedback>Copy Email</span>
              </button>
            </div>
          </div>

          <div class="hero__visual">
            <figure class="portrait-card">
              <div class="portrait-card__header" aria-hidden="true">
                <span class="portrait-card__dots">
                  <span></span><span></span><span></span>
                </span>
                <span class="portrait-card__file">portrait.png</span>
              </div>
              <div class="portrait-card__frame">
                <img
                  class="portrait-card__img"
                  src="${escapeHtml(PORTRAIT.colorSrc)}"
                  width="${escapeHtml(PORTRAIT.width)}"
                  height="${escapeHtml(PORTRAIT.height)}"
                  alt="${escapeHtml(PORTRAIT.alt)}"
                  decoding="sync"
                  fetchpriority="high"
                />
              </div>
            </figure>
          </div>
        </div>

        <ul class="hero-stats" aria-label="Key metrics">
          ${statsMarkup}
        </ul>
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

function buildProjectsBlueprint() {
  const summary = PROJECTS.map((p) => ({
    id: p.id,
    title: p.title,
    type: p.type,
    year: p.year,
    stack: p.stack.slice(0, 4),
  }));

  return [
    `// READ-ONLY — Generated from src/data/portfolio.js`,
    `export const ProjectsGrid = ${JSON.stringify(summary, null, 2)};`,
  ].join('\n');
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

    const readOnlyJson = getProjectReadOnlyCode(project);

    return `
      <article class="project-card" data-project-card data-project-id="${escapeHtml(project.id)}">
        <div class="project-card__topbar">
          <div class="project-card__meta">
            <span class="project-card__num">${escapeHtml(project.num)}</span>
            <span class="project-card__dot" aria-hidden="true">·</span>
            <span class="project-card__type">${escapeHtml(project.type)}</span>
            <span class="project-card__dot" aria-hidden="true">·</span>
            <span class="project-card__year">${escapeHtml(project.year)}</span>
          </div>
          <button
            type="button"
            class="project-flip-btn"
            data-project-flip
            aria-pressed="false"
            aria-label="Inspect read-only JSON for ${escapeHtml(project.title)}"
          >
            <span aria-hidden="true">&lt;/&gt;</span> Code
          </button>
        </div>

        <div class="project-card__preview" data-project-preview>
          <div class="project-card__media">
            ${mediaMarkup}
          </div>

          <div class="project-card__body">
            <p class="project-card__context">${escapeHtml(project.context)}</p>
            <h3 class="project-card__title">${escapeHtml(project.title)}</h3>
            <p class="project-card__subtitle">${escapeHtml(project.subtitle)}</p>
            <p class="project-card__desc">${escapeHtml(project.description)}</p>

            <div class="project-card__footer">
              <ul class="project-card__tags" aria-label="${escapeHtml(project.title)} tech stack">
                ${tagsMarkup}
              </ul>
              <div class="project-card__links">
                ${renderProjectLinks(project.links)}
              </div>
            </div>
          </div>
        </div>

        <div class="project-card__code" data-project-code hidden>
          <div class="project-code__bar">
            <span class="project-code__file">${escapeHtml(project.id)}.project.json</span>
            <span class="lock-badge lock-badge--readonly" title="Strictly read-only">
              ${renderLockIcon(11)}
              Read-Only
            </span>
          </div>
          <pre class="project-code__pre"><code>${highlightCode(readOnlyJson, 'json')}</code></pre>
        </div>
      </article>
    `;
  }).join('');

  return `
    <section
      class="projects section-band section-band--band"
      id="projects"
      aria-labelledby="projects-heading"
      data-compile-section="projects"
      data-compile-state="raw"
    >
      <div class="section-content">
        ${renderBreadcrumb('src / projects / index.tsx', { compilable: true })}

        <div class="section-header">
          <h2 class="section-heading" id="projects-heading">Selected Projects</h2>
          <p class="section-lead">Full-stack apps and AI tools built with React, TypeScript, Node.js, and the Google Gemini API. Flip any card to inspect its read-only project spec.</p>
        </div>

        <div class="compile-stage">
          ${renderRawOverlay('projects.tsx', buildProjectsBlueprint(), 4)}
          <div class="compile-compiled" data-compile-compiled>
            <div class="projects__grid">
              ${cardsMarkup}
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

function buildCredentialsBlueprint() {
  const payload = {
    resume: RESUME.filename,
    credentials: JOURNEY.map((j) => ({ title: j.title, period: j.period })),
    skillGroups: SKILLS.length,
  };
  return [
    `// READ-ONLY — Generated from src/data/portfolio.js`,
    `export const credentials = ${JSON.stringify(payload, null, 2)};`,
  ].join('\n');
}

function renderCredentialsSection() {
  const educationItem = JOURNEY.find((item) => !item.certificate) || JOURNEY[0];
  const certItems = JOURNEY.filter((item) => Boolean(item.certificate));

  const certsMarkup = certItems
    .map(
      (item) => `
        <article class="cred-card">
          <span class="cred-card__period">${escapeHtml(item.period)}</span>
          <h3 class="cred-card__title">${escapeHtml(item.title)}</h3>
          <p class="cred-card__subtitle">${escapeHtml(item.subtitle)}</p>
          <p class="cred-card__note">${escapeHtml(item.note)}</p>
          <p class="cred-card__meta">${escapeHtml(item.meta)}</p>
          <div class="cred-card__actions">
            <button
              type="button"
              class="text-link text-link--strong"
              data-open-pdf="${escapeHtml(item.certificate.href)}"
              data-pdf-title="${escapeHtml(item.certificate.title)}"
              data-pdf-filename="${escapeHtml(item.certificate.filename)}"
            >
              <span>${escapeHtml(item.certificate.label)}</span>
              ${iconDocument(13)}
            </button>
            <a
              class="text-link"
              href="${escapeHtml(item.certificate.href)}"
              download="${escapeHtml(item.certificate.filename)}"
              data-download-pdf="${escapeHtml(item.certificate.href)}"
              data-pdf-filename="${escapeHtml(item.certificate.filename)}"
            >
              <span>${escapeHtml(item.certificate.downloadLabel)}</span>
              ${iconDownload(13)}
            </a>
          </div>
        </article>`
    )
    .join('');

  const skillsMarkup = SKILLS.map(
    (category) => `
      <article class="skill-card">
        <div class="skill-card__header">
          <span class="skill-card__num">${escapeHtml(category.num)}</span>
          <h4 class="skill-card__title">${escapeHtml(category.title)}</h4>
        </div>
        <ul class="skill-card__items">
          ${category.items.map((item) => `<li class="skill-chip">${escapeHtml(item)}</li>`).join('')}
        </ul>
      </article>`
  ).join('');

  return `
    <section
      class="credentials section-band section-band--canvas"
      id="credentials"
      aria-labelledby="credentials-heading"
      data-compile-section="credentials"
      data-compile-state="raw"
    >
      <div class="section-content">
        ${renderBreadcrumb('src / credentials.json', { compilable: true })}

        <div class="section-header">
          <h2 class="section-heading" id="credentials-heading">Credentials &amp; Stack</h2>
          <p class="section-lead">Verified AICTE virtual internships, academic background, downloadable resume PDF, and core technical stack.</p>
        </div>

        <div class="compile-stage">
          ${renderRawOverlay('credentials.json', buildCredentialsBlueprint(), 3)}
          <div class="compile-compiled" data-compile-compiled>
            <div class="credentials-stack">
              <div class="credentials-top-grid">
                <article class="resume-card">
                  <div class="resume-card__info">
                    <span class="eyebrow">Resume PDF</span>
                    <h3 class="resume-card__title">${escapeHtml(RESUME.title)}</h3>
                    <p class="resume-card__desc">Preview inside the accessible PDF modal or download the latest copy directly.</p>
                  </div>
                  <div class="resume-card__actions">
                    <button
                      type="button"
                      class="btn btn--primary"
                      data-open-resume
                      data-pdf-url="${escapeHtml(RESUME.url)}"
                      data-pdf-title="${escapeHtml(RESUME.title)}"
                      data-pdf-filename="${escapeHtml(RESUME.filename)}"
                    >
                      ${iconDocument(14)}
                      <span>Open Resume</span>
                    </button>
                    <a
                      class="btn btn--secondary"
                      href="${escapeHtml(RESUME.url)}"
                      download="${escapeHtml(RESUME.filename)}"
                      data-download-pdf="${escapeHtml(RESUME.url)}"
                      data-pdf-filename="${escapeHtml(RESUME.filename)}"
                    >
                      ${iconDownload(14)}
                      <span>Download PDF</span>
                    </a>
                  </div>
                </article>

                <article class="edu-card">
                  <span class="cred-card__period">${escapeHtml(educationItem.period)}</span>
                  <h3 class="cred-card__title">${escapeHtml(educationItem.title)}</h3>
                  <p class="cred-card__subtitle">${escapeHtml(educationItem.subtitle)}</p>
                  <p class="cred-card__note">${escapeHtml(educationItem.note)}</p>
                  <p class="cred-card__meta">${escapeHtml(educationItem.meta)}</p>
                </article>
              </div>

              <div class="credentials-certs-grid">
                ${certsMarkup}
              </div>

              <div class="skills-block">
                <h3 class="subsection-title">Technical Stack</h3>
                <div class="skills__grid">
                  ${skillsMarkup}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

function buildContactBlueprint() {
  return [
    `// READ-ONLY — Direct verified contact routes`,
    `export const contact = {`,
    `  email: ${JSON.stringify(CONTACT.email)},`,
    `  phone: ${JSON.stringify(CONTACT.phoneDisplay)},`,
    `  github: ${JSON.stringify(CONTACT.githubHandle)},`,
    `  location: ${JSON.stringify(CONTACT.location)},`,
    `};`,
  ].join('\n');
}

function renderContactSection() {
  return `
    <section
      class="contact section-band section-band--band"
      id="contact"
      aria-labelledby="contact-heading"
      data-compile-section="contact"
      data-compile-state="raw"
    >
      <div class="section-content">
        ${renderBreadcrumb('src / contact.ts', { compilable: true })}

        <div class="section-header">
          <h2 class="section-heading" id="contact-heading">Get in Touch</h2>
          <p class="section-lead">Direct contact links only — no backend forms or fake submissions. Open your mail app, compose in Gmail, call directly, or copy with one click.</p>
        </div>

        <div class="compile-stage">
          ${renderRawOverlay('contact.ts', buildContactBlueprint(), 4)}
          <div class="compile-compiled" data-compile-compiled>
            <div class="contact-card">
              <div class="contact-card__grid">
                <div class="contact-row">
                  <span class="contact-row__label">Email</span>
                  <div class="contact-row__main">
                    <a class="contact-row__value" href="${escapeHtml(CONTACT.mailtoUrl)}">${escapeHtml(CONTACT.email)}</a>
                    <span class="contact-row__sub">${escapeHtml(CONTACT.emailNote)}</span>
                    <div class="contact-row__actions">
                      <a class="text-link" href="${escapeHtml(CONTACT.mailtoUrl)}">
                        <span>Open Mail App</span>
                        ${iconExternal(12)}
                      </a>
                      <a class="text-link" href="${escapeHtml(CONTACT.gmailUrl)}" target="_blank" rel="noopener noreferrer">
                        <span>Compose in Gmail</span>
                        ${iconExternal(12)}
                      </a>
                      <button
                        type="button"
                        class="text-link copy-btn"
                        data-copy-text="${escapeHtml(CONTACT.email)}"
                        data-copy-label="Email"
                      >
                        ${iconCopy(13)}
                        <span data-copy-feedback>Copy Email</span>
                      </button>
                    </div>
                  </div>
                </div>

                <div class="contact-row">
                  <span class="contact-row__label">Phone</span>
                  <div class="contact-row__main">
                    <a class="contact-row__value" href="${escapeHtml(CONTACT.phoneHref)}">${escapeHtml(CONTACT.phoneDisplay)}</a>
                    <span class="contact-row__sub">${escapeHtml(CONTACT.phoneNote)}</span>
                    <div class="contact-row__actions">
                      <a class="text-link" href="${escapeHtml(CONTACT.phoneHref)}">
                        <span>Call Directly</span>
                        ${iconExternal(12)}
                      </a>
                      <button
                        type="button"
                        class="text-link copy-btn"
                        data-copy-text="${escapeHtml(CONTACT.phoneRaw)}"
                        data-copy-label="Phone"
                      >
                        ${iconCopy(13)}
                        <span data-copy-feedback>Copy Phone</span>
                      </button>
                    </div>
                  </div>
                </div>

                <div class="contact-row">
                  <span class="contact-row__label">Profiles</span>
                  <div class="contact-row__main">
                    <span class="contact-row__value">${escapeHtml(CONTACT.githubHandle)}</span>
                    <span class="contact-row__sub">Source code, commits, and career profile</span>
                    <div class="contact-row__links">
                      <a class="text-link text-link--strong" href="${escapeHtml(CONTACT.githubUrl)}" target="_blank" rel="noopener noreferrer">
                        <span>GitHub</span>
                        ${iconExternal(12)}
                      </a>
                      <a class="text-link text-link--strong" href="${escapeHtml(CONTACT.linkedinUrl)}" target="_blank" rel="noopener noreferrer">
                        <span>LinkedIn</span>
                        ${iconExternal(12)}
                      </a>
                    </div>
                  </div>
                </div>

                <div class="contact-row">
                  <span class="contact-row__label">Location</span>
                  <div class="contact-row__main">
                    <span class="contact-row__value">${escapeHtml(CONTACT.location)}</span>
                    <span class="contact-row__sub">${escapeHtml(CONTACT.locationNote)}</span>
                  </div>
                </div>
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
        <p class="site-footer__copy">${escapeHtml(PERSON.copyright)} · JavaScript · Dual Theme</p>
        <div class="site-footer__return">
          <a class="back-to-top" href="#hero" aria-label="Back to top">
            <span>Back to top</span>
            <span class="back-to-top__arrow" aria-hidden="true">${iconArrowUp(14)}</span>
          </a>
        </div>
      </div>
    </footer>
  `;
}

function renderStatusBar() {
  return `
    <footer class="ide-statusbar" data-ide-statusbar role="contentinfo" aria-label="Workspace status bar">
      <div class="ide-statusbar__left">
        <span class="ide-statusbar__branch" title="Git branch">main*</span>
        <span class="ide-statusbar__compiled" title="Build status">✓ Compiled</span>
        <span class="ide-statusbar__crumb" data-status-breadcrumb title="Active file">hero.tsx</span>
        <button type="button" class="ide-statusbar__btn" data-replay-build title="Replay VS Code build sequence">
          Replay Build
        </button>
      </div>

      <div class="ide-statusbar__right">
        <button
          type="button"
          class="ide-statusbar__btn ide-theme-btn"
          data-theme-toggle
          aria-pressed="false"
          aria-label="Switch to Light Mode"
          title="Switch to Light Mode"
        >
          <span class="theme-toggle-btn__icon" data-theme-toggle-icon aria-hidden="true"></span>
          <span data-theme-toggle-label>Dark</span>
        </button>

        <div class="ide-mode-group" role="group" aria-label="View mode">
          <button type="button" class="ide-mode-btn is-active" data-set-mode="design" aria-pressed="true">Design</button>
          <button type="button" class="ide-mode-btn" data-set-mode="split" aria-pressed="false">Split IDE</button>
          <button type="button" class="ide-mode-btn" data-set-mode="code" aria-pressed="false">Code</button>
        </div>

        <button type="button" class="ide-statusbar__btn ide-statusbar__cmd" data-open-palette title="Open Command Palette (Ctrl+K)">
          ⌘K
        </button>
      </div>
    </footer>
  `;
}

function renderOverlays() {
  return `
    <div class="boot-overlay" data-boot-overlay hidden></div>

    <div class="cmd-palette" data-cmd-palette hidden>
      <div class="cmd-palette__backdrop" data-close-palette></div>
      <div class="cmd-palette__dialog" role="dialog" aria-modal="true" aria-label="Command Palette">
        <div class="cmd-palette__search">
          <span class="cmd-palette__prompt" aria-hidden="true">&gt;</span>
          <input
            type="text"
            class="cmd-palette__input"
            data-cmd-input
            placeholder="Search sections, view modes, theme, or actions..."
            autocomplete="off"
            spellcheck="false"
            aria-label="Command Palette search"
          />
          <span class="cmd-palette__esc">ESC</span>
        </div>
        <div class="cmd-palette__list" data-cmd-list role="listbox" aria-label="Commands"></div>
      </div>
    </div>

    <div class="pdf-modal" data-pdf-modal hidden aria-hidden="true">
      <div class="pdf-modal__backdrop" data-pdf-backdrop></div>
      <div class="pdf-modal__dialog" role="dialog" aria-modal="true" aria-labelledby="pdf-modal-title">
        <header class="pdf-modal__header">
          <h2 class="pdf-modal__title" id="pdf-modal-title" data-pdf-modal-title>Document Preview</h2>
          <div class="pdf-modal__actions">
            <a class="text-link" data-pdf-modal-open href="#" target="_blank" rel="noopener noreferrer">
              <span>Open in new tab</span>
              ${iconExternal(12)}
            </a>
            <a class="text-link" data-pdf-modal-download data-download-pdf="" data-pdf-filename="" href="#" download>
              <span>Download</span>
              ${iconDownload(12)}
            </a>
            <button type="button" class="icon-btn pdf-modal__close" data-pdf-close aria-label="Close document preview">
              ${iconClose(18)}
            </button>
          </div>
        </header>
        <div class="pdf-modal__body">
          <iframe class="pdf-modal__frame" data-pdf-modal-frame title="PDF document viewer"></iframe>
        </div>
      </div>
    </div>

    <div class="toast" data-toast role="status" aria-live="polite" hidden></div>
  `;
}

export function renderApp() {
  return `
    <div class="ide-workspace" data-ide-workspace data-view-mode="design">
      ${renderTopNavbar()}
      ${renderLineRail()}

      <aside class="split-ide-pane" data-split-ide-pane hidden aria-label="Scroll-synced code panel"></aside>

      <button
        type="button"
        class="split-drawer-toggle"
        data-split-drawer-toggle
        aria-expanded="false"
        hidden
      >
        &lt;/&gt; Code Panel
      </button>

      <section class="code-view-pane" data-code-view-pane hidden aria-label="Full-screen source code view"></section>

      <main id="main-content" class="page-main" data-main-content>
        ${renderHeroSection()}
        ${renderProjectsSection()}
        ${renderCredentialsSection()}
        ${renderContactSection()}
      </main>

      ${renderFooter()}
      ${renderStatusBar()}
    </div>
    ${renderOverlays()}
  `;
}

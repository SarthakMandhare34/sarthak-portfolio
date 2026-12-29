/**
 * @file app.js
 * @description Semantic one-page portfolio shell for the dual-theme
 * (Dark #02225D & Light Sky Blue #E6F3FC) real-time Code-to-Design compiler portfolio.
 * Pure Vanilla JavaScript — all 4 sections start as read-only .js/.json VS Code frames
 * and compile into their finished UI in place.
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
} from '../profile/portfolio.js';
import {
  getProjectReadOnlyCode,
  getSectionCode,
  highlightCode,
  renderCodeFrame,
} from '../compiler/liveEditor.js';
import {
  getStatIcon,
  iconArrowRight,
  iconArrowUp,
  iconBranch,
  iconClose,
  iconCopy,
  iconDocument,
  iconDownload,
  iconExternal,
  iconLock,
  iconMail,
  iconMoon,
  iconPlay,
} from './icons.js';
import { renderMockup } from './mockups.js';

const escapeHtml = (value) =>
  String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

function renderTopNavbar() {
  return `
    <header class="site-navbar" data-site-navbar>
      <div class="site-navbar__inner">
        <a class="navbar-brand" href="#overview" aria-label="${escapeHtml(PERSON.shortName)} — Home">
          <span class="navbar-brand__mark" aria-hidden="true">${escapeHtml(PERSON.initials)}</span>
          <span class="navbar-brand__name">${escapeHtml(PERSON.shortName)}</span>
        </a>

        <nav class="navbar-links" aria-label="Primary navigation">
          <a class="navbar-link is-active" href="#overview" data-nav-link aria-current="true">Overview</a>
          <a class="navbar-link" href="#projects" data-nav-link>Projects</a>
          <a class="navbar-link" href="#experience" data-nav-link>Experience</a>
          <a class="navbar-link" href="#contact" data-nav-link>Contact</a>
        </nav>

        <div class="navbar-actions">
          <button
            type="button"
            class="theme-toggle-btn"
            data-theme-toggle
            aria-pressed="false"
            aria-label="Switch to Light Mode (Sky Blue)"
            title="Switch to Light Mode (Sky Blue)"
          >
            <span class="theme-toggle-btn__icon" data-theme-toggle-icon aria-hidden="true">
              ${iconMoon(14)}
            </span>
            <span class="theme-toggle-btn__label" data-theme-toggle-label="short">Dark</span>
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

function renderSectionHeaderBar(file) {
  return `
    <div class="section-breadcrumb">
      <span class="section-breadcrumb__path">${escapeHtml(file.breadcrumb)}</span>
      <div class="section-breadcrumb__actions">
        <span class="lock-badge lock-badge--readonly" title="This source module is strictly read-only">
          ${iconLock(11)}
          <span>Read-Only</span>
        </span>
        <span class="compile-pill" data-compile-pill aria-live="polite">Uncompiled · Read-Only</span>
        <button
          type="button"
          class="section-action-btn"
          data-section-action
          data-section-id="${escapeHtml(file.id)}"
          aria-label="Run and compile ${escapeHtml(file.fileName)}"
        >
          ${iconPlay(11)}
          <span>Run / Compile</span>
        </button>
      </div>
    </div>
  `;
}

function renderCompilableStage(sectionId, compiledHtml) {
  const file = getSectionCode(sectionId);
  const codeFrameHtml = renderCodeFrame({
    sectionId: file.id,
    fileName: file.fileName,
    breadcrumb: file.breadcrumb,
    source: file.code,
    lang: file.lang,
    readOnly: file.readOnly,
  });

  return {
    file,
    stageHtml: `
      <div class="compile-stage">
        <div class="compile-source" data-compile-source>
          ${codeFrameHtml}
        </div>
        <div class="compile-compiled" data-compile-compiled>
          ${compiledHtml}
        </div>
      </div>
    `,
  };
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

  const compiledHtml = `
    <div class="hero__grid" data-overview-header>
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

        <h1 class="hero__headline" id="overview-name">${escapeHtml(PERSON.name)}</h1>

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
            <span>View Resume</span>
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
          <div class="portrait-card__header">
            <span class="portrait-card__title">${escapeHtml(PERSON.shortName)}</span>
            <span class="portrait-card__file">${escapeHtml(PERSON.shortLocation)}</span>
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
  `;

  const { file, stageHtml } = renderCompilableStage('overview', compiledHtml);

  return `
    <section
      class="hero"
      id="overview"
      aria-labelledby="overview-name"
      data-compile-section="overview"
      data-compile-state="raw"
    >
      <span id="top" class="sr-only">Top of page</span>
      <div class="section-content hero__content">
        ${renderSectionHeaderBar(file)}
        ${stageHtml}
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
              ${iconLock(11)}
              Read-Only
            </span>
          </div>
          <pre class="project-code__pre"><code>${highlightCode(readOnlyJson, 'json')}</code></pre>
        </div>
      </article>
    `;
  }).join('');

  const compiledHtml = `
    <div class="section-header">
      <h2 class="section-heading" id="projects-heading">Selected Projects</h2>
      <p class="section-lead">Production web applications and applied AI systems built with React, TypeScript, Node.js, and the Google Gemini API.</p>
    </div>

    <div class="projects__grid">
      ${cardsMarkup}
    </div>
  `;

  const { file, stageHtml } = renderCompilableStage('projects', compiledHtml);

  return `
    <section
      class="projects section-band section-band--band"
      id="projects"
      aria-labelledby="projects-heading"
      data-compile-section="projects"
      data-compile-state="raw"
    >
      <div class="section-content">
        ${renderSectionHeaderBar(file)}
        ${stageHtml}
      </div>
    </section>
  `;
}

function renderExperienceSection() {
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

  const compiledHtml = `
    <div class="section-header">
      <h2 class="section-heading" id="experience-heading">Experience &amp; Education</h2>
      <p class="section-lead">Academic foundation, verified AICTE virtual internships, downloadable curriculum vitae, and core technical competencies.</p>
    </div>

    <div class="credentials-stack">
      <div class="credentials-top-grid">
        <article class="resume-card">
          <div class="resume-card__info">
            <span class="eyebrow">Curriculum Vitae</span>
            <h3 class="resume-card__title">${escapeHtml(RESUME.title)}</h3>
            <p class="resume-card__desc">View the full document directly in your browser or download a PDF copy for your records.</p>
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
              <span>View Resume</span>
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
        <h3 class="subsection-title">Technical Skills</h3>
        <div class="skills__grid">
          ${skillsMarkup}
        </div>
      </div>
    </div>
  `;

  const { file, stageHtml } = renderCompilableStage('experience', compiledHtml);

  return `
    <section
      class="credentials section-band section-band--canvas"
      id="experience"
      aria-labelledby="experience-heading"
      data-compile-section="experience"
      data-compile-state="raw"
    >
      <div class="section-content">
        ${renderSectionHeaderBar(file)}
        ${stageHtml}
      </div>
    </section>
  `;
}

function renderContactSection() {
  const compiledHtml = `
    <div class="section-header">
      <h2 class="section-heading" id="contact-heading">Contact</h2>
      <p class="section-lead">Available for software engineering roles, internships, and collaborative AI projects. Reach out directly by email, phone, or professional profile.</p>
    </div>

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
            <span class="contact-row__sub">Open-source repositories and professional profile</span>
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
  `;

  const { file, stageHtml } = renderCompilableStage('contact', compiledHtml);

  return `
    <section
      class="contact section-band section-band--band"
      id="contact"
      aria-labelledby="contact-heading"
      data-compile-section="contact"
      data-compile-state="raw"
    >
      <div class="section-content">
        ${renderSectionHeaderBar(file)}
        ${stageHtml}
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
          <a class="back-to-top" href="#overview" aria-label="Back to top">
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
        <span class="ide-statusbar__branch" data-status-branch title="Git branch">
          ${iconBranch(12)}
          <span>main</span>
        </span>
        <span class="ide-statusbar__compiled" data-status-metrics title="Real-time module compilation status">
          ✓ 0/4 modules compiled
        </span>
        <span class="ide-statusbar__crumb" data-status-breadcrumb title="Active file: src / profile / overview.js">
          overview.js
        </span>
      </div>

      <div class="ide-statusbar__right">
        <button
          type="button"
          class="ide-statusbar__btn ide-theme-btn"
          data-theme-toggle
          aria-pressed="false"
          aria-label="Switch to Light Mode (Sky Blue)"
          title="Switch to Light Mode (Sky Blue)"
        >
          <span class="theme-toggle-btn__icon" data-theme-toggle-icon aria-hidden="true">
            ${iconMoon(13)}
          </span>
          <span data-theme-toggle-label="detailed">Dark #02225D</span>
        </button>

        <button
          type="button"
          class="ide-statusbar__btn ide-resume-btn"
          data-open-resume
          data-pdf-url="${escapeHtml(RESUME.url)}"
          data-pdf-title="${escapeHtml(RESUME.title)}"
          data-pdf-filename="${escapeHtml(RESUME.filename)}"
          title="Open Resume PDF"
        >
          ${iconDocument(12)}
          <span>Resume</span>
        </button>

        <button
          type="button"
          class="ide-statusbar__btn ide-email-btn copy-btn"
          data-copy-text="${escapeHtml(CONTACT.email)}"
          data-copy-label="Email"
          title="Copy ${escapeHtml(CONTACT.email)}"
        >
          ${iconMail(12)}
          <span data-copy-feedback>Email</span>
        </button>
      </div>
    </footer>
  `;
}

function renderOverlays() {
  return `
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
    <div class="ide-workspace" data-ide-workspace>
      ${renderTopNavbar()}

      <main id="main-content" class="page-main" data-main-content>
        ${renderHeroSection()}
        ${renderProjectsSection()}
        ${renderExperienceSection()}
        ${renderContactSection()}
      </main>

      ${renderFooter()}
      ${renderStatusBar()}
    </div>
    ${renderOverlays()}
  `;
}

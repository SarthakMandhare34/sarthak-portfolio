/**
 * @file work.js
 * @description Selected Work editorial spread with accessible category filtering,
 * alternating asymmetric project plates, typographic plate for HeatSafe AI,
 * and the accessible Case-Study Reader drawer.
 */

import { PROJECTS, WORK_FILTERS } from '../data/portfolio.js';
import { escapeHtml, renderLinks } from '../utils/dom.js';
import { iconArrowRight, iconClose } from './icons.js';

const HEATSAFE_SPECS = [
  { key: 'Module 01', value: 'Heat-risk check' },
  { key: 'Module 02', value: 'Water intake plan' },
  { key: 'Module 03', value: 'Symptom check' },
  { key: 'Module 04', value: 'Emergency tips' },
];

function renderProjectMedia(project) {
  if (project.image) {
    return `
      <figure class="project-media">
        <div class="project-frame">
          <img
            class="project-img"
            src="${escapeHtml(project.image)}"
            width="${escapeHtml(project.imageWidth)}"
            height="${escapeHtml(project.imageHeight)}"
            alt="${escapeHtml(project.imageAlt)}"
            loading="lazy"
            decoding="async"
          />
        </div>
        ${
          project.imageCaption
            ? `<figcaption class="project-caption serif italic">${escapeHtml(project.imageCaption)}</figcaption>`
            : ''
        }
      </figure>
    `;
  }

  const specRows = HEATSAFE_SPECS.map(
    (spec) => `
      <div class="typo-spec-row">
        <span class="typo-spec-key mono">${escapeHtml(spec.key)}</span>
        <span class="typo-spec-val serif">${escapeHtml(spec.value)}</span>
      </div>
    `,
  ).join('');

  return `
    <div class="project-media" aria-label="Typographic specification plate for ${escapeHtml(project.title)}">
      <div class="project-typo-plate">
        <div class="typo-plate-head">
          <span class="mono eyebrow">Project ${escapeHtml(project.num)} · Overview</span>
          <span class="mono typo-plate-tag">${escapeHtml(project.context)}</span>
        </div>

        <div class="typo-monogram">
          <span class="typo-num serif italic" aria-hidden="true">${escapeHtml(project.num)}</span>
          <p class="typo-title serif italic">${escapeHtml(project.title)}</p>
          <p class="typo-subtitle">${escapeHtml(project.subtitle)}</p>
        </div>

        <div class="typo-specs">
          ${specRows}
        </div>
      </div>
    </div>
  `;
}

function renderProjectPlate(project, index) {
  const isReverse = index % 2 === 1;
  const classes = ['project-plate', 'reveal'];
  if (isReverse) classes.push('project-plate--reverse');
  if (!project.image) classes.push('project-plate--typo');

  const metricsHtml = project.metrics
    .map(
      (metric) => `
        <div class="project-metric">
          <span class="project-metric-value serif">${escapeHtml(metric.value)}</span>
          <span class="project-metric-label mono">${escapeHtml(metric.label)}</span>
        </div>
      `,
    )
    .join('');

  const stackText = project.stack.map((item) => escapeHtml(item)).join('<span class="stack-sep" aria-hidden="true"> · </span>');

  const linksHtml = renderLinks(project.links, {
    baseClass: 'link-editorial project-link',
    primaryClass: 'is-primary',
    showArrow: true,
  });

  return `
    <article
      class="${classes.join(' ')}"
      data-project-card
      data-category="${escapeHtml(project.category)}"
      data-project-id="${escapeHtml(project.id)}"
    >
      ${renderProjectMedia(project)}

      <div class="project-info">
        <div class="project-meta-top mono">
          <span class="project-num">No. ${escapeHtml(project.num)}</span>
          <span class="project-meta-sep" aria-hidden="true">/</span>
          <span>${escapeHtml(project.categoryLabel)}</span>
        </div>

        <h3 class="project-title serif">${escapeHtml(project.title)}</h3>
        <p class="project-subtitle serif italic">${escapeHtml(project.subtitle)}</p>
        <p class="project-context mono">${escapeHtml(project.context)} — ${escapeHtml(project.availability)}</p>

        <p class="project-summary">${escapeHtml(project.summary)}</p>

        <div class="project-metrics" aria-label="Project facts">
          ${metricsHtml}
        </div>

        <p class="project-stack mono" aria-label="Technology stack">${stackText}</p>

        <div class="project-actions">
          <button
            type="button"
            class="btn btn-quiet"
            data-open-case="${escapeHtml(project.id)}"
          >
            <span>Read details</span>
            ${iconArrowRight(14)}
          </button>

          <div class="project-links">
            ${linksHtml}
          </div>
        </div>
      </div>
    </article>
  `;
}

export function renderWork() {
  const filtersHtml = WORK_FILTERS.map((filter, idx) => {
    const active = idx === 0;
    return `
      <button
        type="button"
        class="filter-btn mono${active ? ' is-active' : ''}"
        data-filter-btn
        data-filter="${escapeHtml(filter.id)}"
        aria-pressed="${active ? 'true' : 'false'}"
      >
        ${escapeHtml(filter.label)}
      </button>
    `;
  }).join('');

  const platesHtml = PROJECTS.map((project, index) => renderProjectPlate(project, index)).join('');

  return `
    <section class="section work rule-top" id="work" aria-labelledby="work-heading">
      <div class="container">
        <div class="work-header">
          <div class="work-header-left">
            <p class="section-kicker mono">02 / Selected Work</p>
            <h2 class="section-heading serif" id="work-heading">
              Projects &amp; <em class="italic">AI</em> work.
            </h2>
          </div>

          <div class="work-controls">
            <div class="work-filters" role="group" aria-label="Filter projects by discipline">
              ${filtersHtml}
            </div>
            <p class="work-count mono" data-work-count aria-live="polite">
              Showing ${PROJECTS.length} of ${PROJECTS.length}
            </p>
          </div>
        </div>

        <div class="work-list">
          ${platesHtml}
        </div>

        <p class="work-empty serif italic" data-work-empty hidden>
          No projects match this filter.
        </p>
      </div>
    </section>
  `;
}

export function renderCaseModal() {
  return `
    <div class="modal" data-case-modal hidden>
      <div class="modal-backdrop" data-case-backdrop aria-hidden="true"></div>
      <div
        class="modal-dialog modal-dialog--drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="case-modal-title"
      >
        <div class="modal-header">
          <div>
            <p class="modal-eyebrow mono" data-case-eyebrow>Project details</p>
            <h2 class="modal-title serif" id="case-modal-title" data-case-title>Project details</h2>
          </div>
          <button
            type="button"
            class="modal-close"
            data-case-close
            aria-label="Close project details"
          >
            ${iconClose(18)}
          </button>
        </div>

        <div class="modal-body" data-case-body tabindex="-1"></div>
      </div>
    </div>
  `;
}

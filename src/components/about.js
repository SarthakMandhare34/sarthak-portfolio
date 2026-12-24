/**
 * @file about.js
 * @description Editorial essay spread with sticky index rail, numbered hairline principles,
 * and an unboxed ruled metrics strip.
 */

import { ABOUT } from '../data/portfolio.js';
import { escapeHtml } from '../utils/dom.js';

export function renderAbout() {
  const principles = ABOUT.essays
    .map(
      (essay) => `
        <article class="principle-row reveal">
          <span class="principle-num serif italic" aria-hidden="true">${escapeHtml(essay.num)}</span>
          <div class="principle-content">
            <p class="eyebrow principle-kicker">${escapeHtml(essay.title)}</p>
            <h3 class="principle-title serif">${escapeHtml(essay.heading)}</h3>
            <p class="principle-body">${escapeHtml(essay.body)}</p>
          </div>
        </article>
      `,
    )
    .join('');

  const metrics = ABOUT.figures
    .map(
      (figure) => `
        <div class="metric-item">
          <dt class="metric-label mono">${escapeHtml(figure.label)}</dt>
          <dd class="metric-value serif">${escapeHtml(figure.value)}</dd>
        </div>
      `,
    )
    .join('');

  return `
    <section class="section about rule-top" id="about" aria-labelledby="about-heading">
      <div class="container section-spread">
        <div class="section-index">
          <p class="section-kicker mono">01 / About</p>
          <h2 class="section-heading serif" id="about-heading">${escapeHtml(ABOUT.headline)}</h2>
        </div>

        <div class="about-essay">
          <p class="about-lead serif reveal">${escapeHtml(ABOUT.lead)}</p>

          <dl class="metrics-strip reveal" aria-label="Selected portfolio figures">
            ${metrics}
          </dl>

          <div class="principles-list">
            ${principles}
          </div>
        </div>
      </div>
    </section>
  `;
}

/**
 * @file stack.js
 * @description Practice & Stack rendered as a ruled editorial specification ledger.
 * Zero rounded card boxes — pure two-column hairline typography.
 */

import { SKILLS } from '../data/portfolio.js';
import { escapeHtml } from '../utils/dom.js';

export function renderStack() {
  const rows = SKILLS.map((group) => {
    const items = group.items
      .map((item) => `<span class="ledger-item">${escapeHtml(item)}</span>`)
      .join('<span class="ledger-sep" aria-hidden="true">·</span>');

    return `
      <div class="ledger-row reveal">
        <div class="ledger-head">
          <span class="ledger-index mono">${escapeHtml(group.num)}</span>
          <h3 class="ledger-title serif">${escapeHtml(group.title)}</h3>
        </div>
        <div class="ledger-items">${items}</div>
      </div>
    `;
  }).join('');

  return `
    <section class="section stack rule-top" id="practice" aria-labelledby="practice-heading">
      <div class="container section-spread">
        <div class="section-index">
          <p class="section-kicker mono">03 / Skills &amp; Tools</p>
          <h2 class="section-heading serif" id="practice-heading">
            Skills &amp; technical <em class="italic">list.</em>
          </h2>
          <p class="section-note">
            A simple list of languages, tools, databases, and AI skills used in my projects and internships.
          </p>
        </div>

        <div class="ledger" role="list" aria-label="Technical skills ledger">
          ${rows}
        </div>
      </div>
    </section>
  `;
}

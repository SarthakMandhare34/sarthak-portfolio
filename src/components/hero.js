/**
 * @file hero.js
 * @description Asymmetric editorial opening spread with display serif headline
 * and framed archival portrait plate.
 */

import { CONTACT, PERSON, PORTRAIT, RESUME } from '../data/portfolio.js';
import { escapeHtml } from '../utils/dom.js';
import { iconArrowRight, iconArrowUpRight, iconDocument } from './icons.js';

export function renderHero() {
  return `
    <section class="hero" id="top" aria-labelledby="hero-heading">
      <div class="container hero-grid">
        <div class="hero-copy">
          <p class="eyebrow hero-eyebrow">
            <span>Portfolio</span>
            <span class="eyebrow-sep" aria-hidden="true">·</span>
            <span>${escapeHtml(PERSON.shortLocation)}, IN</span>
            <span class="eyebrow-sep" aria-hidden="true">·</span>
            <span>${escapeHtml(PERSON.availability)}</span>
          </p>

          <h1 class="hero-title serif" id="hero-heading">
            Full-stack developer building <em class="italic">clear</em> web apps &amp; useful AI.
          </h1>

          <p class="hero-role mono">${escapeHtml(PERSON.specialty)}</p>

          <p class="hero-lead">${escapeHtml(PERSON.intro)}</p>

          <div class="hero-actions">
            <a class="btn btn-primary" href="#work">
              <span>View my work</span>
              ${iconArrowRight(14)}
            </a>

            <a
              class="btn btn-quiet"
              href="${escapeHtml(RESUME.url)}"
              target="_blank"
              rel="noopener noreferrer"
              data-open-resume
              data-pdf-title="${escapeHtml(RESUME.title)}"
              data-pdf-filename="${escapeHtml(RESUME.filename)}"
            >
              ${iconDocument(14)}
              <span>Resume</span>
            </a>
          </div>

          <div class="hero-social" aria-label="External profiles">
            <a
              class="link-editorial"
              href="${escapeHtml(CONTACT.githubUrl)}"
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>GitHub</span>
              ${iconArrowUpRight(13)}
            </a>
            <span class="hero-social-sep" aria-hidden="true">/</span>
            <a
              class="link-editorial"
              href="${escapeHtml(CONTACT.linkedinUrl)}"
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>LinkedIn</span>
              ${iconArrowUpRight(13)}
            </a>
            <span class="hero-social-sep" aria-hidden="true">/</span>
            <a class="link-editorial" href="#contact">
              <span>Contact me</span>
            </a>
          </div>
        </div>

        <figure class="hero-figure">
          <div class="hero-frame">
            <img
              class="hero-portrait"
              src="${escapeHtml(PORTRAIT.src)}"
              width="${escapeHtml(PORTRAIT.width)}"
              height="${escapeHtml(PORTRAIT.height)}"
              alt="${escapeHtml(PORTRAIT.alt)}"
              fetchpriority="high"
              decoding="async"
            />
          </div>
          <figcaption class="hero-caption serif italic">
            ${escapeHtml(PORTRAIT.caption)}
          </figcaption>
        </figure>
      </div>
    </section>
  `;
}

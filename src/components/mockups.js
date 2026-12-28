/**
 * @file mockups.js
 * @description Theme-aware SVG wireframe for projects without a static screenshot (HeatSafe AI).
 */

const EDITOR_BG = 'var(--bg-editor, #041B4A)';
const BAND_BG = 'var(--bg-band, #031A47)';
const SURFACE_BG = 'var(--surface-card, #082D70)';
const ACCENT = 'var(--accent-primary, #38BDF8)';
const KEYWORD = 'var(--syn-keyword, #93C5FD)';
const COMPILED = 'var(--accent-compiled, #4ADE80)';
const TEXT = 'var(--text-primary, #F4F8FF)';
const MUTED = 'var(--text-muted, #B9D2F2)';
const BORDER = 'var(--border-strong, rgba(147, 197, 253, 0.34))';
const FONT_UI = "'Inter', -apple-system, BlinkMacSystemFont, sans-serif";
const FONT_MONO = "'JetBrains Mono', ui-monospace, monospace";

/**
 * HeatSafe AI wireframe:
 * - Heat-risk gauge dial with severity level
 * - Daily water intake tracker strip
 * - Symptom check rows and emergency tips card
 */
export function renderHeatSafeMockup() {
  return `
    <svg class="mockup-svg mockup-svg--heatsafe" data-mockup-svg="heatsafe" viewBox="0 0 360 220" role="img" aria-label="HeatSafe AI wireframe showing heat-risk gauge, water intake plan, symptom checks, and emergency tips" xmlns="http://www.w3.org/2000/svg">
      <!-- App browser frame -->
      <rect x="8" y="8" width="344" height="204" rx="10" fill="${EDITOR_BG}" stroke="${BORDER}" stroke-width="1.4" class="mockup-line" />
      <line x1="8" y1="34" x2="352" y2="34" stroke="${BORDER}" stroke-width="1" />
      <!-- Window dots -->
      <circle cx="23" cy="21" r="2.6" fill="${ACCENT}" fill-opacity="0.35" stroke="${ACCENT}" stroke-width="1" />
      <circle cx="34" cy="21" r="2.6" fill="${KEYWORD}" fill-opacity="0.35" stroke="${KEYWORD}" stroke-width="1" />
      <circle cx="45" cy="21" r="2.6" fill="${COMPILED}" fill-opacity="0.35" stroke="${COMPILED}" stroke-width="1" />
      <!-- Sun / heat icon -->
      <circle cx="66" cy="21" r="3.4" fill="${ACCENT}" fill-opacity="0.2" stroke="${ACCENT}" stroke-width="1.15" />
      <path d="M66 15.2v1.3M66 25.5v1.3M60.2 21h1.3M70.5 21h1.3" stroke="${ACCENT}" stroke-width="1.05" stroke-linecap="round" />
      <text x="77" y="24" fill="${TEXT}" font-family="${FONT_UI}" font-size="7.5" font-weight="700" letter-spacing="1.1">HEATSAFE AI</text>
      <rect x="276" y="14" width="64" height="14" rx="7" fill="${ACCENT}" fill-opacity="0.14" stroke="${ACCENT}" stroke-opacity="0.55" stroke-width="1" />
      <text x="308" y="23.5" text-anchor="middle" fill="${ACCENT}" font-family="${FONT_MONO}" font-size="6" font-weight="600" letter-spacing="0.6">GEMINI AI</text>

      <!-- Left column: Heat-risk gauge + Water intake plan -->
      <rect x="22" y="48" width="150" height="86" rx="8" fill="${BAND_BG}" stroke="${BORDER}" stroke-width="1.2" class="mockup-line" />
      <text x="34" y="64" fill="${MUTED}" font-family="${FONT_MONO}" font-size="6.4" font-weight="600" letter-spacing="0.9">HEAT-RISK GAUGE</text>
      <!-- Semi-circular gauge arc -->
      <path d="M52 108a45 45 0 0 1 90 0" fill="none" stroke="${SURFACE_BG}" stroke-width="6" stroke-linecap="round" />
      <path d="M52 108a45 45 0 0 1 68-38.5" fill="none" stroke="${ACCENT}" stroke-width="6" stroke-linecap="round" class="mockup-line" />
      <!-- Gauge needle -->
      <line x1="97" y1="108" x2="117" y2="80" stroke="${KEYWORD}" stroke-width="1.8" stroke-linecap="round" class="mockup-line" />
      <circle cx="97" cy="108" r="3.8" fill="${EDITOR_BG}" stroke="${TEXT}" stroke-width="1.5" />
      <text x="97" y="124" text-anchor="middle" fill="${ACCENT}" font-family="${FONT_MONO}" font-size="6.5" font-weight="700" letter-spacing="0.7">HIGH · 41°C</text>

      <!-- Left bottom: Water intake tracker -->
      <rect x="22" y="142" width="150" height="56" rx="8" fill="${BAND_BG}" stroke="${BORDER}" stroke-width="1.2" class="mockup-line" />
      <text x="34" y="158" fill="${MUTED}" font-family="${FONT_MONO}" font-size="6.2" font-weight="600" letter-spacing="0.8">WATER PLAN</text>
      <text x="160" y="158" text-anchor="end" fill="${COMPILED}" font-family="${FONT_MONO}" font-size="6.2" font-weight="700">2.4L / 3.0L</text>
      <!-- 5 water cup blocks -->
      <rect x="34" y="167" width="18" height="20" rx="3" fill="${ACCENT}" stroke="${ACCENT}" stroke-width="1.15" />
      <rect x="58" y="167" width="18" height="20" rx="3" fill="${ACCENT}" fill-opacity="0.78" stroke="${ACCENT}" stroke-width="1.15" />
      <rect x="82" y="167" width="18" height="20" rx="3" fill="${KEYWORD}" fill-opacity="0.58" stroke="${KEYWORD}" stroke-width="1.15" />
      <rect x="106" y="167" width="18" height="20" rx="3" fill="${KEYWORD}" fill-opacity="0.28" stroke="${KEYWORD}" stroke-width="1.15" />
      <rect x="130" y="167" width="18" height="20" rx="3" fill="${EDITOR_BG}" stroke="${BORDER}" stroke-width="1.15" stroke-dasharray="2.5 2" />

      <!-- Right top: Symptom checks -->
      <rect x="184" y="48" width="154" height="86" rx="8" fill="${BAND_BG}" stroke="${BORDER}" stroke-width="1.2" class="mockup-line" />
      <text x="196" y="64" fill="${MUTED}" font-family="${FONT_MONO}" font-size="6.4" font-weight="600" letter-spacing="0.9">SYMPTOM CHECKS</text>
      <!-- Check row 1 -->
      <rect x="196" y="73" width="130" height="22" rx="4.5" fill="${SURFACE_BG}" stroke="${BORDER}" stroke-width="1" />
      <rect x="204" y="79.5" width="9" height="9" rx="2" fill="${COMPILED}" fill-opacity="0.18" stroke="${COMPILED}" stroke-width="1.15" />
      <polyline points="206,84.2 208,86 211,82.2" fill="none" stroke="${COMPILED}" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" />
      <line x1="220" y1="84" x2="294" y2="84" stroke="${TEXT}" stroke-width="1.6" stroke-linecap="round" stroke-opacity="0.82" />
      <!-- Check row 2 -->
      <rect x="196" y="101" width="130" height="22" rx="4.5" fill="${SURFACE_BG}" stroke="${BORDER}" stroke-width="1" />
      <rect x="204" y="107.5" width="9" height="9" rx="2" fill="${EDITOR_BG}" stroke="${KEYWORD}" stroke-width="1.15" />
      <line x1="220" y1="112" x2="282" y2="112" stroke="${MUTED}" stroke-width="1.5" stroke-linecap="round" stroke-opacity="0.65" />
      <rect x="298" y="108" width="20" height="8" rx="4" fill="${ACCENT}" fill-opacity="0.18" stroke="${ACCENT}" stroke-width="0.9" />

      <!-- Right bottom: Emergency tips card -->
      <rect x="184" y="142" width="154" height="56" rx="8" fill="${SURFACE_BG}" stroke="${ACCENT}" stroke-opacity="0.55" stroke-width="1.2" class="mockup-line" />
      <circle cx="201" cy="160" r="6.5" fill="${EDITOR_BG}" stroke="${ACCENT}" stroke-width="1.25" />
      <line x1="201" y1="156.8" x2="201" y2="160.5" stroke="${ACCENT}" stroke-width="1.4" stroke-linecap="round" />
      <circle cx="201" cy="163.3" r="0.85" fill="${ACCENT}" />
      <text x="213" y="162.5" fill="${TEXT}" font-family="${FONT_MONO}" font-size="6.2" font-weight="700" letter-spacing="0.7">EMERGENCY TIPS</text>
      <line x1="196" y1="175" x2="320" y2="175" stroke="${TEXT}" stroke-width="1.5" stroke-linecap="round" stroke-opacity="0.78" />
      <line x1="196" y1="184" x2="290" y2="184" stroke="${MUTED}" stroke-width="1.2" stroke-linecap="round" stroke-opacity="0.52" />
    </svg>
  `.trim();
}

export function renderMockup(name) {
  if (name === 'heatsafe') {
    return renderHeatSafeMockup();
  }
  return '';
}

/**
 * @file mockups.js
 * @description Burgundy line-art SVG app wireframes for project cards.
 * Drawn purely in #790B13 lines on cream fills — no screenshots.
 */

const BURGUNDY = '#790B13';
const CREAM = '#FFF0DC';
const PAPER = '#FFF8EE';

/**
 * LifeLink mock-up:
 * - Symptom triage card with pulse EKG line and urgency choices
 * - Mumbai railway station pin map strip
 * - Doctor booking slot list
 */
export function renderLifeLinkMockup() {
  return `
    <svg class="mockup-svg mockup-svg--lifelink" data-mockup-svg="lifelink" viewBox="0 0 360 220" role="img" aria-label="LifeLink line-art wireframe showing symptom triage, Mumbai station pin, and doctor slot list" xmlns="http://www.w3.org/2000/svg">
      <!-- App browser frame -->
      <rect x="8" y="8" width="344" height="204" rx="10" fill="${PAPER}" stroke="${BURGUNDY}" stroke-width="1.5" class="mockup-line" />
      <line x1="8" y1="34" x2="352" y2="34" stroke="${BURGUNDY}" stroke-width="1.1" stroke-opacity="0.45" />
      <!-- Window dots -->
      <circle cx="23" cy="21" r="2.6" fill="none" stroke="${BURGUNDY}" stroke-width="1.2" />
      <circle cx="34" cy="21" r="2.6" fill="none" stroke="${BURGUNDY}" stroke-width="1.2" />
      <circle cx="45" cy="21" r="2.6" fill="none" stroke="${BURGUNDY}" stroke-width="1.2" />
      <!-- Brand cross + header pill -->
      <g transform="translate(62 15.5)">
        <rect x="0" y="0" width="11" height="11" rx="2.5" fill="${BURGUNDY}" fill-opacity="0.12" stroke="${BURGUNDY}" stroke-width="1.1" />
        <line x1="5.5" y1="2.8" x2="5.5" y2="8.2" stroke="${BURGUNDY}" stroke-width="1.4" stroke-linecap="round" />
        <line x1="2.8" y1="5.5" x2="8.2" y2="5.5" stroke="${BURGUNDY}" stroke-width="1.4" stroke-linecap="round" />
      </g>
      <text x="79" y="24" fill="${BURGUNDY}" font-family="'Instrument Sans', sans-serif" font-size="7.5" font-weight="700" letter-spacing="1.2">LIFELINK</text>
      <rect x="274" y="14" width="66" height="14" rx="7" fill="${BURGUNDY}" fill-opacity="0.09" stroke="${BURGUNDY}" stroke-width="1" />
      <text x="307" y="23.5" text-anchor="middle" fill="${BURGUNDY}" font-family="'Instrument Sans', sans-serif" font-size="6.4" font-weight="600" letter-spacing="0.9">HEALTH PASS</text>

      <!-- Left column: Symptom triage card -->
      <rect x="22" y="48" width="150" height="150" rx="8" fill="${CREAM}" stroke="${BURGUNDY}" stroke-width="1.35" class="mockup-line" />
      <text x="34" y="65" fill="${BURGUNDY}" font-family="'Instrument Sans', sans-serif" font-size="6.8" font-weight="700" letter-spacing="1.1" fill-opacity="0.78">SYMPTOM CHECK</text>
      <!-- Pulse EKG waveform strip -->
      <rect x="34" y="73" width="126" height="32" rx="5" fill="${PAPER}" stroke="${BURGUNDY}" stroke-width="1" stroke-opacity="0.55" />
      <polyline points="40,90 60,90 67,82 73,97 80,78 87,95 93,90 112,90 119,84 124,93 130,90 153,90" fill="none" stroke="${BURGUNDY}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="mockup-line" />
      <!-- Prompt lines -->
      <line x1="34" y1="118" x2="132" y2="118" stroke="${BURGUNDY}" stroke-width="1.8" stroke-linecap="round" stroke-opacity="0.7" />
      <line x1="34" y1="127" x2="108" y2="127" stroke="${BURGUNDY}" stroke-width="1.2" stroke-linecap="round" stroke-opacity="0.38" />
      <!-- Severity option rows -->
      <rect x="34" y="139" width="126" height="18" rx="4.5" fill="${PAPER}" stroke="${BURGUNDY}" stroke-width="1" stroke-opacity="0.45" />
      <circle cx="44" cy="148" r="3" fill="none" stroke="${BURGUNDY}" stroke-width="1.1" />
      <line x1="53" y1="148" x2="98" y2="148" stroke="${BURGUNDY}" stroke-width="1.4" stroke-linecap="round" stroke-opacity="0.55" />
      <rect x="130" y="144" width="22" height="8" rx="4" fill="none" stroke="${BURGUNDY}" stroke-width="0.9" stroke-opacity="0.5" />

      <rect x="34" y="163" width="126" height="22" rx="5" fill="${BURGUNDY}" fill-opacity="0.1" stroke="${BURGUNDY}" stroke-width="1.35" class="mockup-line" />
      <circle cx="44" cy="174" r="3.4" fill="${BURGUNDY}" />
      <line x1="53" y1="174" x2="104" y2="174" stroke="${BURGUNDY}" stroke-width="1.6" stroke-linecap="round" />
      <path d="M144 174h7m-3-3 3 3-3 3" fill="none" stroke="${BURGUNDY}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" />

      <!-- Right top: Mumbai railway station pin strip -->
      <rect x="184" y="48" width="154" height="68" rx="8" fill="${CREAM}" stroke="${BURGUNDY}" stroke-width="1.35" class="mockup-line" />
      <text x="196" y="64" fill="${BURGUNDY}" font-family="'Instrument Sans', sans-serif" font-size="6.8" font-weight="700" letter-spacing="1.1" fill-opacity="0.78">MUMBAI STATIONS</text>
      <!-- Subtle map grid ticks -->
      <path d="M196 80h130M196 96h130" stroke="${BURGUNDY}" stroke-width="0.7" stroke-opacity="0.18" stroke-dasharray="3 4" />
      <path d="M225 72v34M265 72v34M305 72v34" stroke="${BURGUNDY}" stroke-width="0.7" stroke-opacity="0.16" stroke-dasharray="3 4" />
      <!-- Rail line with 3 nodes -->
      <path d="M202 97 C226 97, 238 86, 263 86 S302 82, 322 78" fill="none" stroke="${BURGUNDY}" stroke-width="1.4" stroke-dasharray="3.5 3" class="mockup-line" />
      <circle cx="208" cy="96.5" r="3" fill="${PAPER}" stroke="${BURGUNDY}" stroke-width="1.3" />
      <circle cx="316" cy="79.5" r="3" fill="${PAPER}" stroke="${BURGUNDY}" stroke-width="1.3" />
      <!-- Highlighted location pin -->
      <circle cx="263" cy="86" r="6" fill="${BURGUNDY}" fill-opacity="0.14" stroke="${BURGUNDY}" stroke-width="0.9" stroke-opacity="0.6" />
      <path d="M263 86c-3.8-4.5-6-7.6-6-10.3a6 6 0 1 1 12 0c0 2.7-2.2 5.8-6 10.3Z" fill="${PAPER}" stroke="${BURGUNDY}" stroke-width="1.45" stroke-linejoin="round" class="mockup-line" />
      <circle cx="263" cy="75.5" r="2.2" fill="${BURGUNDY}" />
      <text x="196" y="109" fill="${BURGUNDY}" font-family="'Instrument Sans', sans-serif" font-size="6.1" font-weight="600" letter-spacing="0.8" fill-opacity="0.7">DADAR · 19 STATIONS</text>

      <!-- Right bottom: Doctor slot list -->
      <rect x="184" y="126" width="154" height="72" rx="8" fill="${CREAM}" stroke="${BURGUNDY}" stroke-width="1.35" class="mockup-line" />
      <!-- Doctor row 1 -->
      <circle cx="203" cy="146" r="8" fill="${PAPER}" stroke="${BURGUNDY}" stroke-width="1.2" />
      <circle cx="203" cy="144" r="2.5" fill="none" stroke="${BURGUNDY}" stroke-width="1" />
      <path d="M198.5 151c.8-2.2 2.4-3.2 4.5-3.2s3.7 1 4.5 3.2" fill="none" stroke="${BURGUNDY}" stroke-width="1" stroke-linecap="round" />
      <line x1="217" y1="142.5" x2="262" y2="142.5" stroke="${BURGUNDY}" stroke-width="1.6" stroke-linecap="round" stroke-opacity="0.8" />
      <line x1="217" y1="149.5" x2="248" y2="149.5" stroke="${BURGUNDY}" stroke-width="1.1" stroke-linecap="round" stroke-opacity="0.4" />
      <rect x="284" y="139" width="42" height="14" rx="7" fill="${BURGUNDY}" fill-opacity="0.12" stroke="${BURGUNDY}" stroke-width="1.15" />
      <text x="305" y="148.2" text-anchor="middle" fill="${BURGUNDY}" font-family="'Instrument Sans', sans-serif" font-size="6.3" font-weight="700" letter-spacing="0.4">10:30</text>
      <!-- Divider -->
      <line x1="196" y1="162" x2="326" y2="162" stroke="${BURGUNDY}" stroke-width="0.9" stroke-opacity="0.22" />
      <!-- Doctor row 2 -->
      <circle cx="203" cy="179" r="8" fill="${PAPER}" stroke="${BURGUNDY}" stroke-width="1.2" />
      <circle cx="203" cy="177" r="2.5" fill="none" stroke="${BURGUNDY}" stroke-width="1" />
      <path d="M198.5 184c.8-2.2 2.4-3.2 4.5-3.2s3.7 1 4.5 3.2" fill="none" stroke="${BURGUNDY}" stroke-width="1" stroke-linecap="round" />
      <line x1="217" y1="175.5" x2="268" y2="175.5" stroke="${BURGUNDY}" stroke-width="1.6" stroke-linecap="round" stroke-opacity="0.72" />
      <line x1="217" y1="182.5" x2="254" y2="182.5" stroke="${BURGUNDY}" stroke-width="1.1" stroke-linecap="round" stroke-opacity="0.36" />
      <rect x="284" y="172" width="42" height="14" rx="7" fill="${PAPER}" stroke="${BURGUNDY}" stroke-width="1.1" stroke-opacity="0.7" />
      <text x="305" y="181.2" text-anchor="middle" fill="${BURGUNDY}" font-family="'Instrument Sans', sans-serif" font-size="6.3" font-weight="600" letter-spacing="0.4">14:00</text>
    </svg>
  `.trim();
}

/**
 * LuminaHub mock-up:
 * - Student submission check rows (passed, gap flagged, passed)
 * - Class mastery bar graph
 * - Follow-up practice card
 */
export function renderLuminaHubMockup() {
  return `
    <svg class="mockup-svg mockup-svg--luminahub" data-mockup-svg="luminahub" viewBox="0 0 360 220" role="img" aria-label="LuminaHub line-art wireframe showing submission checks, mastery bar graph, and follow-up practice card" xmlns="http://www.w3.org/2000/svg">
      <!-- App browser frame -->
      <rect x="8" y="8" width="344" height="204" rx="10" fill="${PAPER}" stroke="${BURGUNDY}" stroke-width="1.5" class="mockup-line" />
      <line x1="8" y1="34" x2="352" y2="34" stroke="${BURGUNDY}" stroke-width="1.1" stroke-opacity="0.45" />
      <!-- Window dots -->
      <circle cx="23" cy="21" r="2.6" fill="none" stroke="${BURGUNDY}" stroke-width="1.2" />
      <circle cx="34" cy="21" r="2.6" fill="none" stroke="${BURGUNDY}" stroke-width="1.2" />
      <circle cx="45" cy="21" r="2.6" fill="none" stroke="${BURGUNDY}" stroke-width="1.2" />
      <!-- Spark emblem -->
      <path d="M67 16c.4 2.7 1.3 3.6 4 4-2.7.4-3.6 1.3-4 4-.4-2.7-1.3-3.6-4-4 2.7-.4 3.6-1.3 4-4Z" fill="${BURGUNDY}" fill-opacity="0.16" stroke="${BURGUNDY}" stroke-width="1" />
      <text x="77" y="24" fill="${BURGUNDY}" font-family="'Instrument Sans', sans-serif" font-size="7.5" font-weight="700" letter-spacing="1.2">LUMINAHUB</text>
      <rect x="280" y="14" width="60" height="14" rx="7" fill="${BURGUNDY}" fill-opacity="0.09" stroke="${BURGUNDY}" stroke-width="1" />
      <text x="310" y="23.5" text-anchor="middle" fill="${BURGUNDY}" font-family="'Instrument Sans', sans-serif" font-size="6.4" font-weight="600" letter-spacing="0.9">AI REVIEW</text>

      <!-- Left column: Submission check rows -->
      <rect x="22" y="48" width="154" height="150" rx="8" fill="${CREAM}" stroke="${BURGUNDY}" stroke-width="1.35" class="mockup-line" />
      <text x="34" y="65" fill="${BURGUNDY}" font-family="'Instrument Sans', sans-serif" font-size="6.8" font-weight="700" letter-spacing="1.1" fill-opacity="0.78">SUBMISSION CHECKS</text>

      <!-- Row 1: Check pass -->
      <rect x="34" y="75" width="130" height="32" rx="5.5" fill="${PAPER}" stroke="${BURGUNDY}" stroke-width="1.05" stroke-opacity="0.6" />
      <circle cx="48" cy="91" r="6.5" fill="${BURGUNDY}" fill-opacity="0.1" stroke="${BURGUNDY}" stroke-width="1.2" />
      <polyline points="45,91.2 47.3,93.5 51.3,88.8" fill="none" stroke="${BURGUNDY}" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" />
      <line x1="61" y1="87.5" x2="122" y2="87.5" stroke="${BURGUNDY}" stroke-width="1.6" stroke-linecap="round" stroke-opacity="0.8" />
      <line x1="61" y1="95" x2="100" y2="95" stroke="${BURGUNDY}" stroke-width="1.1" stroke-linecap="round" stroke-opacity="0.38" />
      <rect x="135" y="86" width="21" height="10" rx="5" fill="${BURGUNDY}" fill-opacity="0.14" stroke="${BURGUNDY}" stroke-width="0.9" />

      <!-- Row 2: Weak area flagged -->
      <rect x="34" y="114" width="130" height="34" rx="5.5" fill="${BURGUNDY}" fill-opacity="0.09" stroke="${BURGUNDY}" stroke-width="1.35" class="mockup-line" />
      <circle cx="48" cy="131" r="6.5" fill="${PAPER}" stroke="${BURGUNDY}" stroke-width="1.35" />
      <line x1="48" y1="127.6" x2="48" y2="131.6" stroke="${BURGUNDY}" stroke-width="1.5" stroke-linecap="round" />
      <circle cx="48" cy="134.5" r="0.9" fill="${BURGUNDY}" />
      <line x1="61" y1="127.5" x2="132" y2="127.5" stroke="${BURGUNDY}" stroke-width="1.7" stroke-linecap="round" />
      <line x1="61" y1="135" x2="112" y2="135" stroke="${BURGUNDY}" stroke-width="1.15" stroke-linecap="round" stroke-opacity="0.52" />
      <text x="148" y="133.5" text-anchor="middle" fill="${BURGUNDY}" font-family="'Instrument Sans', sans-serif" font-size="6.1" font-weight="700" letter-spacing="0.5">GAP</text>

      <!-- Row 3: Check pass -->
      <rect x="34" y="155" width="130" height="32" rx="5.5" fill="${PAPER}" stroke="${BURGUNDY}" stroke-width="1.05" stroke-opacity="0.6" />
      <circle cx="48" cy="171" r="6.5" fill="${BURGUNDY}" fill-opacity="0.1" stroke="${BURGUNDY}" stroke-width="1.2" />
      <polyline points="45,171.2 47.3,173.5 51.3,168.8" fill="none" stroke="${BURGUNDY}" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" />
      <line x1="61" y1="167.5" x2="116" y2="167.5" stroke="${BURGUNDY}" stroke-width="1.6" stroke-linecap="round" stroke-opacity="0.72" />
      <line x1="61" y1="175" x2="94" y2="175" stroke="${BURGUNDY}" stroke-width="1.1" stroke-linecap="round" stroke-opacity="0.36" />
      <rect x="135" y="166" width="21" height="10" rx="5" fill="${BURGUNDY}" fill-opacity="0.14" stroke="${BURGUNDY}" stroke-width="0.9" />

      <!-- Right top: Mastery bar graph -->
      <rect x="188" y="48" width="150" height="84" rx="8" fill="${CREAM}" stroke="${BURGUNDY}" stroke-width="1.35" class="mockup-line" />
      <text x="200" y="64" fill="${BURGUNDY}" font-family="'Instrument Sans', sans-serif" font-size="6.8" font-weight="700" letter-spacing="1.1" fill-opacity="0.78">CLASS MASTERY</text>
      <!-- Faint baseline guides -->
      <line x1="201" y1="78" x2="326" y2="78" stroke="${BURGUNDY}" stroke-width="0.7" stroke-opacity="0.18" stroke-dasharray="2.5 3.5" />
      <line x1="201" y1="95" x2="326" y2="95" stroke="${BURGUNDY}" stroke-width="0.7" stroke-opacity="0.18" stroke-dasharray="2.5 3.5" />
      <line x1="201" y1="114" x2="326" y2="114" stroke="${BURGUNDY}" stroke-width="1.2" stroke-opacity="0.7" />
      <!-- Bars -->
      <rect x="208" y="84" width="14" height="30" rx="2" fill="${BURGUNDY}" fill-opacity="0.18" stroke="${BURGUNDY}" stroke-width="1.25" class="mockup-line" />
      <rect x="231" y="96" width="14" height="18" rx="2" fill="${PAPER}" stroke="${BURGUNDY}" stroke-width="1.25" stroke-dasharray="3 2" class="mockup-line" />
      <rect x="254" y="74" width="14" height="40" rx="2" fill="${BURGUNDY}" fill-opacity="0.28" stroke="${BURGUNDY}" stroke-width="1.25" class="mockup-line" />
      <rect x="277" y="88" width="14" height="26" rx="2" fill="${BURGUNDY}" fill-opacity="0.16" stroke="${BURGUNDY}" stroke-width="1.25" class="mockup-line" />
      <rect x="300" y="79" width="14" height="35" rx="2" fill="${BURGUNDY}" stroke="${BURGUNDY}" stroke-width="1.25" class="mockup-line" />
      <text x="215" y="124" text-anchor="middle" fill="${BURGUNDY}" font-family="'Instrument Sans', sans-serif" font-size="5.6" font-weight="600" fill-opacity="0.65">C1</text>
      <text x="238" y="124" text-anchor="middle" fill="${BURGUNDY}" font-family="'Instrument Sans', sans-serif" font-size="5.6" font-weight="700">C2</text>
      <text x="261" y="124" text-anchor="middle" fill="${BURGUNDY}" font-family="'Instrument Sans', sans-serif" font-size="5.6" font-weight="600" fill-opacity="0.65">C3</text>
      <text x="284" y="124" text-anchor="middle" fill="${BURGUNDY}" font-family="'Instrument Sans', sans-serif" font-size="5.6" font-weight="600" fill-opacity="0.65">C4</text>
      <text x="307" y="124" text-anchor="middle" fill="${BURGUNDY}" font-family="'Instrument Sans', sans-serif" font-size="5.6" font-weight="600" fill-opacity="0.65">C5</text>

      <!-- Right bottom: Follow-up practice card -->
      <rect x="188" y="142" width="150" height="56" rx="8" fill="${PAPER}" stroke="${BURGUNDY}" stroke-width="1.35" stroke-dasharray="4 3" class="mockup-line" />
      <text x="200" y="158" fill="${BURGUNDY}" font-family="'Instrument Sans', sans-serif" font-size="6.4" font-weight="700" letter-spacing="1">FOLLOW-UP SET</text>
      <line x1="200" y1="168" x2="294" y2="168" stroke="${BURGUNDY}" stroke-width="1.5" stroke-linecap="round" stroke-opacity="0.72" />
      <rect x="200" y="176" width="44" height="12" rx="6" fill="${BURGUNDY}" fill-opacity="0.1" stroke="${BURGUNDY}" stroke-width="1" />
      <text x="222" y="184.2" text-anchor="middle" fill="${BURGUNDY}" font-family="'Instrument Sans', sans-serif" font-size="5.6" font-weight="600">3 ITEMS</text>
      <rect x="250" y="176" width="40" height="12" rx="6" fill="none" stroke="${BURGUNDY}" stroke-width="1" stroke-opacity="0.55" />
      <text x="270" y="184.2" text-anchor="middle" fill="${BURGUNDY}" font-family="'Instrument Sans', sans-serif" font-size="5.6" font-weight="600">GUIDED</text>
      <!-- Round arrow button -->
      <circle cx="316" cy="172" r="10" fill="${BURGUNDY}" />
      <path d="M312.5 172h7m-3-3 3 3-3 3" fill="none" stroke="${CREAM}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  `.trim();
}

/**
 * KnowThySelf mock-up:
 * - Slide-based MBTI prompt card with 5-dot Likert scale
 * - Dual-theme toggle pill in header
 * - Four trait percentage bars (E/I, S/N, T/F, J/P)
 */
export function renderKnowThySelfMockup() {
  return `
    <svg class="mockup-svg mockup-svg--knowthyself" data-mockup-svg="knowthyself" viewBox="0 0 360 220" role="img" aria-label="KnowThySelf line-art wireframe showing MBTI slide card, scale dots, and four trait percentage bars" xmlns="http://www.w3.org/2000/svg">
      <!-- App browser frame -->
      <rect x="8" y="8" width="344" height="204" rx="10" fill="${PAPER}" stroke="${BURGUNDY}" stroke-width="1.5" class="mockup-line" />
      <line x1="8" y1="34" x2="352" y2="34" stroke="${BURGUNDY}" stroke-width="1.1" stroke-opacity="0.45" />
      <!-- Window dots -->
      <circle cx="23" cy="21" r="2.6" fill="none" stroke="${BURGUNDY}" stroke-width="1.2" />
      <circle cx="34" cy="21" r="2.6" fill="none" stroke="${BURGUNDY}" stroke-width="1.2" />
      <circle cx="45" cy="21" r="2.6" fill="none" stroke="${BURGUNDY}" stroke-width="1.2" />
      <text x="62" y="24" fill="${BURGUNDY}" font-family="'Instrument Sans', sans-serif" font-size="7.5" font-weight="700" letter-spacing="1.2">KNOWTHYSELF</text>
      <!-- Dual-theme pill toggle -->
      <rect x="304" y="14" width="34" height="14" rx="7" fill="${CREAM}" stroke="${BURGUNDY}" stroke-width="1.1" />
      <circle cx="312" cy="21" r="4.2" fill="${BURGUNDY}" />
      <path d="M329 17.5a3.7 3.7 0 1 0 0 7 3.2 3.2 0 0 1 0-7Z" fill="none" stroke="${BURGUNDY}" stroke-width="1" />

      <!-- Top stacked slide deck -->
      <rect x="44" y="45" width="272" height="72" rx="8" fill="${CREAM}" fill-opacity="0.55" stroke="${BURGUNDY}" stroke-width="1" stroke-opacity="0.4" />
      <rect x="32" y="51" width="296" height="70" rx="8" fill="${CREAM}" stroke="${BURGUNDY}" stroke-width="1.4" class="mockup-line" />
      <text x="48" y="67" fill="${BURGUNDY}" font-family="'Instrument Sans', sans-serif" font-size="6.4" font-weight="700" letter-spacing="1.1" fill-opacity="0.72">SLIDE 04 / 20</text>
      <!-- Progress line -->
      <line x1="258" y1="64.5" x2="312" y2="64.5" stroke="${BURGUNDY}" stroke-width="2" stroke-linecap="round" stroke-opacity="0.2" />
      <line x1="258" y1="64.5" x2="278" y2="64.5" stroke="${BURGUNDY}" stroke-width="2" stroke-linecap="round" />
      <!-- Question lines -->
      <line x1="76" y1="79" x2="284" y2="79" stroke="${BURGUNDY}" stroke-width="1.9" stroke-linecap="round" stroke-opacity="0.82" />
      <line x1="112" y1="89" x2="248" y2="89" stroke="${BURGUNDY}" stroke-width="1.3" stroke-linecap="round" stroke-opacity="0.42" />
      <!-- 5-dot Likert scale -->
      <line x1="108" y1="106" x2="252" y2="106" stroke="${BURGUNDY}" stroke-width="1" stroke-opacity="0.25" />
      <circle cx="108" cy="106" r="5.5" fill="${PAPER}" stroke="${BURGUNDY}" stroke-width="1.25" />
      <circle cx="144" cy="106" r="4.5" fill="${PAPER}" stroke="${BURGUNDY}" stroke-width="1.2" />
      <circle cx="180" cy="106" r="3.8" fill="${PAPER}" stroke="${BURGUNDY}" stroke-width="1.15" />
      <circle cx="216" cy="106" r="4.8" fill="${BURGUNDY}" stroke="${BURGUNDY}" stroke-width="1.25" class="mockup-line" />
      <circle cx="252" cy="106" r="5.5" fill="${PAPER}" stroke="${BURGUNDY}" stroke-width="1.25" />
      <text x="86" y="108.5" text-anchor="end" fill="${BURGUNDY}" font-family="'Instrument Sans', sans-serif" font-size="5.6" font-weight="600" letter-spacing="0.6" fill-opacity="0.65">NO</text>
      <text x="274" y="108.5" fill="${BURGUNDY}" font-family="'Instrument Sans', sans-serif" font-size="5.6" font-weight="600" letter-spacing="0.6" fill-opacity="0.65">YES</text>

      <!-- Bottom: 4 Trait percentage bars -->
      <rect x="32" y="131" width="296" height="68" rx="8" fill="${CREAM}" stroke="${BURGUNDY}" stroke-width="1.35" class="mockup-line" />
      <!-- Trait 1: E / I -->
      <text x="48" y="149" fill="${BURGUNDY}" font-family="'Instrument Sans', sans-serif" font-size="6.4" font-weight="700" letter-spacing="0.8">E</text>
      <rect x="64" y="143.5" width="208" height="6.5" rx="3.25" fill="${PAPER}" stroke="${BURGUNDY}" stroke-width="1" stroke-opacity="0.45" />
      <rect x="64" y="143.5" width="132" height="6.5" rx="3.25" fill="${BURGUNDY}" class="mockup-line" />
      <text x="282" y="149" fill="${BURGUNDY}" font-family="'Instrument Sans', sans-serif" font-size="6.2" font-weight="700">64%</text>
      <text x="312" y="149" text-anchor="end" fill="${BURGUNDY}" font-family="'Instrument Sans', sans-serif" font-size="6.4" font-weight="600" fill-opacity="0.55">I</text>

      <!-- Trait 2: S / N -->
      <text x="48" y="162.5" fill="${BURGUNDY}" font-family="'Instrument Sans', sans-serif" font-size="6.4" font-weight="600" fill-opacity="0.55">S</text>
      <rect x="64" y="157" width="208" height="6.5" rx="3.25" fill="${PAPER}" stroke="${BURGUNDY}" stroke-width="1" stroke-opacity="0.45" />
      <rect x="116" y="157" width="156" height="6.5" rx="3.25" fill="${BURGUNDY}" fill-opacity="0.72" class="mockup-line" />
      <text x="282" y="162.5" fill="${BURGUNDY}" font-family="'Instrument Sans', sans-serif" font-size="6.2" font-weight="700">75%</text>
      <text x="312" y="162.5" text-anchor="end" fill="${BURGUNDY}" font-family="'Instrument Sans', sans-serif" font-size="6.4" font-weight="700">N</text>

      <!-- Trait 3: T / F -->
      <text x="48" y="176" fill="${BURGUNDY}" font-family="'Instrument Sans', sans-serif" font-size="6.4" font-weight="700" letter-spacing="0.8">T</text>
      <rect x="64" y="170.5" width="208" height="6.5" rx="3.25" fill="${PAPER}" stroke="${BURGUNDY}" stroke-width="1" stroke-opacity="0.45" />
      <rect x="64" y="170.5" width="144" height="6.5" rx="3.25" fill="${BURGUNDY}" fill-opacity="0.88" class="mockup-line" />
      <text x="282" y="176" fill="${BURGUNDY}" font-family="'Instrument Sans', sans-serif" font-size="6.2" font-weight="700">69%</text>
      <text x="312" y="176" text-anchor="end" fill="${BURGUNDY}" font-family="'Instrument Sans', sans-serif" font-size="6.4" font-weight="600" fill-opacity="0.55">F</text>

      <!-- Trait 4: J / P -->
      <text x="48" y="189.5" fill="${BURGUNDY}" font-family="'Instrument Sans', sans-serif" font-size="6.4" font-weight="700" letter-spacing="0.8">J</text>
      <rect x="64" y="184" width="208" height="6.5" rx="3.25" fill="${PAPER}" stroke="${BURGUNDY}" stroke-width="1" stroke-opacity="0.45" />
      <rect x="64" y="184" width="116" height="6.5" rx="3.25" fill="${BURGUNDY}" fill-opacity="0.58" class="mockup-line" />
      <text x="282" y="189.5" fill="${BURGUNDY}" font-family="'Instrument Sans', sans-serif" font-size="6.2" font-weight="700">56%</text>
      <text x="312" y="189.5" text-anchor="end" fill="${BURGUNDY}" font-family="'Instrument Sans', sans-serif" font-size="6.4" font-weight="600" fill-opacity="0.55">P</text>
    </svg>
  `.trim();
}

/**
 * HeatSafe AI mock-up:
 * - Heat-risk gauge dial with severity level
 * - Daily water intake tracker strip
 * - Symptom check rows and emergency tips card
 */
export function renderHeatSafeMockup() {
  return `
    <svg class="mockup-svg mockup-svg--heatsafe" data-mockup-svg="heatsafe" viewBox="0 0 360 220" role="img" aria-label="HeatSafe AI line-art wireframe showing heat-risk gauge, water intake plan, symptom checks, and emergency tips" xmlns="http://www.w3.org/2000/svg">
      <!-- App browser frame -->
      <rect x="8" y="8" width="344" height="204" rx="10" fill="${PAPER}" stroke="${BURGUNDY}" stroke-width="1.5" class="mockup-line" />
      <line x1="8" y1="34" x2="352" y2="34" stroke="${BURGUNDY}" stroke-width="1.1" stroke-opacity="0.45" />
      <!-- Window dots -->
      <circle cx="23" cy="21" r="2.6" fill="none" stroke="${BURGUNDY}" stroke-width="1.2" />
      <circle cx="34" cy="21" r="2.6" fill="none" stroke="${BURGUNDY}" stroke-width="1.2" />
      <circle cx="45" cy="21" r="2.6" fill="none" stroke="${BURGUNDY}" stroke-width="1.2" />
      <!-- Sun / heat icon -->
      <circle cx="66" cy="21" r="3.4" fill="${BURGUNDY}" fill-opacity="0.14" stroke="${BURGUNDY}" stroke-width="1.15" />
      <path d="M66 15.2v1.3M66 25.5v1.3M60.2 21h1.3M70.5 21h1.3" stroke="${BURGUNDY}" stroke-width="1.05" stroke-linecap="round" />
      <text x="77" y="24" fill="${BURGUNDY}" font-family="'Instrument Sans', sans-serif" font-size="7.5" font-weight="700" letter-spacing="1.2">HEATSAFE AI</text>
      <rect x="276" y="14" width="64" height="14" rx="7" fill="${BURGUNDY}" fill-opacity="0.09" stroke="${BURGUNDY}" stroke-width="1" />
      <text x="308" y="23.5" text-anchor="middle" fill="${BURGUNDY}" font-family="'Instrument Sans', sans-serif" font-size="6.2" font-weight="600" letter-spacing="0.8">GEMINI AI</text>

      <!-- Left column: Heat-risk gauge + Water intake plan -->
      <rect x="22" y="48" width="150" height="86" rx="8" fill="${CREAM}" stroke="${BURGUNDY}" stroke-width="1.35" class="mockup-line" />
      <text x="34" y="64" fill="${BURGUNDY}" font-family="'Instrument Sans', sans-serif" font-size="6.8" font-weight="700" letter-spacing="1.1" fill-opacity="0.78">HEAT-RISK GAUGE</text>
      <!-- Semi-circular gauge arc -->
      <path d="M52 108a45 45 0 0 1 90 0" fill="none" stroke="${BURGUNDY}" stroke-width="6" stroke-opacity="0.16" stroke-linecap="round" />
      <path d="M52 108a45 45 0 0 1 68-38.5" fill="none" stroke="${BURGUNDY}" stroke-width="6" stroke-linecap="round" class="mockup-line" />
      <!-- Gauge needle -->
      <line x1="97" y1="108" x2="117" y2="80" stroke="${BURGUNDY}" stroke-width="1.8" stroke-linecap="round" class="mockup-line" />
      <circle cx="97" cy="108" r="3.8" fill="${PAPER}" stroke="${BURGUNDY}" stroke-width="1.5" />
      <text x="97" y="124" text-anchor="middle" fill="${BURGUNDY}" font-family="'Instrument Sans', sans-serif" font-size="6.5" font-weight="700" letter-spacing="0.9">HIGH · 41°C</text>

      <!-- Left bottom: Water intake tracker -->
      <rect x="22" y="142" width="150" height="56" rx="8" fill="${CREAM}" stroke="${BURGUNDY}" stroke-width="1.35" class="mockup-line" />
      <text x="34" y="158" fill="${BURGUNDY}" font-family="'Instrument Sans', sans-serif" font-size="6.6" font-weight="700" letter-spacing="1" fill-opacity="0.78">WATER PLAN</text>
      <text x="160" y="158" text-anchor="end" fill="${BURGUNDY}" font-family="'Instrument Sans', sans-serif" font-size="6.4" font-weight="700">2.4L / 3.0L</text>
      <!-- 5 water cup blocks -->
      <rect x="34" y="167" width="18" height="20" rx="3" fill="${BURGUNDY}" stroke="${BURGUNDY}" stroke-width="1.15" />
      <rect x="58" y="167" width="18" height="20" rx="3" fill="${BURGUNDY}" fill-opacity="0.8" stroke="${BURGUNDY}" stroke-width="1.15" />
      <rect x="82" y="167" width="18" height="20" rx="3" fill="${BURGUNDY}" fill-opacity="0.55" stroke="${BURGUNDY}" stroke-width="1.15" />
      <rect x="106" y="167" width="18" height="20" rx="3" fill="${BURGUNDY}" fill-opacity="0.24" stroke="${BURGUNDY}" stroke-width="1.15" />
      <rect x="130" y="167" width="18" height="20" rx="3" fill="${PAPER}" stroke="${BURGUNDY}" stroke-width="1.15" stroke-dasharray="2.5 2" />

      <!-- Right top: Symptom checks -->
      <rect x="184" y="48" width="154" height="86" rx="8" fill="${CREAM}" stroke="${BURGUNDY}" stroke-width="1.35" class="mockup-line" />
      <text x="196" y="64" fill="${BURGUNDY}" font-family="'Instrument Sans', sans-serif" font-size="6.8" font-weight="700" letter-spacing="1.1" fill-opacity="0.78">SYMPTOM CHECKS</text>
      <!-- Check row 1 -->
      <rect x="196" y="73" width="130" height="22" rx="4.5" fill="${PAPER}" stroke="${BURGUNDY}" stroke-width="1.05" stroke-opacity="0.65" />
      <rect x="204" y="79.5" width="9" height="9" rx="2" fill="${BURGUNDY}" fill-opacity="0.14" stroke="${BURGUNDY}" stroke-width="1.15" />
      <polyline points="206,84.2 208,86 211,82.2" fill="none" stroke="${BURGUNDY}" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" />
      <line x1="220" y1="84" x2="294" y2="84" stroke="${BURGUNDY}" stroke-width="1.6" stroke-linecap="round" stroke-opacity="0.78" />
      <!-- Check row 2 -->
      <rect x="196" y="101" width="130" height="22" rx="4.5" fill="${PAPER}" stroke="${BURGUNDY}" stroke-width="1.05" stroke-opacity="0.55" />
      <rect x="204" y="107.5" width="9" height="9" rx="2" fill="none" stroke="${BURGUNDY}" stroke-width="1.15" />
      <line x1="220" y1="112" x2="282" y2="112" stroke="${BURGUNDY}" stroke-width="1.5" stroke-linecap="round" stroke-opacity="0.55" />
      <rect x="298" y="108" width="20" height="8" rx="4" fill="${BURGUNDY}" fill-opacity="0.12" stroke="${BURGUNDY}" stroke-width="0.9" />

      <!-- Right bottom: Emergency tips card -->
      <rect x="184" y="142" width="154" height="56" rx="8" fill="${BURGUNDY}" fill-opacity="0.09" stroke="${BURGUNDY}" stroke-width="1.35" class="mockup-line" />
      <circle cx="201" cy="160" r="6.5" fill="${PAPER}" stroke="${BURGUNDY}" stroke-width="1.25" />
      <line x1="201" y1="156.8" x2="201" y2="160.5" stroke="${BURGUNDY}" stroke-width="1.4" stroke-linecap="round" />
      <circle cx="201" cy="163.3" r="0.85" fill="${BURGUNDY}" />
      <text x="213" y="162.5" fill="${BURGUNDY}" font-family="'Instrument Sans', sans-serif" font-size="6.4" font-weight="700" letter-spacing="0.9">EMERGENCY TIPS</text>
      <line x1="196" y1="175" x2="320" y2="175" stroke="${BURGUNDY}" stroke-width="1.5" stroke-linecap="round" stroke-opacity="0.72" />
      <line x1="196" y1="184" x2="290" y2="184" stroke="${BURGUNDY}" stroke-width="1.2" stroke-linecap="round" stroke-opacity="0.45" />
    </svg>
  `.trim();
}

export function renderMockup(name) {
  switch (name) {
    case 'lifelink':
      return renderLifeLinkMockup();
    case 'luminahub':
      return renderLuminaHubMockup();
    case 'knowthyself':
      return renderKnowThySelfMockup();
    case 'heatsafe':
      return renderHeatSafeMockup();
    default:
      return '';
  }
}

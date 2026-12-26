/**
 * Letter-by-letter centerline SVG painter for Bebas Neue headings.
 *
 * Uses exact glyph outlines + Zhang-Suen centerline strokes from
 * src/data/bebas-strokes.json (y-down, upm=1000, ascent=900, descent=-300).
 * Keeps real DOM text in place for accessibility/layout with transparent fill
 * while painting masked wet strokes and fading in crisp clean glyphs.
 */

import gsap from 'gsap';
import bebasStrokes from '../data/bebas-strokes.json';
import { createDocRectTracker } from './bandPainter.js';
import { BRUSH_COLORS } from './brushes.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const META = bebasStrokes.meta;
const GLYPHS = bebasStrokes.glyphs;

let filterCounter = 0;
const baselineRatioCache = new Map();
let measureCtx = null;

function bumpHostToken(el) {
  const next = (el._paintToken || 0) + 1;
  el._paintToken = next;
  return next;
}

function registerHostTween(el, tween, onCancel) {
  if (!el._activePaintTweens) {
    el._activePaintTweens = new Set();
  }
  if (typeof onCancel === 'function') {
    tween._onHostCancel = onCancel;
  }
  el._activePaintTweens.add(tween);
  return tween;
}

function unregisterHostTween(el, tween) {
  if (el._activePaintTweens) {
    el._activePaintTweens.delete(tween);
  }
}

function killHostPaintTweens(el) {
  if (el._activePaintTweens) {
    const items = Array.from(el._activePaintTweens);
    el._activePaintTweens.clear();
    for (const tween of items) {
      tween.kill();
      if (typeof tween._onHostCancel === 'function') {
        tween._onHostCancel();
      }
    }
  }
}

function svgEl(tag, attrs = {}) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    node.setAttribute(k, String(v));
  }
  return node;
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function polylineToPathD(points) {
  if (!points || points.length === 0) return '';
  if (points.length === 1) {
    const [x, y] = points[0];
    return `M ${x} ${y} L ${x + 0.1} ${y}`;
  }
  let d = `M ${points[0][0]} ${points[0][1]}`;
  for (let i = 1; i < points.length; i += 1) {
    d += ` L ${points[i][0]} ${points[i][1]}`;
  }
  return d;
}

function computePolylineSegments(points) {
  const cum = [0];
  let total = 0;
  for (let i = 1; i < points.length; i += 1) {
    total += Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
    cum.push(total);
  }
  return { cum, total: Math.max(0.01, total) };
}

function samplePolyline(points, cum, total, t) {
  if (points.length === 1) return points[0];
  const target = clamp(t, 0, 1) * total;
  let idx = 1;
  while (idx < cum.length - 1 && cum[idx] < target) {
    idx += 1;
  }
  const segStart = cum[idx - 1];
  const segLen = Math.max(0.0001, cum[idx] - segStart);
  const localT = clamp((target - segStart) / segLen, 0, 1);
  const p0 = points[idx - 1];
  const p1 = points[idx];
  return [p0[0] + (p1[0] - p0[0]) * localT, p0[1] + (p1[1] - p0[1]) * localT];
}

function measureBaselineRatio(style) {
  const fontFamily = style.fontFamily || "'Bebas Neue', sans-serif";
  const fontWeight = style.fontWeight || '400';
  const fontSize = style.fontSize || '16px';
  const cacheKey = `${fontFamily}|${fontWeight}|${fontSize}`;
  if (baselineRatioCache.has(cacheKey)) {
    return baselineRatioCache.get(cacheKey);
  }

  const fallback = META.ascent / (META.ascent - META.descent);
  try {
    if (!measureCtx) {
      const canvas = document.createElement('canvas');
      measureCtx = canvas.getContext('2d');
    }
    if (!measureCtx) {
      baselineRatioCache.set(cacheKey, fallback);
      return fallback;
    }
    measureCtx.font = `${fontWeight} ${fontSize} ${fontFamily}`;
    const metrics = measureCtx.measureText('H');
    const asc = metrics.fontBoundingBoxAscent;
    const desc = metrics.fontBoundingBoxDescent;
    if (Number.isFinite(asc) && Number.isFinite(desc) && asc + desc > 0) {
      const ratio = asc / (asc + desc);
      baselineRatioCache.set(cacheKey, ratio);
      return ratio;
    }
  } catch {
    // Fall back to JSON metrics
  }
  baselineRatioCache.set(cacheKey, fallback);
  return fallback;
}

function pickBestRect(rects) {
  if (!rects || rects.length === 0) return null;
  let best = null;
  let bestArea = -1;
  for (let i = 0; i < rects.length; i += 1) {
    const r = rects[i];
    const area = r.width * r.height;
    if (r.width > 0.2 && r.height > 0.2 && area > bestArea) {
      bestArea = area;
      best = r;
    }
  }
  return best;
}

/**
 * Walks all text nodes inside hostEl and measures every glyph's exact screen box.
 */
function measureCharacters(hostEl) {
  const hostRect = hostEl.getBoundingClientRect();
  if (hostRect.width <= 0 || hostRect.height <= 0) return [];

  const walker = document.createTreeWalker(hostEl, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (node.parentElement && node.parentElement.closest('.letter-paint-svg')) {
        return NodeFilter.FILTER_REJECT;
      }
      return node.nodeValue && node.nodeValue.trim().length > 0
        ? NodeFilter.FILTER_ACCEPT
        : NodeFilter.FILTER_REJECT;
    },
  });

  const letters = [];
  const range = document.createRange();
  let textNode;

  while ((textNode = walker.nextNode())) {
    const text = textNode.nodeValue || '';
    const parent = textNode.parentElement || hostEl;
    const style = window.getComputedStyle(parent);
    const fontSizePx = parseFloat(style.fontSize) || 48;
    const letterSpacingPx = style.letterSpacing === 'normal' ? 0 : parseFloat(style.letterSpacing) || 0;
    const scale = fontSizePx / META.upm;
    const color = style.color || '#2B1416';
    const baselineRatio = measureBaselineRatio(style);

    for (let i = 0; i < text.length; i += 1) {
      const rawChar = text[i];
      if (/\s/.test(rawChar)) continue;
      const ch = rawChar.toUpperCase();
      const glyph = GLYPHS[ch];
      if (!glyph) continue;

      range.setStart(textNode, i);
      range.setEnd(textNode, i + 1);
      const rect = pickBestRect(range.getClientRects());
      if (!rect) continue;

      const advPx = glyph.advanceWidth * scale;
      // Subtract trailing letter-spacing from measured box to align glyph advance accurately.
      const glyphBoxWidth = Math.max(advPx * 0.85, rect.width - Math.max(0, letterSpacingPx));
      const xAdjust = (glyphBoxWidth - advPx) * 0.5;
      const baselineY = rect.top + rect.height * baselineRatio;

      const tx = rect.left - hostRect.left + xAdjust;
      const ty = baselineY - hostRect.top - META.ascent * scale;

      letters.push({
        char: ch,
        glyph,
        scale,
        color,
        tx,
        ty,
        centerX: rect.left + rect.width * 0.5,
        lineY: Math.round(rect.top / Math.max(10, fontSizePx * 0.5)),
        fontSizePx,
      });
    }
  }

  // Paint in reading order: top line -> bottom line, left -> right.
  letters.sort((a, b) => {
    if (a.lineY !== b.lineY) return a.lineY - b.lineY;
    return a.centerX - b.centerX;
  });

  return letters;
}

function getBrushPaletteForHeading(kind, paintColor) {
  const c = paintColor.replace(/\s+/g, '').toLowerCase();
  // Light cream heading on burgundy background — pick high-contrast visible brushes.
  if (c === 'rgb(255,240,220)' || c === '#fff0dc') {
    return [BRUSH_COLORS.tan, BRUSH_COLORS.rose, BRUSH_COLORS.ink, BRUSH_COLORS.burgundy];
  }
  if (c === 'rgb(121,11,19)' || c === '#790b13') {
    return kind === 'hero'
      ? [BRUSH_COLORS.burgundy, BRUSH_COLORS.deepBurgundy]
      : [BRUSH_COLORS.burgundy, BRUSH_COLORS.deepBurgundy, BRUSH_COLORS.rose];
  }
  // Dark ink headings.
  return kind === 'hero'
    ? [BRUSH_COLORS.ink, BRUSH_COLORS.burgundy]
    : [BRUSH_COLORS.ink, BRUSH_COLORS.deepBurgundy, BRUSH_COLORS.tan, BRUSH_COLORS.rose];
}

export function resetLetterElement(hostEl) {
  if (!hostEl) return;
  bumpHostToken(hostEl);
  killHostPaintTweens(hostEl);
  const overlays = hostEl.querySelectorAll('.letter-paint-svg');
  overlays.forEach((svg) => {
    gsap.killTweensOf(svg);
    svg.remove();
  });
  hostEl.classList.remove('is-letters-native', 'is-painting', 'is-painted');
  hostEl.removeAttribute('data-paint-done');
}

export function revealLetterElementInstant(hostEl) {
  if (!hostEl) return;
  resetLetterElement(hostEl);
  hostEl.classList.add('is-letters-native', 'is-painted');
  hostEl.setAttribute('data-paint-done', 'true');
}

/**
 * Builds the masked SVG overlay immediately for a heading so every letter
 * begins strictly unpainted (zero flash).
 */
function buildLetterOverlay(hostEl) {
  resetLetterElement(hostEl);

  const computedPos = window.getComputedStyle(hostEl).position;
  if (computedPos === 'static') {
    hostEl.style.position = 'relative';
  }

  const hostRect = hostEl.getBoundingClientRect();
  const letters = measureCharacters(hostEl);
  if (!letters.length) return null;

  filterCounter += 1;
  const uid = `lp-${filterCounter}`;
  const filterId = `${uid}-wet`;

  const svg = svgEl('svg', {
    class: 'letter-paint-svg',
    width: Math.max(1, Math.ceil(hostRect.width)),
    height: Math.max(1, Math.ceil(hostRect.height)),
    viewBox: `0 0 ${Math.max(1, hostRect.width).toFixed(2)} ${Math.max(1, hostRect.height).toFixed(2)}`,
    'aria-hidden': 'true',
    focusable: 'false',
  });
  svg.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:2;';

  const defs = svgEl('defs');
  const filter = svgEl('filter', {
    id: filterId,
    x: '-12%',
    y: '-12%',
    width: '124%',
    height: '124%',
    filterUnits: 'objectBoundingBox',
  });
  filter.appendChild(
    svgEl('feTurbulence', {
      type: 'fractalNoise',
      baseFrequency: '0.038 0.055',
      numOctaves: '1',
      seed: String((filterCounter * 7) % 97),
      result: 'wetNoise',
    })
  );
  filter.appendChild(
    svgEl('feDisplacementMap', {
      in: 'SourceGraphic',
      in2: 'wetNoise',
      scale: '14',
      xChannelSelector: 'R',
      yChannelSelector: 'G',
    })
  );
  defs.appendChild(filter);

  const layer = svgEl('g');
  const letterJobs = [];

  letters.forEach((item, idx) => {
    const { glyph, scale, color, tx, ty } = item;
    const maskId = `${uid}-m-${idx}`;
    const mask = svgEl('mask', {
      id: maskId,
      maskUnits: 'userSpaceOnUse',
      x: String(glyph.xMin - 180),
      y: '-180',
      width: String(Math.max(glyph.advanceWidth, glyph.xMax) + 360),
      height: String(META.lineBoxHeight + 360),
    });

    const maskStrokeWidth = Math.max(96, glyph.strokeWidth * 1.24);
    const strokeJobs = [];

    (glyph.strokes || []).forEach((pts) => {
      if (!pts || pts.length === 0) return;
      const d = polylineToPathD(pts);
      const { cum, total } = computePolylineSegments(pts);
      const pathEl = svgEl('path', {
        d,
        fill: 'none',
        stroke: '#fff',
        'stroke-width': maskStrokeWidth.toFixed(1),
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
      });
      mask.appendChild(pathEl);

      // Measure actual rendered SVG path length after attaching to DOM.
      strokeJobs.push({ pathEl, pts, cum, total, pathLen: total });
    });

    defs.appendChild(mask);

    const g = svgEl('g', {
      transform: `translate(${tx.toFixed(2)}, ${ty.toFixed(2)}) scale(${scale.toFixed(5)})`,
    });

    const wetPath = svgEl('path', {
      d: glyph.outline,
      fill: color,
      mask: `url(#${maskId})`,
      filter: `url(#${filterId})`,
    });

    const cleanPath = svgEl('path', {
      class: 'letter-clean',
      d: glyph.outline,
      fill: color,
      opacity: '0',
    });

    g.appendChild(wetPath);
    g.appendChild(cleanPath);
    layer.appendChild(g);

    letterJobs.push({
      ...item,
      wetPath,
      cleanPath,
      strokeJobs,
    });
  });

  svg.appendChild(defs);
  svg.appendChild(layer);
  hostEl.appendChild(svg);

  // Compute exact SVG path lengths once attached.
  for (const job of letterJobs) {
    for (const s of job.strokeJobs) {
      let len = s.total;
      try {
        len = s.pathEl.getTotalLength();
      } catch {
        // Use polyline fallback
      }
      s.pathLen = Math.max(0.5, len);
      s.pathEl.style.strokeDasharray = `${s.pathLen.toFixed(2)}`;
      s.pathEl.style.strokeDashoffset = `${(s.pathLen + 2).toFixed(2)}`;
      s.pathEl.style.opacity = '0';
    }
  }

  return { svg, letterJobs };
}

function getStrokeDuration(strokeJob, letterItem, kind) {
  const screenLen = strokeJob.pathLen * letterItem.scale;
  if (kind === 'hero') {
    return clamp((screenLen / 100) * 0.068, 0.032, 0.085);
  }
  return clamp(0.035 + screenLen / 2400, 0.035, 0.095);
}

/**
 * Animates a single [data-paint-letters] heading using 1–4 brushes from the pool.
 */
export async function paintLetterHeading(hostEl, pool, opts = {}) {
  if (!hostEl || !pool) return false;
  if (hostEl.hasAttribute('data-paint-done')) return true;

  const token = opts.token ?? pool.getGeneration();
  const kind = hostEl.getAttribute('data-paint-letters') || 'heading';
  const budgetAttr = Number(hostEl.getAttribute('data-brush-budget'));
  const rawMax = Number.isFinite(opts.maxBrushes) && opts.maxBrushes > 0
    ? opts.maxBrushes
    : Number.isFinite(budgetAttr) && budgetAttr > 0
      ? budgetAttr
      : kind === 'hero'
        ? 2
        : 3;
  const maxBrushes = Math.min(4, Math.max(1, rawMax));

  const built = buildLetterOverlay(hostEl);
  if (!built || built.letterJobs.length === 0) {
    revealLetterElementInstant(hostEl);
    return true;
  }

  const { svg, letterJobs } = built;
  const localToken = bumpHostToken(hostEl);
  const isCancelled = () =>
    token !== pool.getGeneration() || hostEl._paintToken !== localToken || !svg.isConnected;

  const workerCount = Math.min(maxBrushes, letterJobs.length);
  const palette = getBrushPaletteForHeading(kind, letterJobs[0].color);

  hostEl.classList.add('is-painting');

  // Group letters across brushes so each brush owns contiguous spans (natural hand flow!).
  const chunkSize = Math.ceil(letterJobs.length / workerCount);
  const groups = [];
  for (let w = 0; w < workerCount; w += 1) {
    const start = w * chunkSize;
    const slice = letterJobs.slice(start, start + chunkSize);
    if (slice.length > 0) {
      groups.push({
        color: palette[w % palette.length],
        letters: slice,
        delayMs: w * (kind === 'hero' ? 28 : 44),
      });
    }
  }

  const svgRectTracker = createDocRectTracker(svg);

  const runWorker = async (group) => {
    if (group.delayMs > 0) {
      await new Promise((r) => window.setTimeout(r, group.delayMs));
    }
    if (isCancelled()) return false;

    const brush = await pool.requestBrush(group.color, token);
    if (!brush || isCancelled()) {
      if (brush) pool.releaseBrush(brush, { hideDelay: 40, token });
      return false;
    }

    const fadePromises = [];

    try {
      for (const letter of group.letters) {
        if (isCancelled()) return false;

        for (let sIdx = 0; sIdx < letter.strokeJobs.length; sIdx += 1) {
          if (isCancelled()) return false;
          const stroke = letter.strokeJobs[sIdx];
          const [startPx, startPy] = stroke.pts[0];

          const startPosFn = () => {
            if (isCancelled()) return null;
            const sr = svgRectTracker.getViewportRect();
            return {
              x: sr.left + letter.tx + startPx * letter.scale,
              y: sr.top + letter.ty + startPy * letter.scale,
            };
          };

          const approachDur =
            sIdx === 0
              ? kind === 'hero'
                ? 0.045
                : 0.055
              : kind === 'hero'
                ? 0.025
                : 0.035;

          const arrived = await pool.flyBrushTo(brush, startPosFn, approachDur, {
            token,
            isCancelled,
            arcLift: sIdx === 0 ? 24 : 12,
            landPressed: true,
            ease: 'power2.inOut',
          });
          if (!arrived || isCancelled()) return false;

          const duration = getStrokeDuration(stroke, letter, kind);
          const state = { t: 0 };

          const stroked = await new Promise((resolve) => {
            let settled = false;
            let tween = null;
            const settle = (ok) => {
              if (settled) return;
              settled = true;
              if (tween) unregisterHostTween(hostEl, tween);
              resolve(ok);
            };

            tween = registerHostTween(
              hostEl,
              gsap.to(state, {
                t: 1,
                duration,
                ease: 'power1.inOut',
                onStart: () => {
                  if (isCancelled()) return;
                  stroke.pathEl.style.opacity = '1';
                },
                onUpdate: () => {
                  if (isCancelled()) {
                    tween.kill();
                    settle(false);
                    return;
                  }
                  const t = state.t;
                  const [px, py] = samplePolyline(stroke.pts, stroke.cum, stroke.total, t);
                  const sr = svgRectTracker.getViewportRect();
                  const tipX = sr.left + letter.tx + px * letter.scale;
                  const tipY = sr.top + letter.ty + py * letter.scale;

                  stroke.pathEl.style.opacity = t > 0 ? '1' : '0';
                  stroke.pathEl.style.strokeDashoffset = `${(stroke.pathLen * (1 - t)).toFixed(2)}`;

                  pool.moveBrushInstant(brush, tipX, tipY, {
                    opacity: 1,
                    scale: 1,
                    pressed: true,
                    velocitySmooth: 0.34,
                    angleSmooth: 0.24,
                  });
                },
                onInterrupt: () => {
                  settle(false);
                },
                onComplete: () => {
                  if (isCancelled()) {
                    settle(false);
                    return;
                  }
                  stroke.pathEl.style.opacity = '1';
                  stroke.pathEl.style.strokeDashoffset = '0';
                  settle(true);
                },
              }),
              () => settle(false)
            );
          });

          if (!stroked || isCancelled()) return false;
        }

        // Cross-fade crisp clean glyph non-blocking as the brush moves to the next letter.
        const fadePromise = new Promise((resolve) => {
          let settled = false;
          let fadeTween = null;
          const settle = () => {
            if (settled) return;
            settled = true;
            if (fadeTween) unregisterHostTween(hostEl, fadeTween);
            resolve();
          };

          const obj = { op: 0 };
          fadeTween = registerHostTween(
            hostEl,
            gsap.to(obj, {
              op: 1,
              duration: kind === 'hero' ? 0.07 : 0.09,
              ease: 'power1.out',
              onUpdate: () => {
                if (isCancelled()) {
                  fadeTween.kill();
                  settle();
                  return;
                }
                letter.cleanPath.setAttribute('opacity', obj.op.toFixed(3));
              },
              onInterrupt: () => {
                settle();
              },
              onComplete: () => {
                if (!isCancelled()) {
                  letter.cleanPath.setAttribute('opacity', '1');
                  letter.wetPath.removeAttribute('filter');
                }
                settle();
              },
            }),
            settle
          );
        });
        fadePromises.push(fadePromise);
      }

      await Promise.all(fadePromises);
      return !isCancelled();
    } finally {
      pool.releaseBrush(brush, { hideDelay: kind === 'hero' ? 75 : 55, token });
    }
  };

  let results;
  try {
    results = await Promise.all(groups.map(runWorker));
  } finally {
    svgRectTracker.destroy();
  }

  if (isCancelled() || results.some((r) => r === false)) {
    return false;
  }

  // Hand back crisp native Bebas Neue text so resize never causes drift and selection stays sharp.
  hostEl.classList.add('is-letters-native', 'is-painted');
  hostEl.classList.remove('is-painting');
  hostEl.setAttribute('data-paint-done', 'true');
  svg.remove();
  return true;
}

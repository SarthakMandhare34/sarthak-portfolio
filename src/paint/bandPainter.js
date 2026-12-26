/**
 * Zero-flash ragged-edge band painter, multi-pass zigzag sweep painter,
 * count-up animator, mockup line-art drawer, and portrait print sequence.
 */

import gsap from 'gsap';
import { BRUSH_COLORS } from './brushes.js';

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function bumpElementToken(el) {
  const next = (el._paintToken || 0) + 1;
  el._paintToken = next;
  return next;
}

function registerPaintTween(el, tween, onCancel) {
  if (!el._activePaintTweens) {
    el._activePaintTweens = new Set();
  }
  if (typeof onCancel === 'function') {
    tween._onPaintCancel = onCancel;
  }
  el._activePaintTweens.add(tween);
  return tween;
}

function unregisterPaintTween(el, tween) {
  if (el._activePaintTweens) {
    el._activePaintTweens.delete(tween);
  }
}

function killElementPaintTweens(el) {
  if (el._activePaintTweens) {
    const items = Array.from(el._activePaintTweens);
    el._activePaintTweens.clear();
    for (const tween of items) {
      tween.kill();
      if (typeof tween._onPaintCancel === 'function') {
        tween._onPaintCancel();
      }
    }
  }
}

/**
 * Caches document-space bounding box (docLeft, docTop, width, height) so
 * animation frames compute viewport coords via (docLeft - scrollX, docTop - scrollY)
 * without calling getBoundingClientRect() on every frame.
 */
export function createDocRectTracker(el) {
  const readDocBox = () => {
    const r = el.getBoundingClientRect();
    return {
      docLeft: r.left + window.scrollX,
      docTop: r.top + window.scrollY,
      width: r.width,
      height: r.height,
    };
  };

  let box = readDocBox();
  let dirty = false;
  let scrollTimer = null;

  const onResize = () => {
    dirty = true;
  };

  const onScroll = () => {
    if (scrollTimer !== null) return;
    scrollTimer = window.setTimeout(() => {
      scrollTimer = null;
      dirty = true;
    }, 120);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });

  return {
    getViewportRect() {
      if (dirty) {
        dirty = false;
        if (el.isConnected) {
          box = readDocBox();
        }
      }
      const left = box.docLeft - window.scrollX;
      const top = box.docTop - window.scrollY;
      return {
        left,
        top,
        right: left + box.width,
        bottom: top + box.height,
        width: box.width,
        height: box.height,
      };
    },
    destroy() {
      if (scrollTimer !== null) {
        window.clearTimeout(scrollTimer);
        scrollTimer = null;
      }
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    },
  };
}

function buildRaggedEdgePoints(yStartPct, yEndPct, progressPct, direction, seed, steps = 7) {
  const points = [];
  for (let i = 0; i <= steps; i += 1) {
    const f = i / steps;
    const y = yStartPct + (yEndPct - yStartPct) * f;
    // Slight wavy organic bristle edge, softened near 0% and 100% completion.
    const env = Math.sin(clamp(progressPct / 100, 0, 1) * Math.PI);
    const wave =
      Math.sin(f * Math.PI * 2.4 + seed * 1.9 + progressPct * 0.14) * 1.35 +
      Math.cos(f * Math.PI * 5.2 - seed * 0.7) * 0.7;
    const jitter = wave * (0.45 + 0.55 * env);
    const edge = clamp(direction === 1 ? progressPct + jitter : 100 - progressPct + jitter, 0, 100);
    points.push({ x: edge, y });
  }
  return points;
}

function formatPct(n) {
  return `${n.toFixed(2)}%`;
}

function buildSingleBandPolygon(progress, seed, direction = 1) {
  const p = clamp(progress * 100, 0, 100);
  const edgePts = buildRaggedEdgePoints(0, 100, p, direction, seed, 8);
  const coords = [];

  if (direction === 1) {
    coords.push('0% 0%');
    for (const pt of edgePts) coords.push(`${formatPct(pt.x)} ${formatPct(pt.y)}`);
    coords.push('0% 100%');
  } else {
    coords.push('100% 0%');
    coords.push('100% 100%');
    for (let i = edgePts.length - 1; i >= 0; i -= 1) {
      coords.push(`${formatPct(edgePts[i].x)} ${formatPct(edgePts[i].y)}`);
    }
  }

  return `polygon(${coords.join(', ')})`;
}

function buildMultiPassPolygon(passIdx, totalPasses, passProgress, direction, seed) {
  const bandTop = (passIdx / totalPasses) * 100;
  // Tiny overlap avoids hairline gaps between passes during sub-pixel rendering.
  const bandBot = Math.min(100, ((passIdx + 1) / totalPasses) * 100 + 0.45);
  const p = clamp(passProgress * 100, 0, 100);
  const edgePts = buildRaggedEdgePoints(bandTop, bandBot, p, direction, seed + passIdx * 2.13, 6);

  if (passIdx === 0) {
    const coords = [];
    if (direction === 1) {
      coords.push(`0% ${formatPct(bandTop)}`);
      for (const pt of edgePts) coords.push(`${formatPct(pt.x)} ${formatPct(pt.y)}`);
      coords.push(`0% ${formatPct(bandBot)}`);
    } else {
      coords.push(`100% ${formatPct(bandTop)}`);
      coords.push(`100% ${formatPct(bandBot)}`);
      for (let i = edgePts.length - 1; i >= 0; i -= 1) {
        coords.push(`${formatPct(edgePts[i].x)} ${formatPct(edgePts[i].y)}`);
      }
    }
    return `polygon(${coords.join(', ')})`;
  }

  if (direction === 1) {
    const coords = ['0% 0%', '100% 0%', `100% ${formatPct(bandTop)}`];
    for (const pt of edgePts) coords.push(`${formatPct(pt.x)} ${formatPct(pt.y)}`);
    coords.push(`0% ${formatPct(bandBot)}`);
    return `polygon(${coords.join(', ')})`;
  }

  // Right-to-left concave notch polygon: full width above bandTop, right side down to bandBot.
  const coords = ['0% 0%', '100% 0%', `100% ${formatPct(bandBot)}`];
  for (let i = edgePts.length - 1; i >= 0; i -= 1) {
    coords.push(`${formatPct(edgePts[i].x)} ${formatPct(edgePts[i].y)}`);
  }
  coords.push(`0% ${formatPct(bandTop)}`);
  return `polygon(${coords.join(', ')})`;
}

export function resetCounters(el) {
  if (!el) return;
  const counters = el.querySelectorAll('[data-count-to]');
  counters.forEach((node) => {
    node.textContent = '0';
  });
}

export function setCountersFinal(el) {
  if (!el) return;
  const counters = el.querySelectorAll('[data-count-to]');
  counters.forEach((node) => {
    const target = Number(node.getAttribute('data-count-to'));
    if (Number.isFinite(target)) {
      node.textContent = String(Math.round(target));
    }
  });
}

export function prepareMockupStrokes(el) {
  if (!el) return [];
  const candidates = Array.from(
    el.querySelectorAll('[data-mockup-svg] path, [data-mockup-svg] line, [data-mockup-svg] rect, [data-mockup-svg] circle, [data-mockup-svg] polyline, .mockup-svg path, .mockup-svg line, .mockup-svg rect, .mockup-svg circle, .mockup-svg polyline')
  );
  const prepared = [];

  for (const node of candidates) {
    if (typeof node.getTotalLength !== 'function') continue;
    const computed = window.getComputedStyle(node);
    const stroke = computed.stroke;
    if (!stroke || stroke === 'none' || computed.strokeOpacity === '0') continue;

    let length = 0;
    try {
      length = node.getTotalLength();
    } catch {
      continue;
    }
    if (!Number.isFinite(length) || length < 1) continue;

    if (!node.dataset.origDasharray) {
      node.dataset.origDasharray = node.getAttribute('stroke-dasharray') ?? '';
      node.dataset.origDashoffset = node.getAttribute('stroke-dashoffset') ?? '';
    }
    node.style.strokeDasharray = `${length}`;
    node.style.strokeDashoffset = `${length}`;
    prepared.push({ node, length });
  }

  return prepared;
}

export function resetMockupStrokes(el) {
  if (!el) return;
  const nodes = el.querySelectorAll('[data-mockup-svg] *, .mockup-svg *');
  nodes.forEach((node) => {
    if (node.dataset && node.dataset.origDasharray !== undefined) {
      node.style.strokeDasharray = node.dataset.origDasharray;
      node.style.strokeDashoffset = node.dataset.origDashoffset;
    }
  });
}

function revealMockupStrokes(el, pool, token, duration = 0.32, localToken = el._paintToken) {
  const prepared = prepareMockupStrokes(el);
  if (!prepared.length) return;

  prepared.forEach(({ node, length }, idx) => {
    const state = { offset: length };
    const tween = registerPaintTween(
      el,
      gsap.to(state, {
        offset: 0,
        duration: clamp(duration * 0.72, 0.18, 0.34),
        delay: Math.min(0.18, idx * 0.008),
        ease: 'power2.out',
        onUpdate: () => {
          if ((pool && token !== pool.getGeneration()) || el._paintToken !== localToken) {
            tween.kill();
            unregisterPaintTween(el, tween);
            return;
          }
          node.style.strokeDashoffset = `${state.offset.toFixed(2)}`;
        },
        onComplete: () => {
          unregisterPaintTween(el, tween);
          if ((pool && token !== pool.getGeneration()) || el._paintToken !== localToken) return;
          node.style.strokeDasharray = node.dataset.origDasharray || '';
          node.style.strokeDashoffset = node.dataset.origDashoffset || '';
        },
      })
    );
  });
}

export function prepareBandElement(el) {
  if (!el) return;
  bumpElementToken(el);
  killElementPaintTweens(el);
  gsap.killTweensOf(el);
  el.style.visibility = 'hidden';
  el.style.opacity = '0';
  el.style.clipPath = 'inset(0 100% 0 0)';
  el.style.willChange = 'clip-path, opacity';
  el.removeAttribute('data-paint-done');
  el.classList.remove('is-painted', 'is-painting');
  resetCounters(el);
  prepareMockupStrokes(el);
}

export function revealBandInstant(el) {
  if (!el) return;
  bumpElementToken(el);
  killElementPaintTweens(el);
  gsap.killTweensOf(el);
  el.style.visibility = 'visible';
  el.style.opacity = '1';
  el.style.clipPath = 'none';
  el.style.willChange = 'auto';
  el.setAttribute('data-paint-done', 'true');
  el.classList.remove('is-painting');
  el.classList.add('is-painted');
  setCountersFinal(el);
  resetMockupStrokes(el);
}

export function preparePortraitFrame(frameEl) {
  if (!frameEl) return;
  bumpElementToken(frameEl);
  killElementPaintTweens(frameEl);
  gsap.killTweensOf(frameEl);
  frameEl.style.visibility = 'hidden';
  frameEl.style.opacity = '0';
  frameEl.removeAttribute('data-paint-done');
  frameEl.classList.remove('is-painted', 'is-painting');
}

export function revealPortraitFrameInstant(frameEl) {
  if (!frameEl) return;
  bumpElementToken(frameEl);
  killElementPaintTweens(frameEl);
  gsap.killTweensOf(frameEl);
  frameEl.style.visibility = 'visible';
  frameEl.style.opacity = '1';
  frameEl.style.transform = '';
  frameEl.setAttribute('data-paint-done', 'true');
  frameEl.classList.add('is-painted');
}

function getSweepDuration(rect, passes, mode) {
  if (mode === 'bg') {
    return clamp(0.14 + rect.width / 8000, 0.14, 0.22);
  }
  if (passes === 1) {
    return clamp(0.18 + rect.width / 4200, 0.18, 0.32);
  }
  return clamp(0.10 + rect.width / 5500, 0.10, 0.18);
}

/**
 * Paints an element in either a single clean horizontal band or zigzag multi-pass sweep.
 */
export async function paintBandElement(el, pool, opts = {}) {
  if (!el || !pool) return false;
  if (el.hasAttribute('data-paint-done')) return true;

  const token = opts.token ?? pool.getGeneration();
  const localToken = bumpElementToken(el);
  const isCancelled = () => token !== pool.getGeneration() || el._paintToken !== localToken;
  const preferredColor = opts.color || el.getAttribute('data-paint-color-hex') || BRUSH_COLORS.burgundy;
  const seed = opts.seed ?? (el.offsetTop * 0.037 + el.offsetLeft * 0.019 + 1.3);
  const mode = opts.mode || 'band'; // 'band' | 'multi' | 'bg' | 'portrait'

  // Ensure strictly zero flash before brush arrives.
  el.style.visibility = 'hidden';
  el.style.opacity = '0';
  el.style.clipPath = 'inset(0 100% 0 0)';
  resetCounters(el);

  const brush = await pool.requestBrush(preferredColor, token);
  if (!brush || isCancelled()) {
    if (brush) pool.releaseBrush(brush, { hideDelay: 40, token });
    return false;
  }

  const counters = Array.from(el.querySelectorAll('[data-count-to]')).map((node) => ({
    node,
    target: Number(node.getAttribute('data-count-to')) || 0,
  }));
  const rectTracker = createDocRectTracker(el);

  try {
    const startRect = rectTracker.getViewportRect();
    const passes =
      opts.passes ??
      (mode === 'band'
        ? 1
        : mode === 'bg'
          ? 3
          : mode === 'portrait'
            ? 4
            : Math.max(2, Math.min(3, Math.round(startRect.height / 140))));

    const firstStartFn = () => {
      const r = rectTracker.getViewportRect();
      const passH = r.height / passes;
      return {
        x: r.left - 4,
        y: r.top + passH * 0.54,
      };
    };

    const arrived = await pool.flyBrushTo(brush, firstStartFn, opts.approachDuration ?? 0.13, {
      token,
      isCancelled,
      landPressed: true,
      arcLift: mode === 'bg' ? 40 : 28,
    });
    if (!arrived || isCancelled()) return false;

    // Flip visible ONLY after the full-zero polygon is applied and the brush has arrived.
    el.style.clipPath =
      passes === 1
        ? buildSingleBandPolygon(0, seed, 1)
        : buildMultiPassPolygon(0, passes, 0, 1, seed);
    el.style.opacity = '1';
    el.style.visibility = 'visible';
    el.classList.add('is-painting');

    if (opts.onStart) opts.onStart();

    for (let passIdx = 0; passIdx < passes; passIdx += 1) {
      if (isCancelled()) return false;

      const direction = opts.zigzag === false ? 1 : passIdx % 2 === 0 ? 1 : -1;
      const liveRect = rectTracker.getViewportRect();
      const passDuration = opts.passDuration ?? getSweepDuration(liveRect, passes, mode);

      // Step cleanly down to next pass start on non-zigzag or slight turn on zigzag.
      if (passIdx > 0) {
        await pool.flyBrushTo(
          brush,
          () => {
            const r = rectTracker.getViewportRect();
            const bandH = r.height / passes;
            return {
              x: direction === 1 ? r.left : r.right,
              y: r.top + (passIdx + 0.54) * bandH,
            };
          },
          opts.zigzag === false ? 0.08 : 0.05,
          {
            token,
            isCancelled,
            arcLift: opts.zigzag === false ? 12 : 4,
            landPressed: true,
            ease: 'power1.inOut',
          }
        );
        if (isCancelled()) return false;
      }

      const state = { t: 0 };
      const completed = await new Promise((resolve) => {
        let settled = false;
        let tween = null;
        const settle = (ok) => {
          if (settled) return;
          settled = true;
          if (tween) unregisterPaintTween(el, tween);
          resolve(ok);
        };

        tween = registerPaintTween(
          el,
          gsap.to(state, {
            t: 1,
            duration: passDuration,
            ease: passes === 1 ? 'power2.out' : 'sine.inOut',
            onUpdate: () => {
              if (isCancelled()) {
                tween.kill();
                settle(false);
                return;
              }
              const t = state.t;
              const r = rectTracker.getViewportRect();
              const bandH = r.height / passes;
              const tipX = direction === 1 ? r.left + r.width * t : r.right - r.width * t;
              const wobbleY = Math.sin(t * Math.PI * 3.5 + passIdx + seed) * Math.min(7, bandH * 0.14);
              const tipY = r.top + (passIdx + 0.54) * bandH + wobbleY;

              el.style.clipPath =
                passes === 1
                  ? buildSingleBandPolygon(t, seed, direction)
                  : buildMultiPassPolygon(passIdx, passes, t, direction, seed);

              pool.moveBrushInstant(brush, tipX, tipY, {
                opacity: 1,
                scale: 1,
                pressed: true,
                velocitySmooth: 0.34,
                angleSmooth: 0.26,
              });

              if (counters.length > 0) {
                const overall = (passIdx + t) / passes;
                const eased = 1 - Math.pow(1 - overall, 2.2);
                for (const c of counters) {
                  c.node.textContent = String(Math.round(c.target * eased));
                }
              }
            },
            onInterrupt: () => {
              settle(false);
            },
            onComplete: () => {
              settle(!isCancelled());
            },
          }),
          () => settle(false)
        );
      });

      if (!completed || isCancelled()) return false;
    }

    if (isCancelled()) return false;

    el.style.clipPath = 'none';
    el.style.willChange = 'auto';
    el.classList.remove('is-painting');
    el.classList.add('is-painted');
    el.setAttribute('data-paint-done', 'true');
    setCountersFinal(el);

    if (opts.animateMockups !== false) {
      revealMockupStrokes(el, pool, token, 0.32, localToken);
    }

    return true;
  } finally {
    rectTracker.destroy();
    pool.releaseBrush(brush, { hideDelay: opts.hideDelay ?? 70, token });
  }
}

function getComputedRotationDeg(el) {
  const raw = window.getComputedStyle(el).transform;
  if (!raw || raw === 'none') return 0;
  try {
    const m = new DOMMatrixReadOnly(raw);
    return (Math.atan2(m.b, m.a) * 180) / Math.PI;
  } catch {
    return 0;
  }
}

/**
 * Drops in the tilted taped white photo frame smoothly (no bounce).
 */
export async function dropPortraitFrame(frameEl, token, isCurrentToken) {
  if (!frameEl) return false;
  if (isCurrentToken && !isCurrentToken(token)) return false;

  const localToken = bumpElementToken(frameEl);
  killElementPaintTweens(frameEl);
  gsap.killTweensOf(frameEl);
  frameEl.style.transform = '';
  const targetRot = frameEl.dataset.targetRotate
    ? Number(frameEl.dataset.targetRotate)
    : getComputedRotationDeg(frameEl);

  frameEl.style.visibility = 'visible';

  return new Promise((resolve) => {
    let settled = false;
    let tween = null;
    const settle = (ok) => {
      if (settled) return;
      settled = true;
      if (tween) unregisterPaintTween(frameEl, tween);
      resolve(ok);
    };

    tween = registerPaintTween(
      frameEl,
      gsap.fromTo(
        frameEl,
        {
          opacity: 0,
          y: -34,
          scale: 1.04,
          rotation: targetRot - 4,
        },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          rotation: targetRot,
          duration: 0.38,
          ease: 'power3.out',
          clearProps: 'y,scale,rotation,transform',
          onInterrupt: () => {
            settle(false);
          },
          onComplete: () => {
            if ((isCurrentToken && !isCurrentToken(token)) || frameEl._paintToken !== localToken) {
              settle(false);
              return;
            }
            frameEl.setAttribute('data-paint-done', 'true');
            frameEl.classList.add('is-painted');
            settle(true);
          },
        }
      ),
      () => settle(false)
    );

    if ((isCurrentToken && !isCurrentToken(token)) || frameEl._paintToken !== localToken) {
      tween.kill();
      settle(false);
    }
  });
}

export async function waitBeat(ms, token, pool) {
  if (ms <= 0) return true;
  return new Promise((resolve) => {
    window.setTimeout(() => {
      resolve(!pool || token === pool.getGeneration());
    }, ms);
  });
}

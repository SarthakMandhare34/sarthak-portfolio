/**
 * 5-brush SVG paint-brush pool & choreography manager.
 *
 * Coordinate contract:
 * Each brush actor is a 0x0 fixed wrapper anchored at viewport (0, 0) with
 * `transform-origin: 0 0`. Inside it, the brush SVG places its exact bristle
 * tip at SVG coordinate (0, 0), offset via CSS so applying
 * `translate3d(x, y, 0) rotate(deg)` lands the bristle tip precisely at (x, y)
 * and pivots the wooden handle around the tip.
 */

import gsap from 'gsap';

export const BRUSH_COLORS = Object.freeze({
  burgundy: '#790B13',
  rose: '#C47A80',
  tan: '#C89F74',
  ink: '#2B1416',
  deepBurgundy: '#5A080E',
});

const BRUSH_SPECS = [
  {
    id: 'burgundy',
    color: BRUSH_COLORS.burgundy,
    highlight: '#B4323C',
    shadow: '#4E060B',
    startX: -120,
    startY: 160,
  },
  {
    id: 'rose',
    color: BRUSH_COLORS.rose,
    highlight: '#DFABB0',
    shadow: '#945258',
    startX: 1580,
    startY: 220,
  },
  {
    id: 'tan',
    color: BRUSH_COLORS.tan,
    highlight: '#E3C3A0',
    shadow: '#946E49',
    startX: -120,
    startY: 540,
  },
  {
    id: 'ink',
    color: BRUSH_COLORS.ink,
    highlight: '#593438',
    shadow: '#150809',
    startX: 1580,
    startY: 560,
  },
  {
    id: 'deep-burgundy',
    color: BRUSH_COLORS.deepBurgundy,
    highlight: '#96222B',
    shadow: '#360407',
    startX: 740,
    startY: -160,
  },
];

const IDLE_ANGLE = 24;
const MIN_ANGLE = -28;
const MAX_ANGLE = 42;
const DOCK_ANGLE = 78;

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function buildBrushSvg(spec) {
  const uid = `br-${spec.id}`;
  return `
    <svg
      class="brush-svg"
      width="56"
      height="192"
      viewBox="-28 -184 56 192"
      fill="none"
      aria-hidden="true"
      focusable="false"
      style="position:absolute;left:-28px;top:-184px;overflow:visible;display:block;pointer-events:none;"
    >
      <defs>
        <linearGradient id="${uid}-wood" x1="-8" y1="0" x2="8" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#58341E" />
          <stop offset="28%" stop-color="#A87447" />
          <stop offset="52%" stop-color="#D7A779" />
          <stop offset="78%" stop-color="#7B4C2C" />
          <stop offset="100%" stop-color="#452715" />
        </linearGradient>
        <linearGradient id="${uid}-ferrule" x1="-10" y1="0" x2="10" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#606369" />
          <stop offset="24%" stop-color="#D9DCE0" />
          <stop offset="46%" stop-color="#F7F8FA" />
          <stop offset="68%" stop-color="#9A9EA4" />
          <stop offset="86%" stop-color="#D1D4D8" />
          <stop offset="100%" stop-color="#4B4D52" />
        </linearGradient>
        <linearGradient id="${uid}-bristle" x1="-9" y1="-34" x2="9" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="${spec.shadow}" />
          <stop offset="38%" stop-color="${spec.color}" />
          <stop offset="82%" stop-color="${spec.color}" />
          <stop offset="100%" stop-color="${spec.highlight}" />
        </linearGradient>
        <linearGradient id="${uid}-bristle-sheen" x1="-8" y1="-18" x2="6" y2="-18" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="rgba(255,255,255,0)" />
          <stop offset="35%" stop-color="rgba(255,255,255,0.28)" />
          <stop offset="60%" stop-color="rgba(255,255,255,0.04)" />
          <stop offset="100%" stop-color="rgba(0,0,0,0.18)" />
        </linearGradient>
        <clipPath id="${uid}-bristle-clip">
          <path d="M-8.5 -34 L8.5 -34 C9.6 -22 8.2 -10.5 3.6 -2.4 C1.8 0.5 -1.8 0.5 -3.6 -2.4 C-8.2 -10.5 -9.6 -22 -8.5 -34 Z" />
        </clipPath>
        <clipPath id="${uid}-handle-clip">
          <path d="M-7.2 -66 C-8.2 -86 -7.4 -116 -5.0 -146 C-4.0 -159 -3.2 -168 -2.8 -172 C-2.2 -176.2 2.2 -176.2 2.8 -172 C3.2 -168 4.0 -159 5.0 -146 C7.4 -116 8.2 -86 7.2 -66 Z" />
        </clipPath>
      </defs>

      <!-- Tapered turned wooden handle -->
      <path
        d="M-7.2 -66 C-8.2 -86 -7.4 -116 -5.0 -146 C-4.0 -159 -3.2 -168 -2.8 -172 C-2.2 -176.2 2.2 -176.2 2.8 -172 C3.2 -168 4.0 -159 5.0 -146 C7.4 -116 8.2 -86 7.2 -66 Z"
        fill="url(#${uid}-wood)"
      />

      <!-- Subtle wood grain & painted dipped end cap -->
      <g clip-path="url(#${uid}-handle-clip)">
        <line x1="-2.4" y1="-68" x2="-1.2" y2="-155" stroke="rgba(255,240,220,0.16)" stroke-width="0.9" />
        <line x1="2.8" y1="-68" x2="1.6" y2="-155" stroke="rgba(45,22,10,0.22)" stroke-width="0.8" />
        <path d="M-6 -153 Q0 -150.5 6 -153 L6 -180 L-6 -180 Z" fill="${spec.color}" />
        <path d="M-6 -153 Q0 -150.5 6 -153" stroke="rgba(255,248,240,0.4)" stroke-width="1" fill="none" />
        <ellipse cx="-1.3" cy="-167" rx="1.1" ry="4.6" fill="rgba(255,255,255,0.2)" />
        <path d="M-8 -69.5 L8 -69.5" stroke="rgba(35,16,8,0.34)" stroke-width="1.4" />
      </g>

      <!-- Crimped metal ferrule -->
      <path
        d="M-8.8 -34 L-7.4 -66 Q0 -67.8 7.4 -66 L8.8 -34 Q0 -32.2 -8.8 -34 Z"
        fill="url(#${uid}-ferrule)"
      />
      <path d="M-8.2 -41.5 Q0 -40.2 8.2 -41.5" stroke="rgba(52,55,60,0.45)" stroke-width="1.1" fill="none" />
      <path d="M-8.2 -40.4 Q0 -39.1 8.2 -40.4" stroke="rgba(255,255,255,0.6)" stroke-width="0.7" fill="none" />
      <path d="M-7.9 -50.5 Q0 -49.2 7.9 -50.5" stroke="rgba(52,55,60,0.45)" stroke-width="1.1" fill="none" />
      <path d="M-7.9 -49.4 Q0 -48.1 7.9 -49.4" stroke="rgba(255,255,255,0.6)" stroke-width="0.7" fill="none" />
      <path d="M-7.6 -59.5 Q0 -58.4 7.6 -59.5" stroke="rgba(52,55,60,0.45)" stroke-width="1.1" fill="none" />
      <path d="M-7.6 -58.4 Q0 -57.3 7.6 -58.4" stroke="rgba(255,255,255,0.55)" stroke-width="0.7" fill="none" />

      <!-- Shaped bristle tuft with exact tip at (0, 0) -->
      <path
        d="M-8.5 -34 L8.5 -34 C9.6 -22 8.2 -10.5 3.6 -2.4 C1.8 0.5 -1.8 0.5 -3.6 -2.4 C-8.2 -10.5 -9.6 -22 -8.5 -34 Z"
        fill="url(#${uid}-bristle)"
      />
      <g clip-path="url(#${uid}-bristle-clip)">
        <rect x="-10" y="-36" width="20" height="38" fill="url(#${uid}-bristle-sheen)" />
        <path d="M-5.2 -34 C-5.8 -20 -4.8 -9 -2.1 -1.8" stroke="rgba(0,0,0,0.22)" stroke-width="0.75" />
        <path d="M-2.2 -34 C-2.4 -21 -1.9 -10 -0.8 -0.8" stroke="rgba(255,255,255,0.18)" stroke-width="0.7" />
        <path d="M0.9 -34 C1.1 -20 0.8 -9.5 0.3 -0.7" stroke="rgba(0,0,0,0.18)" stroke-width="0.7" />
        <path d="M4.2 -34 C4.8 -21 4.1 -10 1.8 -1.8" stroke="rgba(0,0,0,0.2)" stroke-width="0.75" />
        <path d="M-8.5 -33.6 Q0 -31.8 8.5 -33.6" stroke="rgba(0,0,0,0.34)" stroke-width="1.3" />
        <!-- Wet paint highlight right behind exact tip (0,0) -->
        <ellipse cx="-1.1" cy="-5.2" rx="1.25" ry="4.2" transform="rotate(-12 -1.1 -5.2)" fill="rgba(255,248,244,0.42)" />
        <circle cx="0" cy="-0.8" r="1.4" fill="${spec.highlight}" opacity="0.92" />
      </g>
    </svg>
  `;
}

function createBrushActor(spec, stageEl) {
  const el = document.createElement('div');
  el.className = `brush-actor brush-actor--${spec.id}`;
  el.setAttribute('data-brush-id', spec.id);
  el.setAttribute('data-brush-color', spec.color);
  el.setAttribute('aria-hidden', 'true');
  el.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;overflow:visible;pointer-events:none;transform-origin:0 0;opacity:0;will-change:transform,opacity;';
  el.innerHTML = buildBrushSvg(spec);
  stageEl.appendChild(el);

  return {
    id: spec.id,
    color: spec.color,
    el,
    x: spec.startX,
    y: spec.startY,
    vx: 0,
    vy: 0,
    angle: IDLE_ANGLE,
    scale: 1,
    opacity: 0,
    busy: false,
    pressed: false,
    lastTime: performance.now(),
    hideTimer: null,
    activeTween: null,
    activeCancel: null,
  };
}

function applyBrushTransform(brush) {
  const pressScale = brush.pressed ? 0.98 : 1;
  const s = brush.scale * pressScale;
  brush.el.style.transform = `translate3d(${brush.x.toFixed(2)}px, ${brush.y.toFixed(2)}px, 0) rotate(${brush.angle.toFixed(2)}deg) scale(${s.toFixed(3)})`;
  brush.el.style.opacity = brush.opacity.toFixed(3);
  brush.el.classList.toggle('is-pressed', brush.pressed);
}

/**
 * Updates a brush's viewport tip position and derives smoothed velocity-driven tilt.
 */
export function moveBrushInstant(brush, x, y, opts = {}) {
  const now = performance.now();
  const dt = opts.dt != null ? opts.dt : Math.max(8, Math.min(64, now - brush.lastTime)) / 1000;
  brush.lastTime = now;

  if (opts.resetVelocity) {
    brush.vx = 0;
    brush.vy = 0;
  } else {
    const ivx = (x - brush.x) / Math.max(0.004, dt);
    const ivy = (y - brush.y) / Math.max(0.004, dt);
    const vSmooth = opts.velocitySmooth ?? 0.24;
    brush.vx += (clamp(ivx, -2600, 2600) - brush.vx) * vSmooth;
    brush.vy += (clamp(ivy, -2600, 2600) - brush.vy) * vSmooth;
  }

  brush.x = x;
  brush.y = y;

  if (typeof opts.angle === 'number') {
    brush.angle = opts.angle;
  } else {
    const speedLean = brush.vx * 0.017 - brush.vy * 0.006;
    const targetAngle = clamp(IDLE_ANGLE + speedLean, MIN_ANGLE, MAX_ANGLE);
    const aSmooth = opts.angleSmooth ?? 0.2;
    brush.angle += (targetAngle - brush.angle) * aSmooth;
  }

  if (typeof opts.opacity === 'number') {
    brush.opacity = opts.opacity;
  }
  if (typeof opts.scale === 'number') {
    brush.scale = opts.scale;
  }
  if (typeof opts.pressed === 'boolean') {
    brush.pressed = opts.pressed;
  }

  applyBrushTransform(brush);
}

export function createBrushPool(stageEl, { onActiveChange } = {}) {
  const brushes = BRUSH_SPECS.map((spec) => createBrushActor(spec, stageEl));
  const waiters = [];

  let converged = false;
  let dockEl = null;
  let dockResizeObserver = null;
  let dockCleanupListeners = null;
  let dockedBrush = null;
  let generation = 0;
  let isDestroyed = false;

  const notify = () => {
    if (typeof onActiveChange === 'function') {
      onActiveChange(activeCount());
    }
  };

  function activeCount() {
    let count = 0;
    for (const brush of brushes) {
      if (brush.busy) count += 1;
    }
    return count;
  }

  function killBrushTween(brush) {
    if (brush.hideTimer) {
      window.clearTimeout(brush.hideTimer);
      brush.hideTimer = null;
    }
    if (brush.activeTween) {
      const tween = brush.activeTween;
      const cancel = brush.activeCancel;
      brush.activeTween = null;
      brush.activeCancel = null;
      tween.kill();
      if (typeof cancel === 'function') cancel();
    } else if (typeof brush.activeCancel === 'function') {
      const cancel = brush.activeCancel;
      brush.activeCancel = null;
      cancel();
    }
  }

  function findIdleBrush(preferredColor) {
    if (preferredColor) {
      const exact = brushes.find((b) => !b.busy && b.color.toLowerCase() === preferredColor.toLowerCase());
      if (exact) return exact;
    }
    return brushes.find((b) => !b.busy) || null;
  }

  function claimBrush(brush) {
    killBrushTween(brush);
    brush.busy = true;
    brush.pressed = false;
    brush.el.classList.remove('is-docked');
    brush.lastTime = performance.now();
    notify();
    return brush;
  }

  function acquireBrush(preferredColor) {
    if (converged || isDestroyed) return null;
    const brush = findIdleBrush(preferredColor);
    if (!brush) return null;
    return claimBrush(brush);
  }

  function requestBrush(preferredColor, token = generation) {
    if (converged || isDestroyed || token !== generation) {
      return Promise.resolve(null);
    }
    const immediate = acquireBrush(preferredColor);
    if (immediate) return Promise.resolve(immediate);

    return new Promise((resolve) => {
      waiters.push({ preferredColor, token, resolve });
    });
  }

  function dispatchWaiters() {
    for (let i = waiters.length - 1; i >= 0; i -= 1) {
      const waiter = waiters[i];
      if (waiter.token !== generation || converged || isDestroyed) {
        waiters.splice(i, 1);
        waiter.resolve(null);
      }
    }

    let progressed = true;
    while (progressed && waiters.length > 0 && !converged) {
      progressed = false;
      for (let i = 0; i < waiters.length; i += 1) {
        const waiter = waiters[i];
        const brush = findIdleBrush(waiter.preferredColor);
        if (brush) {
          waiters.splice(i, 1);
          claimBrush(brush);
          waiter.resolve(brush);
          progressed = true;
          break;
        }
      }
    }
  }

  function releaseBrush(brush, { hideDelay = 70, token } = {}) {
    if (!brush) return;
    if (token != null && token !== generation) return;
    brush.busy = false;
    brush.pressed = false;
    brush.vx = 0;
    brush.vy = 0;

    if (waiters.length > 0 && !converged && !isDestroyed) {
      dispatchWaiters();
      notify();
      return;
    }

    notify();

    if (!converged && hideDelay >= 0) {
      killBrushTween(brush);
      brush.hideTimer = window.setTimeout(() => {
        brush.hideTimer = null;
        if (brush.busy || converged || isDestroyed) return;
        const proxy = { opacity: brush.opacity, scale: brush.scale, y: brush.y, angle: brush.angle };
        brush.activeTween = gsap.to(proxy, {
          opacity: 0,
          scale: 0.94,
          y: brush.y - 22,
          angle: IDLE_ANGLE + 4,
          duration: 0.14,
          ease: 'power2.out',
          onUpdate: () => {
            brush.opacity = proxy.opacity;
            brush.scale = proxy.scale;
            brush.y = proxy.y;
            brush.angle = proxy.angle;
            applyBrushTransform(brush);
          },
          onComplete: () => {
            brush.activeTween = null;
          },
        });
      }, hideDelay);
    }
  }

  /**
   * Flies a brush along a graceful curved arc to viewport (targetX, targetY)
   * or to a live target resolver function `() => ({ x, y })`.
   */
  function flyBrushTo(brush, target, duration = 0.16, opts = {}) {
    const token = opts.token ?? generation;
    const isCancelled = () =>
      token !== generation || isDestroyed || (typeof opts.isCancelled === 'function' && opts.isCancelled());

    if (!brush || isCancelled()) {
      return Promise.resolve(false);
    }

    killBrushTween(brush);

    const resolveTarget = typeof target === 'function' ? target : () => target;
    const initialTarget = resolveTarget();
    if (!initialTarget) return Promise.resolve(false);
    const startX = brush.opacity < 0.05 ? initialTarget.x + (opts.enterOffsetX ?? 44) : brush.x;
    const startY = brush.opacity < 0.05 ? initialTarget.y - (opts.enterOffsetY ?? 36) : brush.y;
    const startOpacity = brush.opacity;
    const startScale = brush.opacity < 0.05 ? 1.06 : brush.scale;
    const arcLift = opts.arcLift ?? Math.min(54, Math.hypot(initialTarget.x - startX, initialTarget.y - startY) * 0.18);

    brush.pressed = false;
    brush.x = startX;
    brush.y = startY;
    brush.lastTime = performance.now();

    const state = { t: 0 };
    return new Promise((resolve) => {
      let settled = false;
      const settle = (ok) => {
        if (settled) return;
        settled = true;
        if (brush.activeCancel === cancel) {
          brush.activeCancel = null;
        }
        resolve(ok);
      };
      const cancel = () => {
        brush.activeTween = null;
        settle(false);
      };

      brush.activeCancel = cancel;
      brush.activeTween = gsap.to(state, {
        t: 1,
        duration: Math.max(0.05, duration),
        ease: opts.ease || 'power2.inOut',
        onUpdate: () => {
          if (isCancelled()) {
            killBrushTween(brush);
            settle(false);
            return;
          }
          const t = state.t;
          const end = resolveTarget();
          if (!end) {
            killBrushTween(brush);
            settle(false);
            return;
          }
          const midX = (startX + end.x) * 0.5 + (opts.arcSide ?? 0);
          const midY = (startY + end.y) * 0.5 - arcLift;
          const inv = 1 - t;
          const x = inv * inv * startX + 2 * inv * t * midX + t * t * end.x;
          const y = inv * inv * startY + 2 * inv * t * midY + t * t * end.y;
          const scale = startScale + (1.0 - startScale) * t + Math.sin(t * Math.PI) * 0.05;
          const opacity = Math.min(1, startOpacity + (1 - startOpacity) * Math.min(1, t * 2.6));

          moveBrushInstant(brush, x, y, {
            opacity,
            scale,
            pressed: opts.landPressed && t > 0.9,
            velocitySmooth: 0.3,
            angleSmooth: 0.24,
          });
        },
        onInterrupt: () => {
          brush.activeTween = null;
          settle(false);
        },
        onComplete: () => {
          brush.activeTween = null;
          if (isCancelled()) {
            settle(false);
            return;
          }
          const end = resolveTarget();
          if (!end) {
            settle(false);
            return;
          }
          moveBrushInstant(brush, end.x, end.y, {
            opacity: 1,
            scale: 1,
            pressed: Boolean(opts.landPressed),
          });
          settle(true);
        },
      });
    });
  }

  function getDockAnchor(el) {
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) return null;
    // Tip sits toward left-center so the handle resting at +78° stays cleanly inside the dock slot above "Back to top".
    const fitScale = rect.width < 220 ? 0.68 : 0.82;
    const handleSpanX = 172 * fitScale * Math.sin((DOCK_ANGLE * Math.PI) / 180);
    const x = rect.left + Math.max(12, (rect.width - handleSpanX) * 0.5);
    const y = rect.top + rect.height * 0.72;
    return { x, y, rect, fitScale };
  }

  function stopDockTracking() {
    if (dockResizeObserver) {
      dockResizeObserver.disconnect();
      dockResizeObserver = null;
    }
    if (dockCleanupListeners) {
      dockCleanupListeners();
      dockCleanupListeners = null;
    }
    dockEl = null;
    dockedBrush = null;
  }

  function syncDockedBrush() {
    if (!converged || !dockEl || !dockedBrush) return;
    const anchor = getDockAnchor(dockEl);
    if (!anchor) return;

    // Fit handle neatly inside narrow dock containers (e.g. mobile footer).
    dockedBrush.x = anchor.x;
    dockedBrush.y = anchor.y;
    dockedBrush.angle = DOCK_ANGLE;
    dockedBrush.scale = anchor.fitScale;
    dockedBrush.opacity = 1;
    dockedBrush.pressed = false;
    applyBrushTransform(dockedBrush);
  }

  function startDockTracking(el, primaryBrush) {
    stopDockTracking();
    dockEl = el;
    dockedBrush = primaryBrush;
    primaryBrush.el.classList.add('is-docked');

    syncDockedBrush();

    const scheduleSync = () => syncDockedBrush();
    window.addEventListener('scroll', scheduleSync, { passive: true });
    window.addEventListener('resize', scheduleSync, { passive: true });
    dockCleanupListeners = () => {
      window.removeEventListener('scroll', scheduleSync);
      window.removeEventListener('resize', scheduleSync);
    };

    if (typeof window.ResizeObserver === 'function') {
      dockResizeObserver = new window.ResizeObserver(() => syncDockedBrush());
      const layoutRoot = document.querySelector('main.page-main') || document.body;
      if (layoutRoot) dockResizeObserver.observe(layoutRoot);
      dockResizeObserver.observe(el);
    }
  }

  async function convergeToDock(targetDockEl, opts = {}) {
    if (isDestroyed || !targetDockEl) return false;
    const token = generation;
    converged = true;

    // Reject any pending waiters cleanly.
    dispatchWaiters();

    const primary = brushes.find((b) => b.id === 'burgundy') || brushes[0];
    const others = brushes.filter((b) => b !== primary);

    // Ensure every brush starts from a graceful visible position if currently hidden.
    const anchorNow = getDockAnchor(targetDockEl) || {
      x: window.innerWidth * 0.5,
      y: window.innerHeight - 130,
      rect: { width: 220, height: 68 },
      fitScale: 0.82,
    };

    brushes.forEach((brush, idx) => {
      killBrushTween(brush);
      brush.busy = false;
      if (brush.opacity < 0.08) {
        const spreadAngle = -Math.PI * 0.85 + idx * 0.42;
        const dist = 240 + idx * 24;
        brush.x = clamp(anchorNow.x + Math.cos(spreadAngle) * dist, 40, window.innerWidth - 40);
        brush.y = clamp(anchorNow.y + Math.sin(spreadAngle) * dist - 90, 80, window.innerHeight - 120);
        brush.angle = IDLE_ANGLE;
        brush.scale = 0.96;
        brush.opacity = 0;
        applyBrushTransform(brush);
      }
    });

    const dockScale = anchorNow.fitScale;

    const flights = brushes.map((brush, idx) => {
      const startX = brush.x;
      const startY = brush.y;
      const startAngle = brush.angle;
      const startScale = brush.scale;
      const startOpacity = brush.opacity;
      const isPrimary = brush === primary;
      const delay = isPrimary ? 0.02 : idx * 0.03;
      const duration = opts.duration ?? (isPrimary ? 0.58 : 0.52);
      const sideOffset = (idx - 2) * 76;
      const lift = 95 + (idx % 3) * 30;
      const state = { t: 0 };

      return new Promise((resolve) => {
        let settled = false;
        const settle = () => {
          if (settled) return;
          settled = true;
          if (brush.activeCancel === settle) {
            brush.activeCancel = null;
          }
          resolve();
        };

        brush.activeCancel = settle;
        brush.activeTween = gsap.to(state, {
          t: 1,
          duration,
          delay,
          ease: 'power3.inOut',
          onUpdate: () => {
            if (token !== generation || isDestroyed) {
              killBrushTween(brush);
              settle();
              return;
            }
            const t = state.t;
            const liveAnchor = getDockAnchor(targetDockEl) || anchorNow;
            const endX = liveAnchor.x;
            const endY = liveAnchor.y;
            const midX = (startX + endX) * 0.5 + sideOffset;
            const midY = Math.min(startY, endY) - lift;
            const inv = 1 - t;
            brush.x = inv * inv * startX + 2 * inv * t * midX + t * t * endX;
            brush.y = inv * inv * startY + 2 * inv * t * midY + t * t * endY;
            brush.angle = startAngle + (DOCK_ANGLE - startAngle) * t;
            brush.scale = startScale + (dockScale - startScale) * t;

            if (isPrimary) {
              brush.opacity = Math.min(1, startOpacity + (1 - startOpacity) * Math.min(1, t * 3.2));
            } else if (t < 0.25) {
              brush.opacity = Math.min(1, startOpacity + (1 - startOpacity) * (t / 0.25));
            } else if (t > 0.62) {
              brush.opacity = Math.max(0, 1 - (t - 0.62) / 0.36);
            } else {
              brush.opacity = 1;
            }

            applyBrushTransform(brush);
          },
          onInterrupt: () => {
            brush.activeTween = null;
            settle();
          },
          onComplete: () => {
            brush.activeTween = null;
            if (!isPrimary) {
              brush.opacity = 0;
              applyBrushTransform(brush);
            }
            settle();
          },
        });
      });
    });

    await Promise.all(flights);
    if (token !== generation || isDestroyed) return false;

    others.forEach((brush) => {
      brush.opacity = 0;
      applyBrushTransform(brush);
    });

    startDockTracking(targetDockEl, primary);
    notify();
    return true;
  }

  function hideAll() {
    generation += 1;
    converged = false;
    stopDockTracking();
    dispatchWaiters();

    for (let i = 0; i < brushes.length; i += 1) {
      const brush = brushes[i];
      const spec = BRUSH_SPECS[i];
      killBrushTween(brush);
      brush.busy = false;
      brush.pressed = false;
      brush.x = spec.startX;
      brush.y = spec.startY;
      brush.vx = 0;
      brush.vy = 0;
      brush.angle = IDLE_ANGLE;
      brush.scale = 1;
      brush.opacity = 0;
      brush.el.classList.remove('is-docked');
      applyBrushTransform(brush);
    }
    notify();
  }

  function destroy() {
    isDestroyed = true;
    hideAll();
    brushes.forEach((b) => b.el.remove());
  }

  return {
    brushes,
    colors: BRUSH_COLORS,
    getGeneration: () => generation,
    isConverged: () => converged,
    activeCount,
    acquireBrush,
    requestBrush,
    releaseBrush,
    flyBrushTo,
    moveBrushInstant,
    convergeToDock,
    syncDockedBrush,
    hideAll,
    destroy,
  };
}

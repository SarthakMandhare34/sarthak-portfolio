/**
 * Fixed bottom paint status bar updater.
 * Displays active brush count / resting state and painted / total layers.
 */

export function createStatusBar() {
  const bar = document.querySelector('[data-paint-status]');
  const brushesEl = document.querySelector('[data-status-brushes]');
  const layersEl = document.querySelector('[data-status-layers]');

  function update({
    activeBrushes = 0,
    painted = 0,
    total = 0,
    converged = false,
    reducedMotion = false,
  } = {}) {
    if (!bar) return;

    if (reducedMotion) {
      bar.hidden = true;
      bar.setAttribute('aria-hidden', 'true');
      bar.classList.remove('is-painting', 'is-complete');
      return;
    }

    bar.hidden = false;
    bar.removeAttribute('aria-hidden');

    if (brushesEl) {
      if (converged) {
        brushesEl.textContent = '1 brush resting';
      } else if (activeBrushes === 1) {
        brushesEl.textContent = '1 brush painting';
      } else {
        brushesEl.textContent = `${activeBrushes} brushes painting`;
      }
    }

    if (layersEl) {
      layersEl.textContent = `${painted} / ${total} layers`;
    }

    const isPainting = !converged && activeBrushes > 0;
    const isComplete = converged || (total > 0 && painted >= total);
    bar.classList.toggle('is-painting', isPainting);
    bar.classList.toggle('is-complete', isComplete);
  }

  return {
    el: bar,
    update,
  };
}

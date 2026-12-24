/**
 * Accessible category filtering for Selected Work plates.
 */

function formatCount(visible, total, filter) {
  const noun = visible === 1 ? 'project' : 'projects';
  if (filter === 'all') {
    return `${visible} ${noun}`;
  }
  return `${visible} of ${total} ${noun}`;
}

export function initWorkFilter() {
  const buttons = Array.from(document.querySelectorAll('[data-filter-btn]'));
  const cards = Array.from(document.querySelectorAll('[data-project-card]'));
  const countEl = document.querySelector('[data-work-count]');
  const emptyEl = document.querySelector('[data-work-empty]');

  if (!buttons.length || !cards.length) return;

  const totalCount = cards.length;

  const applyFilter = (filter) => {
    let visibleCount = 0;

    buttons.forEach((btn) => {
      const value = btn.getAttribute('data-filter') || 'all';
      const isActive = value === filter;
      btn.setAttribute('aria-pressed', String(isActive));
      btn.classList.toggle('is-active', isActive);
    });

    cards.forEach((card) => {
      const category = card.getAttribute('data-category') || '';
      const matches = filter === 'all' || category === filter;

      card.hidden = !matches;
      card.setAttribute('aria-hidden', String(!matches));
      card.classList.toggle('is-filtered-out', !matches);

      if (matches) {
        visibleCount += 1;
        // Ensure revealed state when switching filters so no plate stays hidden at opacity 0
        card.classList.add('is-visible');
      }
    });

    if (countEl) {
      countEl.textContent = formatCount(visibleCount, totalCount, filter);
    }

    if (emptyEl) {
      emptyEl.hidden = visibleCount > 0;
    }
  };

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter') || 'all';
      applyFilter(filter);
    });
  });

  // Sync initial UI state from the button marked aria-pressed="true" (default "all")
  const activeBtn = buttons.find((btn) => btn.getAttribute('aria-pressed') === 'true');
  const initialFilter = activeBtn ? activeBtn.getAttribute('data-filter') || 'all' : 'all';
  applyFilter(initialFilter);
}

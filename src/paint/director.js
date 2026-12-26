/**
 * Main paint choreography director.
 * Orchestrates Lenis smooth scroll + GSAP ScrollTrigger, zero-flash layer prep,
 * fast hero auto-build, section triggers & rapid scroll-jump/resize catch-up,
 * finale dock convergence, prefers-reduced-motion bypass, and debug state getter.
 */

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

import { BRUSH_COLORS, createBrushPool } from './brushes.js';
import {
  dropPortraitFrame,
  paintBandElement,
  prepareBandElement,
  preparePortraitFrame,
  revealBandInstant,
  revealPortraitFrameInstant,
  waitBeat,
} from './bandPainter.js';
import {
  paintLetterHeading,
  resetLetterElement,
  revealLetterElementInstant,
} from './letterPainter.js';
import { createStatusBar } from './statusBar.js';

gsap.registerPlugin(ScrollTrigger);

function prefersReducedMotion() {
  return Boolean(
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function waitForImages(selectorList, timeoutMs = 1200) {
  const imgs = selectorList
    .flatMap((sel) => Array.from(document.querySelectorAll(sel)))
    .filter((img) => img instanceof HTMLImageElement);

  const pending = imgs.filter((img) => !img.complete);
  if (!pending.length) return Promise.resolve();

  const loadPromises = pending.map(
    (img) =>
      new Promise((resolve) => {
        img.addEventListener('load', resolve, { once: true });
        img.addEventListener('error', resolve, { once: true });
      })
  );

  return Promise.race([
    Promise.all(loadPromises),
    new Promise((resolve) => window.setTimeout(resolve, timeoutMs)),
  ]);
}

function waitForFontsAndReady(timeoutMs = 1200) {
  const fontsPromise =
    document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  const imagesPromise = waitForImages(
    ['[data-paint-sketch]', '[data-paint-color]'],
    timeoutMs
  );

  return Promise.race([
    Promise.all([fontsPromise, imagesPromise]),
    new Promise((resolve) => window.setTimeout(resolve, timeoutMs)),
  ]);
}

function collectLayers() {
  const heroSection = document.querySelector('[data-paint-section="hero"]');
  const projectsSection = document.querySelector('[data-paint-section="projects"]');
  const skillsSection = document.querySelector('[data-paint-section="skills"]');
  const journeySection = document.querySelector('[data-paint-section="journey"]');
  const contactSection = document.querySelector('[data-paint-section="contact"]');

  const heroWord = heroSection?.querySelector('.hero__word[data-paint-letters]') || null;
  const heroName = heroSection?.querySelector('.hero__name[data-paint-letters]') || null;
  const heroRole = heroSection?.querySelector('[data-paint-band="hero-role"]') || null;
  const heroIntro = heroSection?.querySelector('[data-paint-band="hero-intro"]') || null;
  const heroCta = heroSection?.querySelector('[data-paint-band="hero-cta"]') || null;
  const heroStats = Array.from(heroSection?.querySelectorAll('[data-paint-band^="hero-stat-"]') || []);
  const portraitWrap = heroSection?.querySelector('[data-paint-portrait]') || null;
  const portraitSketch = heroSection?.querySelector('[data-paint-sketch]') || null;
  const portraitColor = heroSection?.querySelector('[data-paint-color]') || null;

  const projectsBg = projectsSection?.querySelector('[data-paint-bg="projects-bg"]') || null;
  const projectsHeading = projectsSection?.querySelector('[data-paint-letters]') || null;
  const projectCards = Array.from(projectsSection?.querySelectorAll('[data-paint-band^="project-"]') || []);

  const skillsHeading = skillsSection?.querySelector('[data-paint-letters]') || null;
  const skillCards = Array.from(skillsSection?.querySelectorAll('[data-paint-band^="skill-"]') || []);

  const journeyHeading = journeySection?.querySelector('[data-paint-letters]') || null;
  const journeyPaper = journeySection?.querySelector('[data-paint-bg="journey-paper"]') || null;
  const journeyItems = Array.from(journeySection?.querySelectorAll('[data-paint-band^="journey-"]') || []);

  const contactHeading = contactSection?.querySelector('[data-paint-letters]') || null;
  const contactRows = Array.from(contactSection?.querySelectorAll('[data-paint-band^="contact-"]') || []);

  const sections = {
    hero: {
      el: heroSection,
      letters: [heroWord, heroName].filter(Boolean),
      bands: [heroRole, heroIntro, heroCta, ...heroStats, portraitSketch, portraitColor].filter(Boolean),
      portrait: portraitWrap,
      countable: [
        heroWord,
        heroName,
        heroRole,
        heroIntro,
        heroCta,
        ...heroStats,
        portraitSketch,
        portraitColor,
      ].filter(Boolean),
    },
    projects: {
      el: projectsSection,
      letters: [projectsHeading].filter(Boolean),
      bands: [projectsBg, ...projectCards].filter(Boolean),
      portrait: null,
      countable: [projectsBg, projectsHeading, ...projectCards].filter(Boolean),
    },
    skills: {
      el: skillsSection,
      letters: [skillsHeading].filter(Boolean),
      bands: [...skillCards].filter(Boolean),
      portrait: null,
      countable: [skillsHeading, ...skillCards].filter(Boolean),
    },
    journey: {
      el: journeySection,
      letters: [journeyHeading].filter(Boolean),
      bands: [journeyPaper, ...journeyItems].filter(Boolean),
      portrait: null,
      countable: [journeyHeading, journeyPaper, ...journeyItems].filter(Boolean),
    },
    contact: {
      el: contactSection,
      letters: [contactHeading].filter(Boolean),
      bands: [...contactRows].filter(Boolean),
      portrait: null,
      countable: [contactHeading, ...contactRows].filter(Boolean),
    },
  };

  const orderedCountable = [
    ...sections.hero.countable,
    ...sections.projects.countable,
    ...sections.skills.countable,
    ...sections.journey.countable,
    ...sections.contact.countable,
  ];

  const allLetters = [
    ...sections.hero.letters,
    ...sections.projects.letters,
    ...sections.skills.letters,
    ...sections.journey.letters,
    ...sections.contact.letters,
  ];

  const allBands = [
    ...sections.hero.bands,
    ...sections.projects.bands,
    ...sections.skills.bands,
    ...sections.journey.bands,
    ...sections.contact.bands,
  ];

  return {
    heroSection,
    projectsSection,
    skillsSection,
    journeySection,
    contactSection,
    heroWord,
    heroName,
    heroRole,
    heroIntro,
    heroCta,
    heroStats,
    portraitWrap,
    portraitSketch,
    portraitColor,
    projectsBg,
    projectsHeading,
    projectCards,
    skillsHeading,
    skillCards,
    journeyHeading,
    journeyPaper,
    journeyItems,
    contactHeading,
    contactRows,
    sections,
    total: orderedCountable.length,
    allLetters,
    allBands,
  };
}

export function initPaintDirector() {
  const stageEl = document.querySelector('[data-brush-stage]');
  const dockEl = document.querySelector('[data-brush-dock]');
  const backToTopBtn = document.querySelector('[data-back-to-top]');
  const statusBar = createStatusBar();
  const layers = collectLayers();

  const state = {
    painted: 0,
    total: layers.total,
    converged: false,
    isReplaying: false,
    reducedMotion: prefersReducedMotion(),
  };

  let pool = null;
  let lenis = null;
  let triggers = [];
  let paintedLayers = new Set();
  let triggeredSections = new Set();
  let completedSections = new Set();
  let runToken = 0;
  let finaleStarted = false;
  let isReady = false;
  let scrollRafId = null;
  let resizeRafId = null;
  let cleanupWindowListeners = null;

  const isCurrentToken = (token) => token === runToken && pool && token === pool.getGeneration();

  function syncStatus() {
    statusBar.update({
      activeBrushes: pool ? pool.activeCount() : 0,
      painted: state.painted,
      total: state.total,
      converged: state.converged,
      reducedMotion: state.reducedMotion,
    });
  }

  function exposeDebugGetter() {
    Object.defineProperty(window, '__PORTFOLIO_PAINT__', {
      configurable: true,
      enumerable: true,
      get() {
        return {
          painted: state.painted,
          total: state.total,
          activeBrushes: pool ? pool.activeCount() : 0,
          converged: state.converged,
          isReplaying: state.isReplaying,
        };
      },
    });
  }

  function markPainted(el, token) {
    if (!isCurrentToken(token) || !el) return;
    if (paintedLayers.has(el)) return;
    paintedLayers.add(el);
    state.painted = Math.min(state.total, paintedLayers.size);
    syncStatus();

    if (state.painted >= state.total && !finaleStarted) {
      triggerFinale(token);
    }
  }

  async function triggerFinale(token) {
    if (finaleStarted || !dockEl || !pool || !isCurrentToken(token)) return;
    finaleStarted = true;
    await waitBeat(60, token, pool);
    if (!isCurrentToken(token)) return;
    const ok = await pool.convergeToDock(dockEl, { duration: 0.58 });
    if (ok && isCurrentToken(token)) {
      state.converged = true;
      syncStatus();
    }
  }

  function applyReducedMotionState() {
    state.reducedMotion = true;
    document.documentElement.classList.remove('paint-ready');
    layers.allLetters.forEach(revealLetterElementInstant);
    layers.allBands.forEach(revealBandInstant);
    revealPortraitFrameInstant(layers.portraitWrap);
    paintedLayers = new Set([
      ...layers.allLetters,
      ...layers.allBands,
    ]);
    state.painted = state.total;
    state.converged = false;
    if (stageEl) stageEl.hidden = true;
    syncStatus();
    exposeDebugGetter();
  }

  function setupLenis() {
    lenis = new Lenis({
      duration: 1.0,
      smoothWheel: true,
      touchMultiplier: 1.2,
    });
    lenis.on('scroll', () => {
      ScrollTrigger.update();
      scheduleScrollEvaluation();
      if (pool && state.converged) {
        pool.syncDockedBrush();
      }
    });
    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);
  }

  function prepareAllLayers() {
    document.documentElement.classList.add('paint-ready');
    layers.allLetters.forEach(resetLetterElement);
    layers.allBands.forEach(prepareBandElement);
    preparePortraitFrame(layers.portraitWrap);
    paintedLayers = new Set();
    state.painted = 0;
    state.converged = false;
    finaleStarted = false;
    triggeredSections = new Set();
    completedSections = new Set();
    syncStatus();
  }

  function clearTriggers() {
    triggers.forEach((tr) => tr.kill());
    triggers = [];
  }

  function revealSectionInstant(key, token) {
    const section = layers.sections[key];
    if (!section || completedSections.has(key) || !isCurrentToken(token)) return;

    triggeredSections.add(key);
    completedSections.add(key);

    if (section.portrait) {
      revealPortraitFrameInstant(section.portrait);
    }
    section.letters.forEach(revealLetterElementInstant);
    section.bands.forEach(revealBandInstant);
    section.countable.forEach((el) => markPainted(el, token));
  }

  async function runHero(token) {
    if (triggeredSections.has('hero') || completedSections.has('hero') || !isCurrentToken(token)) return;
    triggeredSections.add('hero');

    const wordTask = layers.heroWord
      ? paintLetterHeading(layers.heroWord, pool, { token, maxBrushes: 2 }).then((ok) => {
          if (ok) markPainted(layers.heroWord, token);
        })
      : Promise.resolve();

    const frameTask = (async () => {
      await waitBeat(30, token, pool);
      if (!isCurrentToken(token) || completedSections.has('hero')) return;
      const dropped = await dropPortraitFrame(layers.portraitWrap, token, isCurrentToken);
      if (!dropped || !isCurrentToken(token) || completedSections.has('hero')) return;

      if (layers.portraitSketch) {
        const sketched = await paintBandElement(layers.portraitSketch, pool, {
          token,
          mode: 'portrait',
          color: BRUSH_COLORS.ink,
          passes: 3,
          passDuration: 0.075,
          approachDuration: 0.065,
          animateMockups: false,
          hideDelay: 35,
        });
        if (sketched) markPainted(layers.portraitSketch, token);
      }

      if (!isCurrentToken(token) || completedSections.has('hero')) return;
      await waitBeat(25, token, pool);
      if (!isCurrentToken(token) || completedSections.has('hero')) return;

      if (layers.portraitColor) {
        const colored = await paintBandElement(layers.portraitColor, pool, {
          token,
          mode: 'portrait',
          color: BRUSH_COLORS.tan,
          passes: 3,
          passDuration: 0.075,
          approachDuration: 0.065,
          animateMockups: false,
          hideDelay: 35,
        });
        if (colored) markPainted(layers.portraitColor, token);
      }
    })();

    const leftAndStatsTask = (async () => {
      await waitBeat(65, token, pool);
      if (!isCurrentToken(token) || completedSections.has('hero')) return;

      const nameTask = layers.heroName
        ? paintLetterHeading(layers.heroName, pool, { token, maxBrushes: 3 }).then((ok) => {
            if (ok) markPainted(layers.heroName, token);
          })
        : Promise.resolve();

      const roleTask = layers.heroRole
        ? paintBandElement(layers.heroRole, pool, {
            token,
            mode: 'band',
            color: BRUSH_COLORS.burgundy,
            passDuration: 0.13,
            approachDuration: 0.065,
          }).then((ok) => {
            if (ok) markPainted(layers.heroRole, token);
          })
        : Promise.resolve();

      await waitBeat(110, token, pool);
      if (!isCurrentToken(token) || completedSections.has('hero')) return;

      const introAndCtaTask = (async () => {
        if (layers.heroIntro) {
          const introOk = await paintBandElement(layers.heroIntro, pool, {
            token,
            mode: 'band',
            color: BRUSH_COLORS.ink,
            passDuration: 0.14,
            approachDuration: 0.065,
          });
          if (introOk) markPainted(layers.heroIntro, token);
        }

        if (!isCurrentToken(token) || completedSections.has('hero')) return;

        if (layers.heroCta) {
          const ctaOk = await paintBandElement(layers.heroCta, pool, {
            token,
            mode: 'band',
            color: BRUSH_COLORS.burgundy,
            passDuration: 0.13,
            approachDuration: 0.065,
          });
          if (ctaOk) markPainted(layers.heroCta, token);
        }
      })();

      const statsTask = Promise.all(
        layers.heroStats.map(async (statEl, i) => {
          await waitBeat(i * 28, token, pool);
          if (!isCurrentToken(token) || completedSections.has('hero')) return;
          const statColor =
            i === 0
              ? BRUSH_COLORS.burgundy
              : i === 1
                ? BRUSH_COLORS.rose
                : i === 2
                  ? BRUSH_COLORS.tan
                  : BRUSH_COLORS.ink;
          const ok = await paintBandElement(statEl, pool, {
            token,
            mode: 'band',
            color: statColor,
            passDuration: 0.13,
            approachDuration: 0.06,
          });
          if (ok) markPainted(statEl, token);
        })
      );

      await Promise.all([nameTask, roleTask, introAndCtaTask, statsTask]);
    })();

    await Promise.all([wordTask, frameTask, leftAndStatsTask]);
    if (isCurrentToken(token)) {
      completedSections.add('hero');
    }
  }

  async function runProjects(token) {
    if (triggeredSections.has('projects') || completedSections.has('projects') || !isCurrentToken(token)) return;
    triggeredSections.add('projects');

    const bgTask = layers.projectsBg
      ? paintBandElement(layers.projectsBg, pool, {
          token,
          mode: 'bg',
          color: BRUSH_COLORS.burgundy,
          passes: 3,
          passDuration: 0.11,
          approachDuration: 0.08,
          animateMockups: false,
        }).then((ok) => {
          if (ok) markPainted(layers.projectsBg, token);
        })
      : Promise.resolve();

    const headingTask = layers.projectsHeading
      ? paintLetterHeading(layers.projectsHeading, pool, { token }).then((ok) => {
          if (ok) markPainted(layers.projectsHeading, token);
        })
      : Promise.resolve();

    const cardsTask = (async () => {
      await waitBeat(85, token, pool);
      const cardColors = [
        BRUSH_COLORS.tan,
        BRUSH_COLORS.rose,
        BRUSH_COLORS.ink,
        BRUSH_COLORS.deepBurgundy,
      ];
      await Promise.all(
        layers.projectCards.map(async (card, idx) => {
          await waitBeat(idx * 38, token, pool);
          if (!isCurrentToken(token) || completedSections.has('projects')) return;
          const ok = await paintBandElement(card, pool, {
            token,
            mode: 'multi',
            color: cardColors[idx % cardColors.length],
            passes: 2,
            passDuration: 0.1,
            approachDuration: 0.07,
            animateMockups: true,
          });
          if (ok) markPainted(card, token);
        })
      );
    })();

    await Promise.all([bgTask, headingTask, cardsTask]);
    if (isCurrentToken(token)) {
      completedSections.add('projects');
    }
  }

  async function runSkills(token) {
    if (triggeredSections.has('skills') || completedSections.has('skills') || !isCurrentToken(token)) return;
    triggeredSections.add('skills');

    const headingTask = layers.skillsHeading
      ? paintLetterHeading(layers.skillsHeading, pool, { token }).then((ok) => {
          if (ok) markPainted(layers.skillsHeading, token);
        })
      : Promise.resolve();

    const cardsTask = (async () => {
      await waitBeat(40, token, pool);
      const skillColors = [
        BRUSH_COLORS.burgundy,
        BRUSH_COLORS.ink,
        BRUSH_COLORS.deepBurgundy,
        BRUSH_COLORS.tan,
      ];
      await Promise.all(
        layers.skillCards.map(async (card, idx) => {
          await waitBeat(idx * 32, token, pool);
          if (!isCurrentToken(token) || completedSections.has('skills')) return;
          const ok = await paintBandElement(card, pool, {
            token,
            mode: 'band',
            color: skillColors[idx % skillColors.length],
            passDuration: 0.14,
            approachDuration: 0.07,
            animateMockups: false,
          });
          if (ok) markPainted(card, token);
        })
      );
    })();

    await Promise.all([headingTask, cardsTask]);
    if (isCurrentToken(token)) {
      completedSections.add('skills');
    }
  }

  async function runJourney(token) {
    if (triggeredSections.has('journey') || completedSections.has('journey') || !isCurrentToken(token)) return;
    triggeredSections.add('journey');

    const headingTask = layers.journeyHeading
      ? paintLetterHeading(layers.journeyHeading, pool, { token }).then((ok) => {
          if (ok) markPainted(layers.journeyHeading, token);
        })
      : Promise.resolve();

    const paperTask = layers.journeyPaper
      ? paintBandElement(layers.journeyPaper, pool, {
          token,
          mode: 'bg',
          color: BRUSH_COLORS.tan,
          passes: 3,
          passDuration: 0.11,
          approachDuration: 0.08,
          animateMockups: false,
        }).then((ok) => {
          if (ok) markPainted(layers.journeyPaper, token);
        })
      : Promise.resolve();

    const itemsTask = (async () => {
      await waitBeat(75, token, pool);
      await Promise.all(
        layers.journeyItems.map(async (item, i) => {
          await waitBeat(i * 40, token, pool);
          if (!isCurrentToken(token) || completedSections.has('journey')) return;
          const ok = await paintBandElement(item, pool, {
            token,
            mode: 'band',
            color: i % 2 === 0 ? BRUSH_COLORS.ink : BRUSH_COLORS.deepBurgundy,
            passDuration: 0.15,
            approachDuration: 0.07,
            animateMockups: false,
          });
          if (ok) markPainted(item, token);
        })
      );
    })();

    await Promise.all([headingTask, paperTask, itemsTask]);
    if (isCurrentToken(token)) {
      completedSections.add('journey');
    }
  }

  async function runContact(token) {
    if (triggeredSections.has('contact') || completedSections.has('contact') || !isCurrentToken(token)) return;
    triggeredSections.add('contact');

    const headingTask = layers.contactHeading
      ? paintLetterHeading(layers.contactHeading, pool, { token }).then((ok) => {
          if (ok) markPainted(layers.contactHeading, token);
        })
      : Promise.resolve();

    const rowsTask = (async () => {
      await waitBeat(40, token, pool);
      const rowColors = [BRUSH_COLORS.ink, BRUSH_COLORS.burgundy, BRUSH_COLORS.deepBurgundy];
      await Promise.all(
        layers.contactRows.map(async (row, i) => {
          await waitBeat(i * 38, token, pool);
          if (!isCurrentToken(token) || completedSections.has('contact')) return;
          const ok = await paintBandElement(row, pool, {
            token,
            mode: 'band',
            color: rowColors[i % rowColors.length],
            passDuration: 0.15,
            approachDuration: 0.07,
            animateMockups: false,
          });
          if (ok) markPainted(row, token);
        })
      );
    })();

    await Promise.all([headingTask, rowsTask]);
    if (isCurrentToken(token)) {
      completedSections.add('contact');
    }
  }

  const sectionRunners = {
    hero: runHero,
    projects: runProjects,
    skills: runSkills,
    journey: runJourney,
    contact: runContact,
  };

  function evaluateScrollPosition(token) {
    if (!isReady || !isCurrentToken(token)) return;
    const vh = window.innerHeight || document.documentElement.clientHeight;
    const order = ['hero', 'projects', 'skills', 'journey', 'contact'];

    for (const key of order) {
      const section = layers.sections[key];
      if (!section || !section.el) continue;
      const rect = section.el.getBoundingClientRect();

      if (!completedSections.has(key) && rect.bottom < vh * 0.1) {
        revealSectionInstant(key, token);
      } else if (!triggeredSections.has(key) && rect.top <= vh * 0.92 && rect.bottom >= 0) {
        sectionRunners[key](token);
      }
    }
  }

  function scheduleScrollEvaluation() {
    if (!isReady || scrollRafId !== null) return;
    scrollRafId = window.requestAnimationFrame(() => {
      scrollRafId = null;
      evaluateScrollPosition(runToken);
    });
  }

  function handleResizeCatchUp() {
    if (!isReady || resizeRafId !== null) return;
    resizeRafId = window.requestAnimationFrame(() => {
      resizeRafId = null;
      if (!isCurrentToken(runToken)) return;

      ScrollTrigger.refresh();

      const activeHeadings = document.querySelectorAll('[data-paint-letters].is-painting');
      activeHeadings.forEach((headingEl) => {
        revealLetterElementInstant(headingEl);
        markPainted(headingEl, runToken);
      });

      if (pool && state.converged) {
        pool.syncDockedBrush();
      }
      evaluateScrollPosition(runToken);
    });
  }

  function bindCatchUpListeners() {
    const onScroll = () => scheduleScrollEvaluation();
    const onResize = () => handleResizeCatchUp();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    cleanupWindowListeners = () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }

  function registerScrollTriggers(token) {
    clearTriggers();

    const sectionMap = [
      { el: layers.projectsSection, run: () => runProjects(token) },
      { el: layers.skillsSection, run: () => runSkills(token) },
      { el: layers.journeySection, run: () => runJourney(token) },
      { el: layers.contactSection, run: () => runContact(token) },
    ];

    sectionMap.forEach(({ el, run }) => {
      if (!el) return;
      const trigger = ScrollTrigger.create({
        trigger: el,
        start: 'top 84%',
        once: true,
        onEnter: () => {
          if (isReady) run();
        },
        onEnterBack: () => {
          if (isReady) run();
        },
      });
      triggers.push(trigger);
    });

    ScrollTrigger.refresh();
  }

  async function startBuild() {
    if (!pool) return;
    const token = pool.getGeneration();
    runToken = token;

    prepareAllLayers();
    registerScrollTriggers(token);
    await waitForFontsAndReady(1200);
    if (!isCurrentToken(token)) return;

    isReady = true;
    ScrollTrigger.refresh();
    evaluateScrollPosition(token);

    if (!triggeredSections.has('hero') && !completedSections.has('hero')) {
      await runHero(token);
    }

    evaluateScrollPosition(token);
  }

  function bindSmoothAnchorNavigation() {
    document.addEventListener('click', (event) => {
      const link = event.target.closest('a[href^="#"]');
      if (!link) return;
      const hash = link.getAttribute('href');
      if (!hash || hash === '#') return;
      if (hash === '#top') {
        event.preventDefault();
        if (lenis) lenis.scrollTo(0, { duration: 0.75 });
        else window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const target = document.querySelector(hash);
      if (target) {
        event.preventDefault();
        if (lenis) lenis.scrollTo(target, { duration: 0.8, offset: -20 });
        else target.scrollIntoView({ behavior: 'smooth' });
      }
    });

    if (backToTopBtn) {
      backToTopBtn.addEventListener('click', (event) => {
        event.preventDefault();
        if (lenis) lenis.scrollTo(0, { duration: 0.75 });
        else window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  // Handle reduced motion cleanly right away.
  if (state.reducedMotion) {
    applyReducedMotionState();
    bindSmoothAnchorNavigation();
    return { destroy: () => {} };
  }

  if (!stageEl) {
    applyReducedMotionState();
    return { destroy: () => {} };
  }

  pool = createBrushPool(stageEl, {
    onActiveChange: () => syncStatus(),
  });

  setupLenis();
  bindCatchUpListeners();
  bindSmoothAnchorNavigation();
  exposeDebugGetter();
  startBuild();

  return {
    destroy: () => {
      if (scrollRafId !== null) window.cancelAnimationFrame(scrollRafId);
      if (resizeRafId !== null) window.cancelAnimationFrame(resizeRafId);
      if (cleanupWindowListeners) cleanupWindowListeners();
      clearTriggers();
      pool?.destroy();
      lenis?.destroy();
    },
  };
}

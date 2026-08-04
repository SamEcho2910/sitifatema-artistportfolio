/**
 * app.js — Main Entry Point
 * Orchestrates module initialization in the correct order.
 * This file has no exports — it is the bootstrap.
 */

import { initNavigation, initPageTransitions, initBackToTop } from './navigation.js';
import { initScrollAnimations, initBrushStrokeReveal }        from './animations.js';
import { initCustomCursor }                                    from './cursor.js';
import { playBrushStroke, playHoverSound, playPageTransitionSound, isSoundEnabled, toggleSound } from './sound.js';

// ── Page detection helpers ───────────────────────────────────────────────────

function isPage(name) {
  const body = document.body;
  return body.dataset.jsPage === name;
}

// ── Sound toggle button binding ──────────────────────────────────────────────

function initSoundToggle() {
  const btn = document.querySelector('[data-js-sound-toggle]');
  if (!btn) return;

  // Set initial visual state
  const icon = btn.querySelector('[data-js-sound-icon]');
  if (icon) icon.textContent = isSoundEnabled() ? '🔊' : '🔇';
  btn.setAttribute('aria-pressed', String(isSoundEnabled()));

  btn.addEventListener('click', toggleSound);
}

// ── Gallery filter wiring (work.html) ────────────────────────────────────────

function initGalleryFilter() {
  const filterBar   = document.querySelector('[data-js-filter-bar]');
  const cards       = document.querySelectorAll('[data-js-painting-card]');
  if (!filterBar || !cards.length) return;

  filterBar.addEventListener('click', e => {
    const btn = e.target.closest('[data-js-filter-btn]');
    if (!btn) return;

    const category = btn.dataset.category ?? 'all';

    // Update active state
    filterBar.querySelectorAll('[data-js-filter-btn]').forEach(b =>
      b.classList.toggle('active', b === btn)
    );

    // Show / hide cards
    cards.forEach(card => {
      const match = category === 'all' || card.dataset.category === category;
      card.style.opacity    = match ? '1' : '0';
      card.style.transform  = match ? 'scale(1)' : 'scale(0.95)';
      card.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
      card.hidden           = !match;
    });
  });
}

// ── Hero brush reveal + sound ────────────────────────────────────────────────

function initHomepage() {
  initBrushStrokeReveal();

  // Play sound once on the very first user interaction after page load
  let soundPlayed = false;
  const playOnce  = () => {
    if (soundPlayed) return;
    soundPlayed = true;
    playBrushStroke();
    document.removeEventListener('click',     playOnce);
    document.removeEventListener('touchstart', playOnce);
  };

  // Also trigger on the brush reveal event itself
  document.addEventListener('brushRevealStart', playOnce, { once: true });
  document.addEventListener('click',     playOnce, { once: true });
  document.addEventListener('touchstart', playOnce, { once: true });
}

// ── Global hover/click sounds ──────────────────────────────────────────────

function initGlobalSounds() {
  const hoverSelector = 'a, button, [data-js-painting-card], [data-js-explore], .explore-btn';
  let lastHoveredElement = null;

  document.addEventListener('mouseover', e => {
    const target = e.target.closest(hoverSelector);
    if (target && target !== lastHoveredElement) {
      if (target.disabled || target.classList.contains('disabled')) return;
      lastHoveredElement = target;
      playHoverSound();
    }
  }, { passive: true });

  document.addEventListener('mouseout', e => {
    const target = e.target.closest(hoverSelector);
    if (target && target === lastHoveredElement) {
      lastHoveredElement = null;
    }
  }, { passive: true });

  document.addEventListener('click', e => {
    const target = e.target.closest('a, button');
    if (!target) return;
    if (target.disabled || target.classList.contains('disabled')) return;

    // Trigger page transition sound for actual page navigation link clicks
    // or key interface interactive triggers (Explore button, close button)
    const isExplore = target.closest('[data-js-explore]') || target.classList.contains('explore-btn');
    const isClose = target.closest('[data-js-close-menu]') || target.classList.contains('preview-nav-close');

    if (isExplore || isClose) {
      playPageTransitionSound();
      return;
    }

    const href = target.getAttribute('href');
    if (!href) return;

    const isSameOrigin = target.origin === window.location.origin;
    const isHash       = href.startsWith('#');
    const hasTarget    = target.target && target.target !== '_self';

    if (isSameOrigin && !isHash && !hasTarget) {
      playPageTransitionSound();
    }
  });
}

// ── Core init ────────────────────────────────────────────────────────────────

function init() {
  initNavigation();
  initPageTransitions();
  initBackToTop();
  initScrollAnimations();
  initCustomCursor();
  initSoundToggle();
  initGalleryFilter();
  initGlobalSounds();

  if (isPage('home')) {
    initHomepage();
  }
}

// ── Bootstrap ────────────────────────────────────────────────────────────────

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  // DOM already ready (script loaded with defer/async)
  init();
}

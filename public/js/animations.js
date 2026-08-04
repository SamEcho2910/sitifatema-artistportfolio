/**
 * animations.js — Scroll Animations & Brush Stroke Reveal
 * Uses IntersectionObserver for scroll effects and clip-path for the hero reveal.
 */

// ── Scroll animations via IntersectionObserver ───────────────────────────────

export function initScrollAnimations() {
  const elements = document.querySelectorAll('.animate-on-scroll, [data-js-animate]');
  if (!elements.length) return;

  // Respect prefers-reduced-motion
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) {
    elements.forEach(el => el.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;

        const el    = entry.target;
        const delay = el.dataset.delay ?? '0';

        setTimeout(() => {
          el.classList.add('visible');
        }, parseFloat(delay) * 1000);

        observer.unobserve(el);
      });
    },
    { threshold: 0.01, rootMargin: '100px 0px 100px 0px' }
  );

  elements.forEach(el => {
    el.classList.add('animate-on-scroll');
    const rect = el.getBoundingClientRect();
    if (rect.top <= (window.innerHeight || 800) || rect.bottom >= 0) {
      el.classList.add('visible');
    }
    observer.observe(el);
  });
}

// ── Brush stroke hero reveal ─────────────────────────────────────────────────

export function initBrushStrokeReveal() {
  const hero    = document.querySelector('[data-js-hero]');
  const overlay = document.querySelector('[data-js-brush-overlay]');
  const image   = document.querySelector('[data-js-hero-image]');

  if (!hero || !overlay || !image) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReduced) {
    overlay.style.display = 'none';
    image.style.opacity   = '1';
    return;
  }

  // Phase 1 — overlay covers the hero image initially
  overlay.style.cssText = `
    position: absolute;
    inset: 0;
    background: var(--color-bg-cream);
    z-index: 1;
    clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%);
    pointer-events: none;
    will-change: clip-path;
  `;

  image.style.opacity = '1';

  // Phase 2 — after a short settle delay, sweep the overlay away
  const SETTLE_MS = 400;
  const SWEEP_MS  = 1200;

  setTimeout(() => {
    overlay.style.transition = `clip-path ${SWEEP_MS}ms cubic-bezier(0.76, 0, 0.24, 1)`;
    // Diagonal wipe: collapse from top-left → top-right (left edge chases right)
    overlay.style.clipPath = 'polygon(100% 0, 100% 0, 100% 100%, 100% 100%)';

    // Signal other modules that reveal has started (e.g. sound.js can play)
    hero.dispatchEvent(new CustomEvent('brushRevealStart', { bubbles: true }));

    overlay.addEventListener('transitionend', () => {
      overlay.style.display = 'none';
      hero.dispatchEvent(new CustomEvent('brushRevealEnd', { bubbles: true }));
    }, { once: true });
  }, SETTLE_MS);
}

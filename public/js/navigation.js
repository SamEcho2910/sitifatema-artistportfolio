/**
 * navigation.js — Navigation System
 * Handles navbar scroll state, mobile menu, page transitions, and back-to-top.
 */

// ── Nav bar scroll behaviour ─────────────────────────────────────────────────

export function initNavigation() {
  const nav     = document.querySelector('[data-js-navbar]');
  const burger  = document.querySelector('[data-js-hamburger]');
  const overlay = document.querySelector('[data-js-mobile-nav]');
  const links   = document.querySelectorAll('[data-js-nav-link]');

  if (!nav) return;

  // Set initial scroll class in case the page is loaded scrolled
  nav.classList.toggle('scrolled', window.scrollY > 50);

  // Scroll → .scrolled class
  let rafPending = false;
  window.addEventListener('scroll', () => {
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(() => {
      nav.classList.toggle('scrolled', window.scrollY > 50);
      rafPending = false;
    });
  }, { passive: true });

  // Mobile hamburger toggle — wire ALL [data-js-hamburger] triggers
  // (navbar hamburger + the close button inside the overlay)
  const burgers = document.querySelectorAll('[data-js-hamburger]');
  const navBurger = document.querySelector('.hamburger[data-js-hamburger]');

  const closeBtn = overlay?.querySelector('.mobile-nav-close');

  function openMobileNav() {
    if (!overlay) return;
    overlay.classList.add('open');
    if (navBurger) {
      navBurger.classList.add('open');
      navBurger.setAttribute('aria-expanded', 'true');
    }
    document.body.style.overflow = 'hidden';
    if (closeBtn) closeBtn.focus();
  }

  function closeMobileNav() {
    if (!overlay) return;
    overlay.classList.remove('open');
    if (navBurger) {
      navBurger.classList.remove('open');
      navBurger.setAttribute('aria-expanded', 'false');
      navBurger.focus();
    }
    document.body.style.overflow = '';
  }

  if (overlay && burgers.length) {
    burgers.forEach(btn => {
      btn.addEventListener('click', () => {
        const isOpen = overlay.classList.contains('open');
        if (isOpen) {
          closeMobileNav();
        } else {
          openMobileNav();
        }
      });
    });

    // Close on overlay link click
    overlay.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', closeMobileNav);
    });

    // Close on Escape key or Trap Focus on Tab
    document.addEventListener('keydown', e => {
      if (!overlay.classList.contains('open')) return;

      if (e.key === 'Escape') {
        closeMobileNav();
        return;
      }

      if (e.key === 'Tab') {
        const focusableEls = overlay.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        if (focusableEls.length === 0) return;
        const firstEl = focusableEls[0];
        const lastEl = focusableEls[focusableEls.length - 1];

        if (e.shiftKey) { // Shift + Tab
          if (document.activeElement === firstEl) {
            lastEl.focus();
            e.preventDefault();
          }
        } else { // Tab
          if (document.activeElement === lastEl) {
            firstEl.focus();
            e.preventDefault();
          }
        }
      }
    });
  }

  // Active link highlighting based on current pathname
  const currentPath = window.location.pathname.replace(/\/$/, '') || '/';
  links.forEach(link => {
    const href = link.getAttribute('href')?.replace(/\/$/, '') || '';
    const isActive = href === currentPath || (href !== '/' && currentPath.startsWith(href));
    link.classList.toggle('active', isActive);
    if (isActive) link.setAttribute('aria-current', 'page');
  });

  // Update copyright year dynamically
  document.querySelectorAll('.copyright-year').forEach(el => {
    el.textContent = String(new Date().getFullYear());
  });
}

// ── Page transitions ─────────────────────────────────────────────────────────

export function initPageTransitions() {
  const main = document.querySelector('[data-js-main]');
  if (!main) return;

  document.addEventListener('click', e => {
    const anchor = e.target.closest('a');
    if (!anchor) return;

    const href = anchor.getAttribute('href');
    if (!href) return;

    // Only intercept internal, non-hash, non-target links
    const isSameOrigin = anchor.origin === window.location.origin;
    const isHash       = href.startsWith('#');
    const hasTarget    = anchor.target && anchor.target !== '_self';
    if (!isSameOrigin || isHash || hasTarget) return;

    e.preventDefault();
    main.style.opacity = '0';
    main.style.transition = 'opacity 0.3s ease';

    setTimeout(() => {
      window.location.href = href;
    }, 300);
  });

  // Ensure main content is immediately visible on page load
  main.style.opacity = '1';
}

// ── Back to top ──────────────────────────────────────────────────────────────

export function initBackToTop() {
  const btn = document.querySelector('[data-js-back-to-top]');
  if (!btn) return;

  let rafPending = false;
  window.addEventListener('scroll', () => {
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(() => {
      btn.classList.toggle('visible', window.scrollY > 400);
      rafPending = false;
    });
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

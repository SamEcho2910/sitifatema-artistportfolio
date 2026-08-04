/**
 * cursor.js — Custom Paintbrush Cursor
 *
 * The BOTTOM-LEFT bristle tip (paint end) is the click hotspot.
 * SVG viewBox 0 0 100 100. Bristle tip at approx x=8, y=88.
 * At 36px rendered size: HOTSPOT_X=2.88px, HOTSPOT_Y=31.68px.
 * We place the div top-left at (mouseX - HOTSPOT_X, mouseY - HOTSPOT_Y).
 * Auto-disabled on touch devices.
 */

// Constants
const CURSOR_SIZE = 36;
const HOTSPOT_X   = (8  / 100) * CURSOR_SIZE; // ~2.88px
const HOTSPOT_Y   = (88 / 100) * CURSOR_SIZE; // ~31.68px

// Touch detection
const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

// State
let brushEl        = null;
let styleEl        = null;
let mx = 0, my = 0;
let bx = 0, by = 0;
let initializedPos = false;
let isInitialized  = false;
let rafId          = null;

// Paintbrush SVG — same artwork as favicon.svg, locked to CURSOR_SIZE
const BRUSH_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="36" height="36" aria-hidden="true">
  <defs>
    <style>
      .c0 { fill: #ffaa7c; }
      .c1 { fill: #4d3d36; }
      .c2 { fill: #ff7124; }
      .c3 { fill: #8ecac1; }
      .c4 { fill: #f7e6c5; }
    </style>
  </defs>
  <path class="c0" d="M91.28,12.99h0c.9.9.94,2.34.11,3.29l-45.73,52.04-9.71-9.71L87.99,12.88c.95-.84,2.39-.79,3.29.11Z"/>
  <rect class="c3" x="34.44" y="59.24" width="7.45" height="13.73" transform="translate(-35.56 46.34) rotate(-45)"/>
  <path class="c4" d="M30.67,63.88l9.71,9.71-2.77,2.77c-1.68,1.68-4.42,1.68-6.1,0l-3.61-3.61c-1.68-1.68-1.68-4.42,0-6.1l2.77-2.77Z"/>
  <path class="c2" d="M31.95,80.07c0-4.22-3.42-7.65-7.65-7.65s-7.08,3.46-7.65,7.65c-.86,6.32-8.63,7.65-8.63,7.65h16.28c4.22,0,7.65-3.42,7.65-7.65Z"/>
  <g>
    <path class="c1" d="M26.67,65.42c-1.14,1.14-1.77,2.66-1.77,4.28,0,.34.03.67.08,1-.22-.02-.45-.03-.68-.03-4.79,0-8.64,3.77-9.37,9.16-.67,4.95-7.14,6.16-7.2,6.17-.89.15-1.52.96-1.44,1.86.08.9.83,1.59,1.74,1.59h16.28c5.18,0,9.39-4.21,9.39-9.39,0-.26-.01-.51-.03-.77.3.04.6.07.9.07,1.55,0,3.1-.59,4.28-1.77l8.04-8.04.08-.08,45.73-52.04c1.44-1.64,1.36-4.13-.18-5.67h0c-1.54-1.54-4.03-1.62-5.67-.18l-52.04,45.73-.08.08-8.04,8.04ZM24.3,85.97h-8.89c1.44-1.34,2.63-3.18,2.97-5.67.42-3.06,2.41-6.14,5.92-6.14,3.26,0,5.91,2.65,5.91,5.91,0,3.26-2.65,5.91-5.91,5.91ZM36.38,75.13c-.49.49-1.13.75-1.82.75s-1.33-.27-1.82-.75l-3.61-3.61c-.49-.49-.75-1.13-.75-1.82s.27-1.33.75-1.82l1.54-1.54,7.24,7.24-1.54,1.54ZM43.19,68.32l-2.81,2.81-7.24-7.24,2.81-2.81,7.24,7.24ZM90.07,15.13l-44.51,50.65-7.08-7.08L89.14,14.19c.26-.23.66-.22.91.03.25.25.26.65.03.91Z"/>
    <path class="c1" d="M53.33,47.52l-6.79,5.97c-.72.64-.79,1.74-.16,2.46.34.39.83.59,1.31.59.41,0,.82-.14,1.15-.43l6.79-5.97c.72-.64.79-1.74.16-2.46-.64-.72-1.74-.79-2.46-.16Z"/>
    <path class="c1" d="M42.68,56.84l-.44.39c-.72.64-.79,1.74-.16,2.46.34.39.83.59,1.31.59.41,0,.82-.14,1.15-.43l.44-.39c.72-.64.79-1.74.16-2.46-.64-.72-1.74-.79-2.46-.16Z"/>
  </g>
</svg>`;

// RAF loop — position div so bristle tip sits on (bx, by)
function tick() {
  bx += (mx - bx) * 0.25;
  by += (my - by) * 0.25;
  if (brushEl) {
    brushEl.style.left = (bx - HOTSPOT_X) + 'px';
    brushEl.style.top  = (by - HOTSPOT_Y) + 'px';
  }
  rafId = requestAnimationFrame(tick);
}

export function initCustomCursor() {
  if (isTouchDevice || isInitialized) return;
  isInitialized = true;

  // Hide native cursor everywhere
  styleEl = document.getElementById('custom-cursor-style');
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = 'custom-cursor-style';
    styleEl.textContent = '*, *::before, *::after { cursor: none !important; }';
    document.head.appendChild(styleEl);
  }

  // Create cursor div
  brushEl = document.getElementById('paintbrush-cursor');
  if (!brushEl) {
    brushEl = document.createElement('div');
    brushEl.id = 'paintbrush-cursor';
    Object.assign(brushEl.style, {
      position:      'fixed',
      width:         CURSOR_SIZE + 'px',
      height:        CURSOR_SIZE + 'px',
      pointerEvents: 'none',
      zIndex:        '9999999',
      opacity:       '0',
      transition:    'opacity 0.2s ease, transform 0.12s ease',
      willChange:    'left, top',
      filter:        'drop-shadow(0 1px 3px rgba(0,0,0,0.3))',
    });
    brushEl.innerHTML = BRUSH_SVG;
    document.body.appendChild(brushEl);
  }

  // Track mouse — snap on first move so cursor doesn't slide from 0,0
  document.addEventListener('mousemove', function(e) {
    mx = e.clientX;
    my = e.clientY;
    if (!initializedPos) {
      bx = mx;
      by = my;
      initializedPos = true;
    }
    if (brushEl) brushEl.style.opacity = '1';
  }, { passive: true });

  document.addEventListener('mouseleave', function() { if (brushEl) brushEl.style.opacity = '0'; });
  document.addEventListener('mouseenter', function() { if (brushEl) brushEl.style.opacity = '1'; });

  // Scale on interactive hover
  var INTERACTIVE = 'a, button, input, textarea, label, select, [role="button"]';
  document.addEventListener('mouseover', function(e) {
    if (!brushEl) return;
    brushEl.style.transform = e.target.closest(INTERACTIVE) ? 'scale(1.2)' : 'scale(1)';
  }, { passive: true });

  rafId = requestAnimationFrame(tick);
}

export function destroyCursor() {
  if (rafId) cancelAnimationFrame(rafId);
  if (brushEl) brushEl.remove();
  if (styleEl) styleEl.remove();
  brushEl        = null;
  styleEl        = null;
  isInitialized  = false;
  initializedPos = false;
}

// Auto-initialize on module load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initCustomCursor);
} else {
  initCustomCursor();
}

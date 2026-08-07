import { getExhibitions } from '../api.js';
import { initScrollAnimations } from '../animations.js';

async function initExhibitions() {
  const timelineEl = document.querySelector('[data-js-timeline]');
  if (!timelineEl) return;

  const res = await getExhibitions();
  if (res.success && Array.isArray(res.data) && res.data.length > 0) {
    const exhibitions = res.data;
    timelineEl.innerHTML = '';

    exhibitions.forEach((ex, idx) => {
      const li = document.createElement('li');
      // Maintain animation classes and ensure visible state
      li.className = `timeline-item animate-on-scroll visible stagger-${(idx % 4) + 1}`;
      li.dataset.jsAnimate = '';

      const italicTitle = ex.title.includes('"')
        ? ex.title.replace(/"([^"]+)"/g, '<em>&ldquo;$1&rdquo;</em>')
        : `<em>${ex.title}</em>`;

      li.innerHTML = `
        <span class="year">${ex.year || ''}</span>
        <p class="title">${italicTitle}</p>
        <p class="description">${ex.description || ex.location || ''}</p>
      `;
      timelineEl.appendChild(li);
    });

    // Re-trigger scroll animations for dynamic timeline items
    initScrollAnimations();
  }
}

function initTicketCarouselControls() {
  const container = document.querySelector('.exh-carousel-container');
  const strip = document.getElementById('exh-ticket-strip');
  if (!strip) return;

  let isDown = false;
  let startX;
  let scrollLeft;
  let reelDirection = 1;
  const reelSpeed = 0.35; // Smooth ping-pong film reel auto-scroll
  let currentPos = strip.scrollLeft;

  function step() {
    // Live CSS hover check across container & strip
    const isHovered = (container && container.matches(':hover')) || strip.matches(':hover');

    if (!isHovered && !isDown) {
      const maxScroll = strip.scrollWidth - strip.clientWidth;
      if (maxScroll > 5) {
        currentPos += reelSpeed * reelDirection;
        if (currentPos >= maxScroll - 1) {
          currentPos = maxScroll - 1;
          reelDirection = -1;
        } else if (currentPos <= 0) {
          currentPos = 0;
          reelDirection = 1;
        }
        strip.scrollLeft = currentPos;
      }
    } else {
      // Synchronize position accumulator while hovering or dragging
      currentPos = strip.scrollLeft;
    }
    requestAnimationFrame(step);
  }
  requestAnimationFrame(step);

  // Mouse Drag horizontal scroll
  strip.addEventListener('mousedown', e => {
    isDown = true;
    strip.classList.add('grabbing');
    startX = e.pageX - strip.offsetLeft;
    scrollLeft = strip.scrollLeft;
  });

  strip.addEventListener('mouseleave', () => {
    isDown = false;
    strip.classList.remove('grabbing');
  });

  strip.addEventListener('mouseup', () => {
    isDown = false;
    strip.classList.remove('grabbing');
  });

  strip.addEventListener('mousemove', e => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - strip.offsetLeft;
    const walk = (x - startX) * 1.5;
    strip.scrollLeft = scrollLeft - walk;
    currentPos = strip.scrollLeft;
  });

  // Mouse Wheel horizontal scroll support
  strip.addEventListener('wheel', e => {
    if (e.deltaY !== 0) {
      strip.scrollLeft += e.deltaY * 1.2;
      currentPos = strip.scrollLeft;
      e.preventDefault();
    }
  }, { passive: false });
}

document.addEventListener('DOMContentLoaded', () => {
  initExhibitions();
  initTicketCarouselControls();
});
if (document.readyState !== 'loading') {
  initExhibitions();
  initTicketCarouselControls();
}

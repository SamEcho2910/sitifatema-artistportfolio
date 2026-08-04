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

document.addEventListener('DOMContentLoaded', initExhibitions);
if (document.readyState !== 'loading') {
  initExhibitions();
}

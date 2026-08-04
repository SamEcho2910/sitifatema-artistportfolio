/**
 * journals.js — Public Journals Page
 * Fetches published journals from /api/journals and renders
 * a card grid. Clicking a card opens an in-page lightbox overlay.
 */

import { getJournals } from '../api.js';
import { initScrollAnimations } from '../animations.js';

// ── Helpers ──────────────────────────────────────────────────────────────────

function formatDate(isoString) {
  if (!isoString) return '';
  const dateOnly = String(isoString).slice(0, 10);
  const parts = dateOnly.split('-').map(Number);
  if (parts.length < 3 || parts.some(isNaN)) return isoString;
  const [y, m, d] = parts;
  const dateObj = new Date(y, m - 1, d);
  return dateObj.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

function excerpt(text, maxLen = 200) {
  if (!text) return '';
  const plain = text.replace(/\s+/g, ' ').trim();
  return plain.length > maxLen ? plain.slice(0, maxLen).trimEnd() + '…' : plain;
}

function renderTags(tags) {
  if (!tags || !tags.length) return '';
  return tags.map(t => `<span class="journal-tag">${t}</span>`).join('');
}

// ── Card Rendering ───────────────────────────────────────────────────────────

function renderCard(journal, index) {
  const card = document.createElement('article');
  card.className = 'journal-card animate-on-scroll';
  card.dataset.jsAnimate = '';
  card.style.animationDelay = `${(index % 6) * 0.07}s`;
  card.setAttribute('role', 'button');
  card.setAttribute('tabindex', '0');
  card.setAttribute('aria-label', `Read journal: ${journal.title}`);

  const coverHtml = journal.coverImageUrl
    ? `<img src="${journal.coverImageUrl}" alt="${journal.title}" loading="lazy" />`
    : `<div class="journal-card__cover-placeholder" aria-hidden="true">🖌️</div>`;

  card.innerHTML = `
    <div class="journal-card__cover">${coverHtml}</div>
    <div class="journal-card__body">
      <div class="journal-card__meta">
        <span class="journal-card__date">${formatDate(journal.created_at)}</span>
        <div class="journal-card__tags">${renderTags(journal.tags)}</div>
      </div>
      <h3 class="journal-card__title">${journal.title}</h3>
      <p class="journal-card__excerpt">${excerpt(journal.body)}</p>
      <span class="journal-card__read-more" aria-hidden="true">
        Read entry
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </span>
    </div>
  `;

  card.addEventListener('click', () => openLightbox(journal));
  card.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLightbox(journal); }
  });

  return card;
}

// ── Lightbox ─────────────────────────────────────────────────────────────────

const lightbox    = document.getElementById('journal-lightbox');
const lbCover     = lightbox?.querySelector('[data-js-lightbox-cover]');
const lbMeta      = lightbox?.querySelector('[data-js-lightbox-meta]');
const lbTitle     = lightbox?.querySelector('[data-js-lightbox-title]');
const lbBody      = lightbox?.querySelector('[data-js-lightbox-body]');
const lbClose     = lightbox?.querySelector('[data-js-lightbox-close]');
const lbBackdrop  = lightbox?.querySelector('[data-js-lightbox-backdrop]');

let previouslyFocused = null;

function openLightbox(journal) {
  if (!lightbox) return;
  previouslyFocused = document.activeElement;

  // Cover
  if (lbCover) {
    lbCover.innerHTML = journal.coverImageUrl
      ? `<img src="${journal.coverImageUrl}" alt="${journal.title}" />`
      : `<div class="journal-lightbox__cover-placeholder" aria-hidden="true">🖌️</div>`;
  }

  // Meta
  if (lbMeta) {
    const tagHtml = renderTags(journal.tags);
    lbMeta.innerHTML = `
      <span class="journal-lightbox__date">${formatDate(journal.created_at)}</span>
      <div class="journal-card__tags">${tagHtml}</div>
    `;
  }

  // Title
  if (lbTitle) lbTitle.textContent = journal.title;

  // Body — convert newlines to paragraphs
  if (lbBody) {
    const paras = (journal.body || '').split(/\n{2,}/).map(p => p.trim()).filter(Boolean);
    lbBody.innerHTML = paras.length
      ? paras.map(p => `<p>${p.replace(/\n/g, '<br />')}</p>`).join('')
      : '<p><em>No content available.</em></p>';
  }

  // Open
  lightbox.classList.add('open');
  lightbox.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  lbClose?.focus();
}

function closeLightbox() {
  if (!lightbox) return;
  lightbox.classList.remove('open');
  lightbox.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  previouslyFocused?.focus();
}

// Close handlers
lbClose?.addEventListener('click', closeLightbox);
lbBackdrop?.addEventListener('click', closeLightbox);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && lightbox?.classList.contains('open')) closeLightbox();
});

// ── Main Init ────────────────────────────────────────────────────────────────

async function initJournals() {
  const root = document.querySelector('[data-js-journals-root]');
  if (!root) return;

  try {
    const res = await getJournals();

    if (!res.success || !Array.isArray(res.data)) {
      root.innerHTML = `
        <div class="journals-empty">
          <div class="journals-empty__icon">📖</div>
          <h2>No journals yet</h2>
          <p>The first entry is still brewing in the studio. Check back soon.</p>
        </div>`;
      return;
    }

    const journals = res.data;

    if (journals.length === 0) {
      root.innerHTML = `
        <div class="journals-empty">
          <div class="journals-empty__icon">📖</div>
          <h2>No journals yet</h2>
          <p>The first entry is still brewing in the studio. Check back soon.</p>
        </div>`;
      return;
    }

    const grid = document.createElement('div');
    grid.className = 'journals-grid';
    grid.setAttribute('aria-label', 'Journal entries');

    journals.forEach((journal, i) => {
      grid.appendChild(renderCard(journal, i));
    });

    root.innerHTML = '';
    root.appendChild(grid);
    initScrollAnimations();

  } catch {
    root.innerHTML = `
      <div class="journals-empty">
        <div class="journals-empty__icon">⚠️</div>
        <h2>Could not load journals</h2>
        <p>Please refresh the page or check back later.</p>
      </div>`;
  }
}

document.addEventListener('DOMContentLoaded', initJournals);
if (document.readyState !== 'loading') initJournals();

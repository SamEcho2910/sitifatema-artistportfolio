/**
 * admin/dashboard.js — Admin Dashboard Orchestrator
 * Handles Tab switching, Artworks, Series, Exhibitions, About Me, and Contact settings.
 */

import { 
  getArtworks, deleteArtwork, reorderArtworks,
  getSeriesList, createSeries, updateSeries, deleteSeries,
  getExhibitions, createExhibition, updateExhibition, deleteExhibition,
  getAllJournals, createJournal, updateJournal, deleteJournal,
  getSettings, updateSettings
} from '../api.js';
import { requireAuth } from './auth.js';
import { openModal, closeModal, bindModalSubmit } from './modal.js';
import { show } from './toast.js';

// ── State ────────────────────────────────────────────────────────────────────

let artworks = [];
let seriesList = [];
let exhibitions = [];
let journals = [];
let settings = {};
let currentView = 'grid'; // 'grid' | 'list'
let activeTab = 'artworks';

// ── Tab Switching ────────────────────────────────────────────────────────────

function bindTabs() {
  const tabButtons = document.querySelectorAll('.admin-tab-btn');
  const tabContents = document.querySelectorAll('.admin-tab-content');
  const breadcrumb = document.querySelector('[data-js-breadcrumb]');

  tabButtons.forEach(btn => {
    btn.addEventListener('click', async () => {
      const tabName = btn.dataset.tab;
      activeTab = tabName;

      // Update active tab buttons
      tabButtons.forEach(b => b.classList.toggle('active', b === btn));
      tabButtons.forEach(b => b.setAttribute('aria-selected', b === btn ? 'true' : 'false'));

      // Update active tab content panels
      tabContents.forEach(content => {
        const id = `tab-${tabName}`;
        content.classList.toggle('active', content.id === id);
      });

      // Update breadcrumb
      if (breadcrumb) {
        breadcrumb.textContent = btn.textContent + ' Dashboard';
      }

      // Load specific tab data dynamically
      if (tabName === 'artworks') {
        await loadArtworks();
      } else if (tabName === 'series') {
        await loadSeries();
      } else if (tabName === 'exhibitions') {
        await loadExhibitions();
      } else if (tabName === 'journals') {
        await loadJournals();
      } else if (tabName === 'about') {
        await loadAboutMeTab();
      } else if (tabName === 'contact') {
        await loadContactTab();
      }
    });
  });
}

// ── Render Artworks ──────────────────────────────────────────────────────────

function renderGalleryCard(art) {
  const card = document.createElement('div');
  card.className = 'admin-artwork-card';
  card.dataset.jsArtworkCard = art.id;
  card.innerHTML = `
    <img class="admin-artwork-card__img"
         src="${art.thumbnailUrl ?? art.imageUrl ?? '/img/placeholder.jpg'}"
         alt="${art.title ?? 'Artwork'}" loading="lazy">
    <div class="admin-artwork-card__body">
      <p class="admin-artwork-card__title">${art.title ?? 'Untitled'}</p>
      <p class="admin-artwork-card__meta">${art.year ?? ''} · ${art.medium ?? ''}</p>
    </div>
    <div class="admin-artwork-card__actions">
      <span class="admin-badge published">Active</span>
      <div style="display:flex;gap:0.4rem">
        <button class="admin-btn admin-btn-ghost admin-btn-icon" data-js-edit="${art.id}" aria-label="Edit ${art.title}">✎</button>
        <button class="admin-btn admin-btn-danger admin-btn-icon" data-js-delete="${art.id}" aria-label="Delete ${art.title}">✕</button>
      </div>
    </div>`;
  return card;
}

function renderListRow(art, index, total) {
  const tr = document.createElement('tr');
  tr.innerHTML = `
    <td><img src="${art.thumbnailUrl ?? art.imageUrl ?? '/img/placeholder.jpg'}"
             alt="${art.title}" style="width:48px;height:48px;object-fit:cover;border-radius:4px"></td>
    <td>${art.title ?? '—'}</td>
    <td>${art.category ?? '—'}</td>
    <td>${art.year ?? '—'}</td>
    <td><span class="admin-badge published">Active</span></td>
    <td>
      <div style="display:flex;gap:0.35rem;align-items:center">
        <button class="admin-btn admin-btn-ghost admin-btn-icon" data-js-reorder-up="${art.id}" ${index === 0 ? 'disabled' : ''} aria-label="Move up">↑</button>
        <button class="admin-btn admin-btn-ghost admin-btn-icon" data-js-reorder-down="${art.id}" ${index === total - 1 ? 'disabled' : ''} aria-label="Move down">↓</button>
        <button class="admin-btn admin-btn-ghost admin-btn-icon" data-js-edit="${art.id}" aria-label="Edit">✎</button>
        <button class="admin-btn admin-btn-danger admin-btn-icon" data-js-delete="${art.id}" aria-label="Delete">✕</button>
      </div>
    </td>`;
  return tr;
}

function renderGrid(container) {
  container.innerHTML = '';
  container.className = 'admin-artwork-grid';
  const frag = document.createDocumentFragment();
  artworks.forEach(art => frag.appendChild(renderGalleryCard(art)));
  container.appendChild(frag);
}

function renderList(container) {
  const table = document.createElement('table');
  table.className = 'admin-table';
  table.innerHTML = `
    <thead><tr>
      <th>Image</th><th>Title</th><th>Category</th><th>Year</th><th>Status</th><th>Actions</th>
    </tr></thead>`;
  const tbody = document.createElement('tbody');
  const frag = document.createDocumentFragment();
  artworks.forEach((art, i) => frag.appendChild(renderListRow(art, i, artworks.length)));
  tbody.appendChild(frag);
  table.appendChild(tbody);

  container.innerHTML = '';
  container.className = 'admin-table-wrapper';
  container.appendChild(table);
}

export function renderArtworks() {
  const container = document.querySelector('[data-js-artwork-container]');
  if (!container) return;
  currentView === 'grid' ? renderGrid(container) : renderList(container);
}

// ── Stats ─────────────────────────────────────────────────────────────────────

function updateStats() {
  const total = artworks.length;
  const cats = new Set(artworks.map(a => a.category).filter(Boolean)).size;
  const featured = artworks.filter(a => a.featured).length;

  const set = (sel, val) => {
    const el = document.querySelector(sel);
    if (el) el.textContent = val;
  };
  set('[data-js-stat-total]', total);
  set('[data-js-stat-categories]', cats);
  set('[data-js-stat-featured]', featured);
}

// ── Load Artworks ─────────────────────────────────────────────────────────────

export async function loadArtworks() {
  const container = document.querySelector('[data-js-artwork-container]');
  if (container) container.setAttribute('aria-busy', 'true');
  
  const { success, data, message } = await getArtworks();
  if (!success) { show(message ?? 'Failed to load artworks.', 'error'); return; }
  artworks = data ?? [];
  updateStats();
  renderArtworks();
}

// ── Delete Artworks ──────────────────────────────────────────────────────────

function confirmDelete(id) {
  const overlay = document.querySelector('[data-js-confirm-overlay]');
  const okBtn = document.querySelector('[data-js-confirm-ok]');
  if (!overlay || !okBtn) {
    if (!window.confirm('Delete this artwork?')) return;
    performDelete(id);
    return;
  }
  overlay.classList.add('open');
  okBtn.onclick = () => { overlay.classList.remove('open'); performDelete(id); };
  document.querySelector('[data-js-confirm-cancel]')
    ?.addEventListener('click', () => overlay.classList.remove('open'), { once: true });
}

async function performDelete(id) {
  const { success, message } = await deleteArtwork(id);
  if (!success) { show(message ?? 'Delete failed.', 'error'); return; }
  show('Artwork deleted.', 'success');
  artworks = artworks.filter(a => String(a.id) !== String(id));
  renderArtworks();
}

// ── Reorder Artworks ─────────────────────────────────────────────────────────

async function moveArtwork(id, direction) {
  const idx = artworks.findIndex(a => String(a.id) === String(id));
  const target = idx + direction;
  if (target < 0 || target >= artworks.length) return;

  [artworks[idx], artworks[target]] = [artworks[target], artworks[idx]];
  renderArtworks();

  const items = artworks.map((a, i) => ({ id: a.id, sort_order: i }));
  const { success, message } = await reorderArtworks(items);
  if (!success) show(message ?? 'Reorder failed.', 'error');
}

// ── Series Manager Tab ───────────────────────────────────────────────────────

async function loadSeries() {
  const container = document.querySelector('[data-js-series-container]');
  if (!container) return;

  container.innerHTML = '<div class="admin-loading-state"><p>Loading series...</p></div>';

  const res = await getSeriesList();
  if (!res.success) {
    show('Failed to load series.', 'error');
    return;
  }
  seriesList = res.data ?? [];
  renderSeries();
}

function renderSeries() {
  const container = document.querySelector('[data-js-series-container]');
  if (!container) return;

  container.innerHTML = '';
  if (seriesList.length === 0) {
    container.innerHTML = '<p style="color:var(--text-muted)">No series created yet.</p>';
    return;
  }

  const frag = document.createDocumentFragment();
  seriesList.forEach(s => {
    const item = document.createElement('div');
    item.className = 'admin-list-item';
    item.innerHTML = `
      <div class="admin-list-item__info">
        <h4>${s.title}</h4>
        <p>${s.concept || 'No concept statement provided.'}</p>
      </div>
      <div style="display:flex;gap:0.4rem">
        <button class="admin-btn admin-btn-ghost admin-btn-icon" data-js-series-edit="${s.id}">✎</button>
        <button class="admin-btn admin-btn-danger admin-btn-icon" data-js-series-delete="${s.id}">✕</button>
      </div>
    `;
    frag.appendChild(item);
  });
  container.appendChild(frag);
}

function bindSeriesEvents() {
  const container = document.querySelector('[data-js-series-container]');
  if (!container) return;

  container.addEventListener('click', async e => {
    const editId = e.target.closest('[data-js-series-edit]')?.dataset.jsSeriesEdit;
    const deleteId = e.target.closest('[data-js-series-delete]')?.dataset.jsSeriesDelete;

    if (editId) {
      const s = seriesList.find(item => String(item.id) === String(editId));
      openSeriesModal(s);
    }
    if (deleteId) {
      if (confirm('Delete this series? Artworks in this series will remain but be unassigned.')) {
        const res = await deleteSeries(deleteId);
        if (res.success) {
          show('Series deleted.', 'success');
          loadSeries();
        } else {
          show(res.message || 'Failed to delete series.', 'error');
        }
      }
    }
  });

  document.querySelector('[data-js-add-series]')?.addEventListener('click', () => {
    openSeriesModal(null);
  });

  // Series Form modal buttons
  const modal = document.querySelector('[data-js-series-modal-overlay]');
  const form = document.querySelector('[data-js-series-form]');
  
  document.querySelectorAll('[data-js-series-modal-close]').forEach(btn => {
    btn.addEventListener('click', () => modal.classList.remove('open'));
  });

  form?.addEventListener('submit', async event => {
    event.preventDefault();
    const editingId = form.dataset.editingId;
    const title = form.querySelector('[name="title"]').value;
    const concept = form.querySelector('[name="concept"]').value;

    const data = { title, concept };
    const res = editingId
      ? await updateSeries(editingId, data)
      : await createSeries(data);

    if (res.success) {
      show(editingId ? 'Series updated.' : 'Series created.', 'success');
      modal.classList.remove('open');
      loadSeries();
    } else {
      show(res.message || 'Failed to save series.', 'error');
    }
  });
}

function openSeriesModal(series = null) {
  const modal = document.querySelector('[data-js-series-modal-overlay]');
  const form = document.querySelector('[data-js-series-form]');
  const titleEl = document.querySelector('[data-js-series-modal-title]');

  if (!modal || !form) return;

  form.reset();
  form.dataset.editingId = series ? series.id : '';
  titleEl.textContent = series ? 'Edit Series' : 'Create Series';

  if (series) {
    form.querySelector('[name="title"]').value = series.title;
    form.querySelector('[name="concept"]').value = series.concept || '';
  }

  modal.classList.add('open');
}

// ── Exhibitions Manager Tab ──────────────────────────────────────────────────

async function loadExhibitions() {
  const container = document.querySelector('[data-js-exhibitions-container]');
  if (!container) return;

  container.innerHTML = '<div class="admin-loading-state"><p>Loading exhibitions...</p></div>';

  const res = await getExhibitions();
  if (!res.success) {
    show('Failed to load exhibitions.', 'error');
    return;
  }
  exhibitions = res.data ?? [];
  renderExhibitions();
}

function renderExhibitions() {
  const container = document.querySelector('[data-js-exhibitions-container]');
  if (!container) return;

  container.innerHTML = '';
  if (exhibitions.length === 0) {
    container.innerHTML = '<p style="color:var(--text-muted)">No exhibitions logged yet.</p>';
    return;
  }

  exhibitions.forEach(ex => {
    const item = document.createElement('div');
    item.className = 'admin-list-item';
    item.innerHTML = `
      <div class="admin-list-item__info">
        <h4>${ex.title} (${ex.year || ''})</h4>
        <p>${ex.type || ''} Exhibition · ${ex.location || ''} · <strong>${ex.status || ''}</strong></p>
        <p style="font-size:0.85rem; margin-top:0.25rem">${ex.description || ''}</p>
      </div>
      <div style="display:flex;gap:0.4rem">
        <button class="admin-btn admin-btn-ghost admin-btn-icon" data-js-exhibition-edit="${ex.id}">✎</button>
        <button class="admin-btn admin-btn-danger admin-btn-icon" data-js-exhibition-delete="${ex.id}">✕</button>
      </div>
    `;
    container.appendChild(item);
  });
}

function bindExhibitionEvents() {
  const container = document.querySelector('[data-js-exhibitions-container]');
  if (!container) return;

  container.addEventListener('click', async e => {
    const editId = e.target.closest('[data-js-exhibition-edit]')?.dataset.jsExhibitionEdit;
    const deleteId = e.target.closest('[data-js-exhibition-delete]')?.dataset.jsExhibitionDelete;

    if (editId) {
      const ex = exhibitions.find(item => String(item.id) === String(editId));
      openExhibitionModal(ex);
    }
    if (deleteId) {
      if (confirm('Delete this exhibition history entry?')) {
        const res = await deleteExhibition(deleteId);
        if (res.success) {
          show('Exhibition deleted.', 'success');
          loadExhibitions();
        } else {
          show(res.message || 'Failed to delete exhibition.', 'error');
        }
      }
    }
  });

  document.querySelector('[data-js-add-exhibition]')?.addEventListener('click', () => {
    openExhibitionModal(null);
  });

  const modal = document.querySelector('[data-js-exhibition-modal-overlay]');
  const form = document.querySelector('[data-js-exhibition-form]');

  document.querySelectorAll('[data-js-exhibition-modal-close]').forEach(btn => {
    btn.addEventListener('click', () => modal.classList.remove('open'));
  });

  form?.addEventListener('submit', async event => {
    event.preventDefault();
    const editingId = form.dataset.editingId;
    
    const title = form.querySelector('[name="title"]').value;
    const year = form.querySelector('[name="year"]').value;
    const type = form.querySelector('[name="type"]').value;
    const status = form.querySelector('[name="status"]').value;
    const location = form.querySelector('[name="location"]').value;
    const description = form.querySelector('[name="description"]').value;

    const data = { title, year, type, status, location, description };
    const res = editingId
      ? await updateExhibition(editingId, data)
      : await createExhibition(data);

    if (res.success) {
      show(editingId ? 'Exhibition updated.' : 'Exhibition created.', 'success');
      modal.classList.remove('open');
      loadExhibitions();
    } else {
      show(res.message || 'Failed to save exhibition.', 'error');
    }
  });
}

function openExhibitionModal(ex = null) {
  const modal = document.querySelector('[data-js-exhibition-modal-overlay]');
  const form = document.querySelector('[data-js-exhibition-form]');
  const titleEl = document.querySelector('[data-js-exhibition-modal-title]');

  if (!modal || !form) return;

  form.reset();
  form.dataset.editingId = ex ? ex.id : '';
  titleEl.textContent = ex ? 'Edit Exhibition' : 'Add Exhibition';

  if (ex) {
    form.querySelector('[name="title"]').value = ex.title;
    form.querySelector('[name="year"]').value = ex.year || '';
    form.querySelector('[name="type"]').value = ex.type || 'Solo';
    form.querySelector('[name="status"]').value = ex.status || 'Past';
    form.querySelector('[name="location"]').value = ex.location || '';
    form.querySelector('[name="description"]').value = ex.description || '';
  }

  modal.classList.add('open');
}

// ── Journals Tab ─────────────────────────────────────────────────────────────

async function loadJournals() {
  const container = document.querySelector('[data-js-journals-container]');
  if (!container) return;

  container.innerHTML = '<div class="admin-loading-state"><p>Loading journals...</p></div>';

  const res = await getAllJournals();
  if (res.success && Array.isArray(res.data)) {
    journals = res.data;
    renderJournals();
  } else {
    container.innerHTML = `<p class="admin-empty">${res.message || 'Failed to load journals.'}</p>`;
  }
}

function renderJournals() {
  const container = document.querySelector('[data-js-journals-container]');
  if (!container) return;

  if (journals.length === 0) {
    container.innerHTML = '<p class="admin-empty">No journal entries created yet.</p>';
    return;
  }

  container.innerHTML = '';
  journals.forEach(j => {
    const item = document.createElement('div');
    item.className = 'admin-list-item';

    const tagsHtml = (j.tags || []).map(t => `<span class="admin-badge">${t}</span>`).join(' ');
    const statusBadge = j.published
      ? '<span class="admin-badge published">Published</span>'
      : '<span class="admin-badge draft">Draft</span>';
    const dateStr = j.created_at ? new Date(j.created_at).toLocaleDateString() : '';

    item.innerHTML = `
      <div style="display:flex; gap:1rem; align-items:center;">
        ${j.coverImageUrl ? `<img src="${j.coverImageUrl}" alt="${j.title}" style="width:48px;height:48px;object-fit:cover;border-radius:4px" />` : ''}
        <div class="admin-list-item__info">
          <h4>${j.title} ${statusBadge}</h4>
          <p>${dateStr} ${tagsHtml ? '· ' + tagsHtml : ''}</p>
        </div>
      </div>
      <div style="display:flex; gap:0.5rem">
        <button class="admin-btn admin-btn-ghost" data-js-journal-edit="${j.id}">Edit</button>
        <button class="admin-btn admin-btn-danger" data-js-journal-delete="${j.id}">Delete</button>
      </div>
    `;
    container.appendChild(item);
  });
}

function bindJournalEvents() {
  const container = document.querySelector('[data-js-journals-container]');
  if (!container) return;

  container.addEventListener('click', async e => {
    const editId = e.target.closest('[data-js-journal-edit]')?.dataset.jsJournalEdit;
    const deleteId = e.target.closest('[data-js-journal-delete]')?.dataset.jsJournalDelete;

    if (editId) {
      const j = journals.find(item => String(item.id) === String(editId));
      openJournalModal(j);
    }
    if (deleteId) {
      if (confirm('Delete this journal entry?')) {
        const res = await deleteJournal(deleteId);
        if (res.success) {
          show('Journal entry deleted.', 'success');
          loadJournals();
        } else {
          show(res.message || 'Failed to delete journal entry.', 'error');
        }
      }
    }
  });

  document.querySelector('[data-js-add-journal]')?.addEventListener('click', () => {
    openJournalModal(null);
  });

  const modal = document.querySelector('[data-js-journal-modal-overlay]');
  const form = document.querySelector('[data-js-journal-form]');
  const fileInput = document.querySelector('#journal-cover-input');
  const preview = document.querySelector('[data-js-journal-image-preview]');

  if (fileInput && preview) {
    fileInput.addEventListener('change', () => {
      const file = fileInput.files?.[0];
      if (file) {
        preview.src = URL.createObjectURL(file);
        preview.hidden = false;
      }
    });
  }

  document.querySelectorAll('[data-js-journal-modal-close]').forEach(btn => {
    btn.addEventListener('click', () => modal.classList.remove('open'));
  });

  form?.addEventListener('submit', async event => {
    event.preventDefault();
    const editingId = form.dataset.editingId;
    const formData = new FormData(form);

    const res = editingId
      ? await updateJournal(editingId, formData)
      : await createJournal(formData);

    if (res.success) {
      show(editingId ? 'Journal updated.' : 'Journal created.', 'success');
      modal.classList.remove('open');
      loadJournals();
    } else {
      show(res.message || 'Failed to save journal.', 'error');
    }
  });
}

function openJournalModal(j = null) {
  const modal = document.querySelector('[data-js-journal-modal-overlay]');
  const form = document.querySelector('[data-js-journal-form]');
  const titleEl = document.querySelector('[data-js-journal-modal-title]');
  const preview = document.querySelector('[data-js-journal-image-preview]');

  if (!modal || !form) return;

  form.reset();
  form.dataset.editingId = j ? j.id : '';
  titleEl.textContent = j ? 'Edit Journal Entry' : 'Create Journal Entry';

  if (preview) {
    if (j && j.coverImageUrl) {
      preview.src = j.coverImageUrl;
      preview.hidden = false;
    } else {
      preview.hidden = true;
      preview.src = '';
    }
  }

  const dateInput = form.querySelector('[name="created_at"]');
  if (dateInput) {
    if (j && j.created_at) {
      dateInput.value = String(j.created_at).slice(0, 10);
    } else {
      const now = new Date();
      const yyyy = now.getFullYear();
      const mm = String(now.getMonth() + 1).padStart(2, '0');
      const dd = String(now.getDate()).padStart(2, '0');
      dateInput.value = `${yyyy}-${mm}-${dd}`;
    }
  }

  if (j) {
    form.querySelector('[name="title"]').value = j.title || '';
    form.querySelector('[name="tags"]').value = (j.tags || []).join(', ');
    form.querySelector('[name="published"]').value = j.published ? '1' : '0';
    form.querySelector('[name="body"]').value = j.body || '';
  }

  modal.classList.add('open');
}

// ── About Me Tab ─────────────────────────────────────────────────────────────

async function loadAboutMeTab() {
  const form = document.querySelector('[data-js-about-form]');
  if (!form) return;

  const res = await getSettings();
  if (res.success && res.data) {
    settings = res.data;
    form.querySelector('[name="about_biography"]').value = settings.about_biography || '';
    form.querySelector('[name="about_statement"]').value = settings.about_statement || '';
    
    const preview = document.querySelector('[data-js-about-image-preview]');
    if (preview) {
      if (settings.about_image) {
        preview.src = `/uploads/${settings.about_image}`;
        preview.hidden = false;
      } else {
        preview.hidden = true;
        preview.src = '';
      }
    }
  }
}

function bindAboutMeEvents() {
  const form = document.querySelector('[data-js-about-form]');
  const fileInput = document.querySelector('#about-portrait');
  const preview = document.querySelector('[data-js-about-image-preview]');

  if (fileInput && preview) {
    fileInput.addEventListener('change', () => {
      const file = fileInput.files?.[0];
      if (!file) return;
      preview.src = URL.createObjectURL(file);
      preview.hidden = false;
    });
  }

  form?.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    if (btn) { btn.disabled = true; btn.textContent = 'Saving...'; }

    const formData = new FormData(form);
    const res = await updateSettings(formData);

    if (btn) { btn.disabled = false; btn.textContent = 'Save About Me Details'; }

    if (res.success) {
      show('About Me details updated.', 'success');
      loadAboutMeTab();
    } else {
      show(res.message || 'Failed to update About Me details.', 'error');
    }
  });
}

// ── Contact Info Tab ─────────────────────────────────────────────────────────

async function loadContactTab() {
  const form = document.querySelector('[data-js-contact-info-form]');
  if (!form) return;

  const res = await getSettings();
  if (res.success && res.data) {
    settings = res.data;
    form.querySelector('[name="contact_email"]').value = settings.contact_email || '';
    form.querySelector('[name="contact_phone"]').value = settings.contact_phone || '';
    form.querySelector('[name="contact_instagram"]').value = settings.contact_instagram || '';
    form.querySelector('[name="contact_facebook"]').value = settings.contact_facebook || '';
  }
}

function bindContactEvents() {
  const form = document.querySelector('[data-js-contact-info-form]');
  form?.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    if (btn) { btn.disabled = true; btn.textContent = 'Saving...'; }

    const formData = new FormData(form);
    const res = await updateSettings(formData);

    if (btn) { btn.disabled = false; btn.textContent = 'Save Contact Info'; }

    if (res.success) {
      show('Contact details updated.', 'success');
      loadContactTab();
    } else {
      show(res.message || 'Failed to update contact details.', 'error');
    }
  });
}

// ── Event Delegation & Toolbar ───────────────────────────────────────────────

function bindContainerEvents() {
  const container = document.querySelector('[data-js-artwork-container]');
  if (!container) return;

  container.addEventListener('click', e => {
    const editId = e.target.closest('[data-js-edit]')?.dataset?.jsEdit;
    const deleteId = e.target.closest('[data-js-delete]')?.dataset?.jsDelete;
    const upId = e.target.closest('[data-js-reorder-up]')?.dataset?.jsReorderUp;
    const downId = e.target.closest('[data-js-reorder-down]')?.dataset?.jsReorderDown;

    if (editId) { const art = artworks.find(a => String(a.id) === editId); openModal(art); }
    if (deleteId) confirmDelete(deleteId);
    if (upId) moveArtwork(upId, -1);
    if (downId) moveArtwork(downId, +1);
  });
}

function bindToolbar() {
  document.querySelector('[data-js-add-artwork]')
    ?.addEventListener('click', () => openModal(null));

  document.querySelector('[data-js-view-grid]')
    ?.addEventListener('click', (e) => {
      currentView = 'grid';
      document.querySelector('[data-js-view-grid]').classList.add('active');
      document.querySelector('[data-js-view-list]').classList.remove('active');
      renderArtworks();
    });

  document.querySelector('[data-js-view-list]')
    ?.addEventListener('click', (e) => {
      currentView = 'list';
      document.querySelector('[data-js-view-list]').classList.add('active');
      document.querySelector('[data-js-view-grid]').classList.remove('active');
      renderArtworks();
    });

  document.querySelector('[data-js-logout]')
    ?.addEventListener('click', () => {
      localStorage.removeItem('token');
      window.location.replace('/admin/login.html');
    });
}

// ── Bootstrap ────────────────────────────────────────────────────────────────

async function init() {
  requireAuth();
  bindTabs();
  bindToolbar();
  bindContainerEvents();
  bindSeriesEvents();
  bindExhibitionEvents();
  bindJournalEvents();
  bindAboutMeEvents();
  bindContactEvents();
  bindModalSubmit(loadArtworks);
  await loadArtworks();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

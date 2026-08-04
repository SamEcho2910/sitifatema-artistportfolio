import { createArtwork, updateArtwork, getSeriesList, createSeries, getExhibitions } from '../api.js';
import { show } from './toast.js';

// ── Element refs (resolved lazily) ──────────────────────────────────────────

function els() {
  return {
    overlay:        document.querySelector('[data-js-modal-overlay]'),
    form:           document.querySelector('[data-js-artwork-form]'),
    title:          document.querySelector('[data-js-modal-title]'),
    preview:        document.querySelector('[data-js-image-preview]'),
    fileInput:      document.querySelector('[data-js-image-input]'),
    closeBtn:       document.querySelector('[data-js-modal-close]'),
    seriesSelect:   document.querySelector('[data-js-art-series-select]'),
    quickSeriesBtn: document.querySelector('#btn-quick-new-series'),
    categoryBtn:    document.querySelector('#btn-toggle-category-custom'),
    categoryWrap:   document.querySelector('#art-category-container'),
    exContainer:    document.querySelector('#art-exhibitions-container'),
    exHidden:       document.querySelector('#art-exhibitions-hidden'),
  };
}

// ── Exhibition History Multi-Select ───────────────────────────────────────

async function populateExhibitionsMultiSelect(container, existingVal = '') {
  if (!container) return;
  container.innerHTML = '<p style="font-size:0.85rem; color:var(--admin-text-muted)">Loading exhibitions...</p>';

  const selectedSet = new Set();
  if (existingVal) {
    try {
      const parsed = JSON.parse(existingVal);
      if (Array.isArray(parsed)) {
        parsed.forEach(v => selectedSet.add(String(v).trim()));
      } else {
        selectedSet.add(String(existingVal).trim());
      }
    } catch {
      existingVal.split(',').forEach(v => selectedSet.add(v.trim()));
    }
  }

  const res = await getExhibitions();
  if (!res.success || !res.data || res.data.length === 0) {
    container.innerHTML = '<p style="font-size:0.85rem; color:var(--admin-text-muted); margin:0">No exhibitions logged yet. Add them in the Exhibitions tab.</p>';
    return;
  }

  container.innerHTML = '';
  res.data.forEach(ex => {
    const labelStr = `${ex.title}${ex.year ? ' (' + ex.year + ')' : ''}`.trim();
    const isChecked = selectedSet.has(labelStr) || selectedSet.has(ex.title) || (existingVal && existingVal.includes(ex.title));

    const item = document.createElement('label');
    item.style.cssText = 'display:flex; align-items:center; gap:0.5rem; padding:0.4rem 0; cursor:pointer; font-size:0.88rem; color:var(--admin-text, #E8E8F0); border-bottom:1px solid rgba(255,255,255,0.04);';
    item.innerHTML = `
      <input type="checkbox" class="admin-checkbox art-exhibition-check" value="${labelStr}" ${isChecked ? 'checked' : ''} />
      <span><strong>${ex.title}</strong> ${ex.year ? '(' + ex.year + ')' : ''} ${ex.location ? '· ' + ex.location : ''}</span>
    `;
    container.appendChild(item);
  });
}

// ── Quick Series Creation ──────────────────────────────────────────────────

async function promptCreateSeries(selectEl) {
  const title = window.prompt('Enter title for the new series:');
  if (!title || !title.trim()) {
    if (selectEl) selectEl.value = '';
    return;
  }

  const res = await createSeries({ title: title.trim() });
  if (res.success && res.data) {
    show(`Series "${title.trim()}" created.`, 'success');
    await populateSeriesSelect(selectEl, res.data.id);
  } else {
    show(res.message || 'Failed to create series.', 'error');
    if (selectEl) selectEl.value = '';
  }
}

async function populateSeriesSelect(seriesSelect, autoSelectId = null) {
  if (!seriesSelect) return;
  seriesSelect.innerHTML = `
    <option value="">— General Collection —</option>
    <option value="__new_series__">+ Create New Series...</option>
  `;
  const seriesRes = await getSeriesList();
  if (seriesRes.success && seriesRes.data) {
    seriesRes.data.forEach(s => {
      const opt = document.createElement('option');
      opt.value = s.id;
      opt.textContent = s.title;
      if (autoSelectId && String(s.id) === String(autoSelectId)) {
        opt.selected = true;
      }
      seriesSelect.appendChild(opt);
    });
  }
  if (autoSelectId) seriesSelect.value = autoSelectId;
}

// ── Custom Category Toggle ──────────────────────────────────────────────────

function setupCategoryToggle(container, button, initialValue = '') {
  if (!container || !button) return;

  const defaultOptions = [
    { value: 'oil-on-canvas', text: 'Oil on Canvas' },
    { value: 'watercolor', text: 'Watercolor' },
    { value: 'mixed-medium', text: 'Mixed Medium' },
    { value: 'sculpture', text: 'Sculpture' },
  ];

  let isCustom = false;

  const renderSelect = (val = '') => {
    isCustom = false;
    button.textContent = '+ Add Custom';
    const optsHtml = defaultOptions.map(o => 
      `<option value="${o.value}" ${val === o.value ? 'selected' : ''}>${o.text}</option>`
    ).join('');

    container.innerHTML = `
      <select id="art-category" name="category" class="admin-select" data-js-art-category-select>
        <option value="">— Select category —</option>
        ${optsHtml}
        ${val && !defaultOptions.some(o => o.value === val) ? `<option value="${val}" selected>${val}</option>` : ''}
        <option value="__new_category__">+ Add Custom Category...</option>
      </select>
    `;

    const select = container.querySelector('select');
    select.addEventListener('change', () => {
      if (select.value === '__new_category__') {
        renderInput('');
      }
    });
  };

  const renderInput = (val = '') => {
    isCustom = true;
    button.textContent = '← Select list';
    container.innerHTML = `
      <input type="text" id="art-category" name="category" class="admin-input" placeholder="e.g. Acrylic on Wood" value="${val}" autofocus />
    `;
  };

  button.onclick = () => {
    if (isCustom) {
      renderSelect('');
    } else {
      renderInput('');
    }
  };

  if (initialValue && !defaultOptions.some(o => o.value === initialValue)) {
    renderSelect(initialValue);
  } else {
    renderSelect(initialValue);
  }
}

// ── Image preview ────────────────────────────────────────────────────────────

function bindImagePreview(fileInput, preview) {
  if (!fileInput || !preview) return;
  fileInput.addEventListener('change', () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    preview.src     = url;
    preview.hidden  = false;
  });
}

// ── Open modal ───────────────────────────────────────────────────────────────

export async function openModal(artwork = null) {
  const { overlay, form, title, preview, fileInput, closeBtn, seriesSelect, quickSeriesBtn, categoryBtn, categoryWrap, exContainer } = els();
  if (!overlay || !form) return;

  form.reset();
  if (preview) { preview.hidden = true; preview.src = ''; }

  // Dynamic series loading
  await populateSeriesSelect(seriesSelect, artwork?.series_id);

  if (seriesSelect) {
    seriesSelect.onchange = () => {
      if (seriesSelect.value === '__new_series__') {
        promptCreateSeries(seriesSelect);
      }
    };
  }

  if (quickSeriesBtn) {
    quickSeriesBtn.onclick = () => promptCreateSeries(seriesSelect);
  }

  // Setup category
  setupCategoryToggle(categoryWrap, categoryBtn, artwork?.category ?? '');

  // Setup exhibition history multi-select
  await populateExhibitionsMultiSelect(exContainer, artwork?.exhibition_history ?? '');

  title.textContent = artwork ? 'Edit Artwork' : 'Add Artwork';
  form.dataset.editingId = artwork?.id ?? '';

  if (artwork) {
    Object.entries(artwork).forEach(([key, val]) => {
      const field = form.querySelector(`[name="${key}"]`);
      if (field) {
        if (field.type === 'checkbox') {
          field.checked = !!val;
        } else {
          field.value = val ?? '';
        }
      }
    });
    if (artwork.imageUrl && preview) {
      preview.src    = artwork.imageUrl;
      preview.hidden = false;
    }
  }

  bindImagePreview(fileInput, preview);

  overlay.classList.add('open');
  overlay.setAttribute('aria-hidden', 'false');
  form.querySelector('input:not([type=hidden])')?.focus();

  // Close on overlay background click
  overlay.addEventListener('click', e => {
    if (e.target === overlay) closeModal();
  }, { once: true });

  // Close on Escape
  const onKey = e => { if (e.key === 'Escape') { closeModal(); document.removeEventListener('keydown', onKey); } };
  document.addEventListener('keydown', onKey);

  if (closeBtn) closeBtn.onclick = closeModal;
}

// ── Close modal ──────────────────────────────────────────────────────────────

export function closeModal() {
  const { overlay, form } = els();
  overlay?.classList.remove('open');
  overlay?.setAttribute('aria-hidden', 'true');
  form?.reset();
}

// ── Submit handler ───────────────────────────────────────────────────────────

export function bindModalSubmit(onSuccess) {
  const { form } = els();
  if (!form) return;

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const submitBtn = form.querySelector('[data-js-modal-submit]');
    const editingId = form.dataset.editingId;

    // Map dimensions input value to legacy size field for compatibility
    const dimVal = form.querySelector('[name="dimensions"]')?.value || '';
    const sizeInput = form.querySelector('[name="size"]');
    if (sizeInput) sizeInput.value = dimVal;

    const formData  = new FormData(form);
    const isFeatured = form.querySelector('[name="featured"]')?.checked;
    formData.set('featured', isFeatured ? '1' : '0');

    // Collect selected exhibition history
    const exChecks = form.querySelectorAll('.art-exhibition-check:checked');
    const selectedExhibits = Array.from(exChecks).map(c => c.value);
    formData.set('exhibition_history', JSON.stringify(selectedExhibits));

    if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Saving…'; }

    const { success, message } = editingId
      ? await updateArtwork(editingId, formData)
      : await createArtwork(formData);

    if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Save Artwork'; }

    if (!success) {
      show(message ?? 'Failed to save artwork.', 'error');
      return;
    }

    show(editingId ? 'Artwork updated.' : 'Artwork added.', 'success');
    closeModal();
    onSuccess?.();
  });
}


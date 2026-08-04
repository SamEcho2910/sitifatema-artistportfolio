const fs   = require('fs');
const path = require('path');
const db   = require('../database/schema');
const config = require('../config');

// ─── Helpers ──────────────────────────────────────────────────────────────────

function removeCoverFile(filename) {
  if (!filename) return;
  const filePath = path.join(config.UPLOAD_DIR, filename);
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
}

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function formatJournal(journal) {
  if (!journal) return null;
  const fname = journal.cover_image_filename;
  return {
    ...journal,
    published: journal.published === 1,
    coverImageUrl: fname ? `/uploads/${fname}` : null,
    tags: journal.tags ? journal.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
  };
}

function parseFields(body, file) {
  const published = body.published !== undefined
    ? (['1', 'true', 'on', 1].includes(body.published) ? 1 : 0)
    : undefined;

  let createdAtFormatted = undefined;
  const rawDate = body.created_at || body.date;
  if (rawDate && typeof rawDate === 'string' && rawDate.trim()) {
    const trimmed = rawDate.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
      createdAtFormatted = `${trimmed} 12:00:00`;
    } else {
      const d = new Date(trimmed);
      if (!isNaN(d.getTime())) {
        createdAtFormatted = d.toISOString().replace('T', ' ').slice(0, 19);
      }
    }
  }

  return {
    title:               body.title               || undefined,
    body:                body.body                ?? undefined,
    tags:                body.tags                || undefined,
    published,
    sort_order:          body.sort_order != null && body.sort_order !== ''
                           ? parseInt(body.sort_order, 10) : undefined,
    cover_image_filename: file ? file.filename    : undefined,
    created_at:          createdAtFormatted,
  };
}

// ─── Controller Functions ─────────────────────────────────────────────────────

function listPublished() {
  const rows = db.getPublishedJournals();
  return { status: 200, data: rows.map(formatJournal) };
}

function listAll() {
  const rows = db.getAllJournals();
  return { status: 200, data: rows.map(formatJournal) };
}

function getJournal(id) {
  const row = db.getJournalById(id);
  if (!row) return { status: 404, error: 'Journal not found' };
  return { status: 200, data: formatJournal(row) };
}

function createJournal(body, file) {
  const fields = parseFields(body, file);

  if (!fields.title) {
    if (file) removeCoverFile(file.filename);
    return { status: 400, error: 'Title is required' };
  }

  const all = db.getAllJournals();
  const slug = slugify(fields.title);

  const id = db.createJournal({
    title:               fields.title,
    slug:                slug || null,
    body:                fields.body                ?? null,
    cover_image_filename: fields.cover_image_filename ?? null,
    tags:                fields.tags                ?? null,
    published:           fields.published           ?? 0,
    sort_order:          fields.sort_order          ?? all.length + 1,
    created_at:          fields.created_at          ?? null,
  });

  return { status: 201, data: formatJournal(db.getJournalById(id)) };
}

function updateJournal(id, body, file) {
  const existing = db.getJournalById(id);
  if (!existing) {
    if (file) removeCoverFile(file.filename);
    return { status: 404, error: 'Journal not found' };
  }

  const fields = parseFields(body, file);
  const updates = Object.fromEntries(
    Object.entries(fields).filter(([, v]) => v !== undefined)
  );

  if (Object.keys(updates).length === 0) {
    if (file) removeCoverFile(file.filename);
    return { status: 400, error: 'No valid fields provided' };
  }

  // Regenerate slug if title changed
  if (updates.title && updates.title !== existing.title) {
    updates.slug = slugify(updates.title);
  }

  // Delete old cover if a new one was uploaded
  if (file && existing.cover_image_filename) {
    removeCoverFile(existing.cover_image_filename);
  }

  db.updateJournal(id, updates);
  return { status: 200, data: formatJournal(db.getJournalById(id)) };
}

function deleteJournal(id) {
  const existing = db.getJournalById(id);
  if (!existing) return { status: 404, error: 'Journal not found' };

  removeCoverFile(existing.cover_image_filename);
  db.deleteJournal(id);
  return { status: 200, data: { message: 'Journal deleted', id } };
}

module.exports = {
  listPublished,
  listAll,
  getJournal,
  createJournal,
  updateJournal,
  deleteJournal,
};

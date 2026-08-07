const fs = require('fs');
const path = require('path');
const db = require('../database/schema');
const config = require('../config');

let thumbsSetCache = null;
let thumbsCacheTime = 0;

function getThumbnailsSet() {
  const now = Date.now();
  if (!thumbsSetCache || now - thumbsCacheTime > 5000) {
    try {
      const thumbsDir = path.join(config.UPLOAD_DIR, 'thumbs');
      if (fs.existsSync(thumbsDir)) {
        thumbsSetCache = new Set(fs.readdirSync(thumbsDir));
      } else {
        thumbsSetCache = new Set();
      }
    } catch (_err) {
      thumbsSetCache = new Set();
    }
    thumbsCacheTime = now;
  }
  return thumbsSetCache;
}

function invalidateThumbCache() {
  thumbsSetCache = null;
}

function removeImageFile(filename) {
  if (!filename) return;
  invalidateThumbCache();
  const filePath = path.join(config.UPLOAD_DIR, filename);
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
}

function formatArtwork(artwork) {
  if (!artwork) return null;
  const fname = artwork.image_filename;
  const hasThumb = fname && getThumbnailsSet().has(fname);
  return {
    ...artwork,
    imageUrl: fname ? `/uploads/${fname}` : null,
    thumbnailUrl: fname ? (hasThumb ? `/uploads/thumbs/${fname}` : `/uploads/${fname}`) : null,
  };
}

function parseArtworkFields(body, file) {
  const cleanPrice = body.price != null && body.price !== ''
    ? (parseFloat(body.price.toString().replace(/[^0-9.]/g, '')) || 0)
    : undefined;

  const parsedFeatured = body.featured !== undefined
    ? (['1', 'true', 'on', 1].includes(body.featured) ? 1 : 0)
    : undefined;

  const parsedSeriesId = body.series_id !== undefined
    ? (body.series_id !== '' && body.series_id !== null ? parseInt(body.series_id, 10) : null)
    : undefined;

  return {
    title:              body.title              || undefined,
    medium:             body.medium             || undefined,
    size:               body.size               || undefined,
    year:               body.year               != null && body.year !== '' ? parseInt(body.year, 10) : undefined,
    price:              cleanPrice,
    description:        body.description        || undefined,
    category:           body.category           || undefined,
    image_filename:     file ? file.filename    : undefined,
    featured:           parsedFeatured,
    sort_order:         body.sort_order         != null && body.sort_order !== '' ? parseInt(body.sort_order, 10) : undefined,
    concept:            body.concept            || undefined,
    dimensions:         body.dimensions         || undefined,
    status:             body.status             || undefined,
    edition:            body.edition            || undefined,
    exhibition_history: body.exhibition_history || undefined,
    series_id:          parsedSeriesId,
  };
}

// ─── Controller Functions ─────────────────────────────────────────────────────

function listArtworks() {
  const artworks = db.getAllArtworks();
  return { status: 200, data: artworks.map(formatArtwork) };
}

function getArtwork(id) {
  const artwork = db.getArtworkById(id);
  if (!artwork) return { status: 404, error: 'Artwork not found' };
  return { status: 200, data: formatArtwork(artwork) };
}

function listByCategory(category) {
  if (!category) return { status: 400, error: 'Category parameter is required' };
  const artworks = db.getArtworksByCategory(category);
  return { status: 200, data: artworks.map(formatArtwork) };
}

function createArtwork(body, file) {
  const fields = parseArtworkFields(body, file);

  if (!fields.title) {
    if (file) removeImageFile(file.filename);
    return { status: 400, error: 'Title is required' };
  }

  // Default sort_order to end of list
  if (fields.sort_order === undefined || isNaN(fields.sort_order)) {
    const all = db.getAllArtworks();
    fields.sort_order = all.length + 1;
  }

  const id = db.createArtwork({
    title:              fields.title              ?? null,
    medium:             fields.medium             ?? null,
    size:               fields.size               ?? null,
    year:               fields.year               ?? null,
    price:              fields.price              ?? 0,
    description:        fields.description        ?? null,
    category:           fields.category           ?? null,
    image_filename:     fields.image_filename     ?? null,
    featured:           fields.featured           ?? 0,
    sort_order:         fields.sort_order,
    concept:            fields.concept            ?? null,
    dimensions:         fields.dimensions         ?? null,
    status:             fields.status             ?? null,
    edition:            fields.edition            ?? null,
    exhibition_history: fields.exhibition_history ?? null,
    series_id:          fields.series_id          ?? null,
  });

  const artwork = db.getArtworkById(id);
  return { status: 201, data: formatArtwork(artwork) };
}

function updateArtwork(id, body, file) {
  const existing = db.getArtworkById(id);
  if (!existing) {
    if (file) removeImageFile(file.filename);
    return { status: 404, error: 'Artwork not found' };
  }

  const fields = parseArtworkFields(body, file);

  // Remove undefined keys so we only update provided fields
  const updates = Object.fromEntries(
    Object.entries(fields).filter(([, v]) => v !== undefined)
  );

  if (Object.keys(updates).length === 0) {
    if (file) removeImageFile(file.filename);
    return { status: 400, error: 'No valid fields provided for update' };
  }

  // If a new image was uploaded, delete the old one
  if (file && existing.image_filename) {
    removeImageFile(existing.image_filename);
  }

  db.updateArtwork(id, updates);
  const updated = db.getArtworkById(id);
  return { status: 200, data: formatArtwork(updated) };
}

function deleteArtwork(id) {
  const existing = db.getArtworkById(id);
  if (!existing) return { status: 404, error: 'Artwork not found' };

  removeImageFile(existing.image_filename);
  db.deleteArtwork(id);

  return { status: 200, data: { message: 'Artwork deleted successfully', id } };
}

function reorderArtworks(items) {
  if (!Array.isArray(items) || items.length === 0) {
    return { status: 400, error: 'Expected an array of { id, sort_order }' };
  }

  const valid = items.every(
    item => Number.isInteger(item.id) && Number.isInteger(item.sort_order)
  );
  if (!valid) {
    return { status: 400, error: 'Each item must have integer id and sort_order' };
  }

  db.reorderArtworks(items);
  return { status: 200, data: { message: 'Artworks reordered successfully' } };
}

module.exports = {
  listArtworks,
  getArtwork,
  listByCategory,
  createArtwork,
  updateArtwork,
  deleteArtwork,
  reorderArtworks,
};

const { DatabaseSync } = require('node:sqlite');
const fs = require('fs');
const path = require('path');
const config = require('../config');

let db;

function getDb() {
  if (!db) {
    // Ensure the database directory exists
    const dbDir = path.dirname(config.DB_PATH);
    if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true });

    db = new DatabaseSync(config.DB_PATH);
    db.exec("PRAGMA journal_mode = WAL");
    db.exec("PRAGMA synchronous = NORMAL");
    db.exec("PRAGMA temp_store = MEMORY");
    db.exec("PRAGMA cache_size = -64000");
    db.exec("PRAGMA foreign_keys = ON");
  }
  return db;
}

// ─── Schema Initialization ────────────────────────────────────────────────────

function initializeSchema() {
  const db = getDb();
  
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      username   TEXT    NOT NULL UNIQUE,
      password   TEXT    NOT NULL,
      created_at TEXT    NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS settings (
      key   TEXT PRIMARY KEY,
      value TEXT
    );

    CREATE TABLE IF NOT EXISTS series (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      title      TEXT    NOT NULL,
      concept    TEXT,
      created_at TEXT    NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS exhibitions (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      title       TEXT    NOT NULL,
      year        INTEGER,
      location    TEXT,
      type        TEXT, -- e.g. Solo, Group
      status      TEXT, -- e.g. Current, Upcoming, Past
      description TEXT,
      created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // Create artworks table with new fields if not exists, or we will handle migration in update_db.js
  db.exec(`
    CREATE TABLE IF NOT EXISTS artworks (
      id                 INTEGER PRIMARY KEY AUTOINCREMENT,
      title              TEXT    NOT NULL,
      medium             TEXT,
      size               TEXT,
      year               INTEGER,
      price              REAL    DEFAULT 0,
      description        TEXT,
      category           TEXT,
      image_filename     TEXT,
      featured           INTEGER DEFAULT 0,
      sort_order         INTEGER DEFAULT 0,
      concept            TEXT,
      dimensions         TEXT,
      status             TEXT,
      edition            TEXT,
      exhibition_history TEXT,
      series_id          INTEGER,
      created_at         TEXT    NOT NULL DEFAULT (datetime('now')),
      updated_at         TEXT    NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (series_id) REFERENCES series(id) ON DELETE SET NULL
    );
  `);

  // Journals table
  db.exec(`
    CREATE TABLE IF NOT EXISTS journals (
      id                   INTEGER PRIMARY KEY AUTOINCREMENT,
      title                TEXT    NOT NULL,
      slug                 TEXT    UNIQUE,
      body                 TEXT,
      cover_image_filename TEXT,
      tags                 TEXT,
      published            INTEGER NOT NULL DEFAULT 0,
      sort_order           INTEGER NOT NULL DEFAULT 0,
      created_at           TEXT    NOT NULL DEFAULT (datetime('now')),
      updated_at           TEXT    NOT NULL DEFAULT (datetime('now'))
    );

    -- Performance Indexes
    CREATE INDEX IF NOT EXISTS idx_artworks_sort ON artworks(sort_order ASC, id ASC);
    CREATE INDEX IF NOT EXISTS idx_artworks_category ON artworks(category);
    CREATE INDEX IF NOT EXISTS idx_artworks_featured ON artworks(featured);
    CREATE INDEX IF NOT EXISTS idx_journals_published ON journals(published, sort_order ASC, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_journals_slug ON journals(slug);
  `);
}

// ─── User Queries ─────────────────────────────────────────────────────────────

function getUserByUsername(username) {
  return getDb()
    .prepare('SELECT * FROM users WHERE username = ?')
    .get(username);
}

// ─── Settings Queries ─────────────────────────────────────────────────────────

function getSetting(key) {
  const row = getDb()
    .prepare('SELECT value FROM settings WHERE key = ?')
    .get(key);
  return row ? row.value : null;
}

function setSetting(key, value) {
  return getDb()
    .prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)')
    .run(key, value);
}

function getAllSettings() {
  const rows = getDb()
    .prepare('SELECT * FROM settings')
    .all();
  const settings = {};
  for (const r of rows) {
    settings[r.key] = r.value;
  }
  return settings;
}

// ─── Series Queries ───────────────────────────────────────────────────────────

function getAllSeries() {
  return getDb()
    .prepare('SELECT * FROM series ORDER BY id DESC')
    .all();
}

function getSeriesById(id) {
  return getDb()
    .prepare('SELECT * FROM series WHERE id = ?')
    .get(id);
}

function createSeries(fields) {
  const result = getDb()
    .prepare('INSERT INTO series (title, concept) VALUES (:title, :concept)')
    .run(fields);
  return result.lastInsertRowid;
}

function updateSeries(id, fields) {
  return getDb()
    .prepare('UPDATE series SET title = :title, concept = :concept WHERE id = :id')
    .run({ ...fields, id });
}

function deleteSeries(id) {
  return getDb()
    .prepare('DELETE FROM series WHERE id = ?')
    .run(id);
}

// ─── Exhibition Queries ───────────────────────────────────────────────────────

function getAllExhibitions() {
  return getDb()
    .prepare('SELECT * FROM exhibitions ORDER BY year DESC, id DESC')
    .all();
}

function getExhibitionById(id) {
  return getDb()
    .prepare('SELECT * FROM exhibitions WHERE id = ?')
    .get(id);
}

function createExhibition(fields) {
  const result = getDb().prepare(`
    INSERT INTO exhibitions (title, year, location, type, status, description)
    VALUES (:title, :year, :location, :type, :status, :description)
  `).run(fields);
  return result.lastInsertRowid;
}

function updateExhibition(id, fields) {
  return getDb().prepare(`
    UPDATE exhibitions 
    SET title = :title, year = :year, location = :location, type = :type, status = :status, description = :description 
    WHERE id = :id
  `).run({ ...fields, id });
}

function deleteExhibition(id) {
  return getDb()
    .prepare('DELETE FROM exhibitions WHERE id = ?')
    .run(id);
}

function getUserById(id) {
  return getDb()
    .prepare('SELECT id, username, created_at FROM users WHERE id = ?')
    .get(id);
}

function createUser(username, hashedPassword) {
  const result = getDb()
    .prepare('INSERT INTO users (username, password) VALUES (?, ?)')
    .run(username, hashedPassword);
  return result.lastInsertRowid;
}

function updateUserPassword(id, hashedPassword) {
  return getDb()
    .prepare('UPDATE users SET password = ? WHERE id = ?')
    .run(hashedPassword, id);
}

function countUsers() {
  return getDb()
    .prepare('SELECT COUNT(*) as count FROM users')
    .get().count;
}

// ─── Artwork Queries ──────────────────────────────────────────────────────────

function getAllArtworks() {
  return getDb()
    .prepare('SELECT * FROM artworks ORDER BY sort_order ASC, id ASC')
    .all();
}

function getArtworkById(id) {
  return getDb()
    .prepare('SELECT * FROM artworks WHERE id = ?')
    .get(id);
}

function getArtworksByCategory(category) {
  return getDb()
    .prepare('SELECT * FROM artworks WHERE category = ? ORDER BY sort_order ASC, id ASC')
    .all(category);
}

function createArtwork(fields) {
  const result = getDb().prepare(`
    INSERT INTO artworks
      (title, medium, size, year, price, description, category, image_filename, featured, sort_order, concept, dimensions, status, edition, exhibition_history, series_id)
    VALUES
      (:title, :medium, :size, :year, :price, :description, :category, :image_filename, :featured, :sort_order, :concept, :dimensions, :status, :edition, :exhibition_history, :series_id)
  `).run({
    title: fields.title,
    medium: fields.medium ?? null,
    size: fields.size ?? null,
    year: fields.year ?? null,
    price: fields.price ?? 0,
    description: fields.description ?? null,
    category: fields.category ?? null,
    image_filename: fields.image_filename ?? null,
    featured: fields.featured ?? 0,
    sort_order: fields.sort_order ?? 0,
    concept: fields.concept ?? null,
    dimensions: fields.dimensions ?? null,
    status: fields.status ?? null,
    edition: fields.edition ?? null,
    exhibition_history: fields.exhibition_history ?? null,
    series_id: fields.series_id ?? null
  });
  return result.lastInsertRowid;
}

function updateArtwork(id, fields) {
  const allowed = ['title', 'medium', 'size', 'year', 'price', 'description',
                   'category', 'image_filename', 'featured', 'sort_order',
                   'concept', 'dimensions', 'status', 'edition', 'exhibition_history', 'series_id'];

  const updates = Object.keys(fields)
    .filter(k => allowed.includes(k))
    .map(k => `${k} = :${k}`)
    .join(', ');

  if (!updates) return null;

  return getDb()
    .prepare(`UPDATE artworks SET ${updates}, updated_at = datetime('now') WHERE id = :id`)
    .run({ ...fields, id });
}

function deleteArtwork(id) {
  return getDb()
    .prepare('DELETE FROM artworks WHERE id = ?')
    .run(id);
}

// Reorder helper
function reorderArtworks(items) {
  const db = getDb();
  const stmt = db.prepare(
    "UPDATE artworks SET sort_order = :sort_order, updated_at = datetime('now') WHERE id = :id"
  );
  db.exec('BEGIN');
  try {
    for (const item of items) {
      stmt.run({ sort_order: item.sort_order, id: item.id });
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

function countArtworks() {
  return getDb()
    .prepare('SELECT COUNT(*) as count FROM artworks')
    .get().count;
}

// ─── Journal Queries ──────────────────────────────────────────────────────────

function getAllJournals() {
  return getDb()
    .prepare('SELECT * FROM journals ORDER BY sort_order ASC, created_at DESC')
    .all();
}

function getPublishedJournals() {
  return getDb()
    .prepare('SELECT * FROM journals WHERE published = 1 ORDER BY sort_order ASC, created_at DESC')
    .all();
}

function getJournalById(id) {
  return getDb()
    .prepare('SELECT * FROM journals WHERE id = ?')
    .get(id);
}

function createJournal(fields) {
  const result = getDb().prepare(`
    INSERT INTO journals (title, slug, body, cover_image_filename, tags, published, sort_order, created_at)
    VALUES (:title, :slug, :body, :cover_image_filename, :tags, :published, :sort_order, COALESCE(:created_at, datetime('now')))
  `).run({
    ...fields,
    created_at: fields.created_at || null,
  });
  return result.lastInsertRowid;
}

function updateJournal(id, fields) {
  const allowed = ['title', 'slug', 'body', 'cover_image_filename', 'tags', 'published', 'sort_order', 'created_at'];
  const updates = Object.keys(fields)
    .filter(k => allowed.includes(k))
    .map(k => `${k} = :${k}`)
    .join(', ');
  if (!updates) return null;
  return getDb()
    .prepare(`UPDATE journals SET ${updates}, updated_at = datetime('now') WHERE id = :id`)
    .run({ ...fields, id });
}

function deleteJournal(id) {
  return getDb()
    .prepare('DELETE FROM journals WHERE id = ?')
    .run(id);
}

function countJournals() {
  return getDb()
    .prepare('SELECT COUNT(*) as count FROM journals')
    .get().count;
}

function countPublishedJournals() {
  return getDb()
    .prepare('SELECT COUNT(*) as count FROM journals WHERE published = 1')
    .get().count;
}

module.exports = {
  initializeSchema,
  // users
  getUserByUsername,
  getUserById,
  createUser,
  updateUserPassword,
  countUsers,
  // settings
  getSetting,
  setSetting,
  getAllSettings,
  // series
  getAllSeries,
  getSeriesById,
  createSeries,
  updateSeries,
  deleteSeries,
  // exhibitions
  getAllExhibitions,
  getExhibitionById,
  createExhibition,
  updateExhibition,
  deleteExhibition,
  // artworks
  getAllArtworks,
  getArtworkById,
  getArtworksByCategory,
  createArtwork,
  updateArtwork,
  deleteArtwork,
  reorderArtworks,
  countArtworks,
  // journals
  getAllJournals,
  getPublishedJournals,
  getJournalById,
  createJournal,
  updateJournal,
  deleteJournal,
  countJournals,
  countPublishedJournals,
};

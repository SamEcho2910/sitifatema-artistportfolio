const { Router } = require('express');
const db = require('../database/schema');
const { authenticateToken } = require('../middleware/auth.middleware');

const router = Router();

// GET /api/series - list all series
router.get('/', (req, res) => {
  try {
    const series = db.getAllSeries();
    return res.json(series);
  } catch (err) {
    console.error('Error fetching series:', err);
    return res.status(500).json({ error: 'Failed to fetch series' });
  }
});

// GET /api/series/:id - get single series
router.get('/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid series id' });
    const s = db.getSeriesById(id);
    if (!s) return res.status(404).json({ error: 'Series not found' });
    return res.json(s);
  } catch (err) {
    console.error('Error fetching series by id:', err);
    return res.status(500).json({ error: 'Failed to fetch series' });
  }
});

// POST /api/series - create series
router.post('/', authenticateToken, (req, res) => {
  try {
    const { title, concept } = req.body;
    if (!title) return res.status(400).json({ error: 'Title is required' });
    const id = db.createSeries({ title, concept });
    const s = db.getSeriesById(id);
    return res.status(201).json(s);
  } catch (err) {
    console.error('Error creating series:', err);
    return res.status(500).json({ error: 'Failed to create series' });
  }
});

// PUT /api/series/:id - update series
router.put('/:id', authenticateToken, (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid series id' });
    const { title, concept } = req.body;
    if (!title) return res.status(400).json({ error: 'Title is required' });
    db.updateSeries(id, { title, concept });
    const s = db.getSeriesById(id);
    return res.json(s);
  } catch (err) {
    console.error('Error updating series:', err);
    return res.status(500).json({ error: 'Failed to update series' });
  }
});

// DELETE /api/series/:id - delete series
router.delete('/:id', authenticateToken, (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid series id' });
    db.deleteSeries(id);
    return res.json({ message: 'Series deleted successfully', id });
  } catch (err) {
    console.error('Error deleting series:', err);
    return res.status(500).json({ error: 'Failed to delete series' });
  }
});

module.exports = router;

const { Router } = require('express');
const db = require('../database/schema');
const { authenticateToken } = require('../middleware/auth.middleware');

const router = Router();

// GET /api/exhibitions - list all exhibitions
router.get('/', (req, res) => {
  try {
    const exhibitions = db.getAllExhibitions();
    return res.json(exhibitions);
  } catch (err) {
    console.error('Error fetching exhibitions:', err);
    return res.status(500).json({ error: 'Failed to fetch exhibitions' });
  }
});

// GET /api/exhibitions/:id - get single exhibition
router.get('/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid exhibition id' });
    const e = db.getExhibitionById(id);
    if (!e) return res.status(404).json({ error: 'Exhibition not found' });
    return res.json(e);
  } catch (err) {
    console.error('Error fetching exhibition by id:', err);
    return res.status(500).json({ error: 'Failed to fetch exhibition' });
  }
});

// POST /api/exhibitions - create exhibition
router.post('/', authenticateToken, (req, res) => {
  try {
    const { title, year, location, type, status, description } = req.body;
    if (!title) return res.status(400).json({ error: 'Title is required' });
    const id = db.createExhibition({
      title,
      year: year ? parseInt(year, 10) : null,
      location: location || null,
      type: type || null,
      status: status || null,
      description: description || null
    });
    const e = db.getExhibitionById(id);
    return res.status(201).json(e);
  } catch (err) {
    console.error('Error creating exhibition:', err);
    return res.status(500).json({ error: 'Failed to create exhibition' });
  }
});

// PUT /api/exhibitions/:id - update exhibition
router.put('/:id', authenticateToken, (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid exhibition id' });
    
    const { title, year, location, type, status, description } = req.body;
    if (!title) return res.status(400).json({ error: 'Title is required' });

    db.updateExhibition(id, {
      title,
      year: year ? parseInt(year, 10) : null,
      location: location || null,
      type: type || null,
      status: status || null,
      description: description || null
    });
    const e = db.getExhibitionById(id);
    return res.json(e);
  } catch (err) {
    console.error('Error updating exhibition:', err);
    return res.status(500).json({ error: 'Failed to update exhibition' });
  }
});

// DELETE /api/exhibitions/:id - delete exhibition
router.delete('/:id', authenticateToken, (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid exhibition id' });
    db.deleteExhibition(id);
    return res.json({ message: 'Exhibition deleted successfully', id });
  } catch (err) {
    console.error('Error deleting exhibition:', err);
    return res.status(500).json({ error: 'Failed to delete exhibition' });
  }
});

module.exports = router;

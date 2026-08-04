const { Router } = require('express');
const artworksController = require('../controllers/artworks.controller');
const { authenticateToken } = require('../middleware/auth.middleware');
const { upload, handleUploadError } = require('../middleware/upload.middleware');

const router = Router();

// Helper: send controller result as HTTP response
function send(res, result) {
  if (result.error) {
    return res.status(result.status).json({ error: result.error });
  }
  return res.status(result.status).json(result.data);
}

// ─── Public Routes ────────────────────────────────────────────────────────────

// GET /api/artworks — list all, ordered by sort_order
router.get('/', (req, res) => {
  const result = artworksController.listArtworks();
  send(res, result);
});

// GET /api/artworks/category/:cat — filter by category
// NOTE: must be declared BEFORE /:id to avoid "category" being matched as an id
router.get('/category/:cat', (req, res) => {
  const result = artworksController.listByCategory(req.params.cat);
  send(res, result);
});

// GET /api/artworks/:id — single artwork
router.get('/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) return res.status(400).json({ error: 'Invalid artwork id' });
  const result = artworksController.getArtwork(id);
  send(res, result);
});

// ─── Protected Routes (JWT Required) ─────────────────────────────────────────

// PUT /api/artworks/reorder — bulk reorder
// NOTE: must be before /:id to avoid "reorder" being matched as an id
router.put('/reorder', authenticateToken, (req, res) => {
  const result = artworksController.reorderArtworks(req.body);
  send(res, result);
});

// POST /api/artworks — create with optional image upload
router.post(
  '/',
  authenticateToken,
  upload.single('image'),
  handleUploadError,
  (req, res) => {
    const result = artworksController.createArtwork(req.body, req.file);
    send(res, result);
  }
);

// PUT /api/artworks/:id — update with optional image upload
router.put(
  '/:id',
  authenticateToken,
  upload.single('image'),
  handleUploadError,
  (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid artwork id' });
    const result = artworksController.updateArtwork(id, req.body, req.file);
    send(res, result);
  }
);

// DELETE /api/artworks/:id — delete artwork + image file
router.delete('/:id', authenticateToken, (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) return res.status(400).json({ error: 'Invalid artwork id' });
  const result = artworksController.deleteArtwork(id);
  send(res, result);
});

module.exports = router;

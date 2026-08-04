const { Router } = require('express');
const journalsController = require('../controllers/journals.controller');
const { authenticateToken } = require('../middleware/auth.middleware');
const { upload, handleUploadError } = require('../middleware/upload.middleware');

const router = Router();

function send(res, result) {
  if (result.error) return res.status(result.status).json({ error: result.error });
  return res.status(result.status).json(result.data);
}

// ─── Public Routes ────────────────────────────────────────────────────────────

// GET /api/journals — published journals only
router.get('/', (req, res) => {
  send(res, journalsController.listPublished());
});

// GET /api/journals/all — all journals including drafts (admin)
router.get('/all', authenticateToken, (req, res) => {
  send(res, journalsController.listAll());
});

// GET /api/journals/:id — single journal (public — used for lightbox detail)
router.get('/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) return res.status(400).json({ error: 'Invalid journal id' });
  send(res, journalsController.getJournal(id));
});

// ─── Protected Routes ─────────────────────────────────────────────────────────

// POST /api/journals
router.post(
  '/',
  authenticateToken,
  upload.single('cover_image'),
  handleUploadError,
  (req, res) => {
    send(res, journalsController.createJournal(req.body, req.file));
  }
);

// PUT /api/journals/:id
router.put(
  '/:id',
  authenticateToken,
  upload.single('cover_image'),
  handleUploadError,
  (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid journal id' });
    send(res, journalsController.updateJournal(id, req.body, req.file));
  }
);

// DELETE /api/journals/:id
router.delete('/:id', authenticateToken, (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) return res.status(400).json({ error: 'Invalid journal id' });
  send(res, journalsController.deleteJournal(id));
});

module.exports = router;

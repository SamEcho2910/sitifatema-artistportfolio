const { Router } = require('express');
const db = require('../database/schema');
const { authenticateToken } = require('../middleware/auth.middleware');
const { upload, handleUploadError } = require('../middleware/upload.middleware');

const router = Router();

// GET /api/settings - retrieve all settings
router.get('/', (req, res) => {
  try {
    const settings = db.getAllSettings();
    return res.json(settings);
  } catch (err) {
    console.error('Error fetching settings:', err);
    return res.status(500).json({ error: 'Failed to fetch settings' });
  }
});

// PUT /api/settings - update settings
router.put('/', authenticateToken, upload.single('about_image'), handleUploadError, (req, res) => {
  try {
    const fields = req.body;
    
    // Save text fields
    for (const [key, val] of Object.entries(fields)) {
      db.setSetting(key, val);
    }

    // Save image if uploaded
    if (req.file) {
      db.setSetting('about_image', req.file.filename);
    }

    const updated = db.getAllSettings();
    return res.json(updated);
  } catch (err) {
    console.error('Error updating settings:', err);
    return res.status(500).json({ error: 'Failed to update settings' });
  }
});

module.exports = router;

const { Router } = require('express');
const authController = require('../controllers/auth.controller');
const { authenticateToken } = require('../middleware/auth.middleware');

const router = Router();

// Helper: send controller result as HTTP response
function send(res, result) {
  if (result.error) {
    return res.status(result.status).json({ error: result.error });
  }
  return res.status(result.status).json(result.data);
}

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const result = await authController.login(username, password);
  send(res, result);
});

// PUT /api/auth/change-password  (JWT required)
router.put('/change-password', authenticateToken, async (req, res) => {
  const { oldPassword, newPassword } = req.body;
  const result = await authController.changePassword(req.user.id, oldPassword, newPassword);
  send(res, result);
});

module.exports = router;

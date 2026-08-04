const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../database/schema');
const config = require('../config');

/**
 * POST /api/auth/login
 * Body: { username, password }
 * Returns: { status, data: { token, user } } | { status, error }
 */
async function login(username, password) {
  if (!username || !password) {
    return { status: 400, error: 'Username and password are required' };
  }

  const user = db.getUserByUsername(username);
  if (!user) {
    return { status: 401, error: 'Invalid credentials' };
  }

  const passwordMatch = await bcrypt.compare(password, user.password);
  if (!passwordMatch) {
    return { status: 401, error: 'Invalid credentials' };
  }

  const payload = { id: user.id, username: user.username };
  const token = jwt.sign(payload, config.JWT_SECRET, { expiresIn: config.JWT_EXPIRES_IN });

  return {
    status: 200,
    data: {
      token,
      user: { id: user.id, username: user.username, created_at: user.created_at },
    },
  };
}

/**
 * PUT /api/auth/change-password
 * Body: { oldPassword, newPassword }
 * Caller: req.user.id (from JWT middleware)
 * Returns: { status, data } | { status, error }
 */
async function changePassword(userId, oldPassword, newPassword) {
  if (!oldPassword || !newPassword) {
    return { status: 400, error: 'Old password and new password are required' };
  }

  if (newPassword.length < 6) {
    return { status: 400, error: 'New password must be at least 6 characters' };
  }

  const user = db.getUserById(userId);
  if (!user) {
    return { status: 404, error: 'User not found' };
  }

  // getUserById excludes password — fetch full record via username
  const fullUser = db.getUserByUsername(user.username);
  const passwordMatch = await bcrypt.compare(oldPassword, fullUser.password);
  if (!passwordMatch) {
    return { status: 401, error: 'Old password is incorrect' };
  }

  const hashed = await bcrypt.hash(newPassword, 12);
  db.updateUserPassword(userId, hashed);

  return { status: 200, data: { message: 'Password changed successfully' } };
}

module.exports = { login, changePassword };

require('dotenv').config();
const path = require('path');

const config = {
  PORT: process.env.PORT || 3002,
  HOST: process.env.HOST || '0.0.0.0',

  JWT_SECRET: process.env.JWT_SECRET || 'siti-fatima-portfolio-secret-key-change-in-production',
  JWT_EXPIRES_IN: '24h',

  UPLOAD_DIR: path.join(__dirname, 'uploads'),

  DB_PATH: process.env.DB_PATH || path.join(__dirname, 'database', 'portfolio.db'),

  CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:3000',

  ALLOWED_MIME_TYPES: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
  MAX_FILE_SIZE_BYTES: 10 * 1024 * 1024, // 10 MB
};

module.exports = config;

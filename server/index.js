require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const os = require('os');

const compression = require('compression');

const config = require('./config');
const { initializeSchema } = require('./database/schema');
const { seed } = require('./database/seed');
const authRoutes = require('./routes/auth.routes');
const artworksRoutes = require('./routes/artworks.routes');
const settingsRoutes = require('./routes/settings.routes');
const seriesRoutes = require('./routes/series.routes');
const exhibitionsRoutes = require('./routes/exhibitions.routes');
const journalsRoutes = require('./routes/journals.routes');

const app = express();
app.set('trust proxy', 1);

// Enable HTTP response Gzip/Brotli compression
app.use(compression());

function getLocalIpAddresses() {
  const interfaces = os.networkInterfaces();
  const addresses = [];
  for (const name of Object.keys(interfaces)) {
    for (const net of interfaces[name]) {
      if (net.family === 'IPv4' && !net.internal) {
        addresses.push(net.address);
      }
    }
  }
  return addresses;
}

// ─── Global Middleware ────────────────────────────────────────────────────────

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded images with aggressive caching (1 year, immutable)
const imageCacheOptions = { maxAge: '365d', immutable: true, etag: true };
app.use('/uploads/thumbs', express.static(path.join(config.UPLOAD_DIR, 'thumbs'), imageCacheOptions));
app.use('/uploads', express.static(config.UPLOAD_DIR, imageCacheOptions));

// Prevent API response caching
app.use('/api', (_req, res, next) => {
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  next();
});

// ─── Routes ───────────────────────────────────────────────────────────────────

app.use('/api/auth', authRoutes);
app.use('/api/artworks', artworksRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/series', seriesRoutes);
app.use('/api/exhibitions', exhibitionsRoutes);
app.use('/api/journals', journalsRoutes);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Contact form submission POST endpoint
app.post('/api/contact', (req, res) => {
  const { name, email, message } = req.body;
  console.log(`[Contact Form Submission] From: ${name} (${email}) - Message: ${message}`);
  res.json({ success: true, message: 'Message received successfully.' });
});

// Serve static frontend files with moderate caching
app.use(express.static(path.join(__dirname, '../public'), {
  maxAge: '1h',
  etag: true,
}));

// 404 fallback
app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Global error handler
app.use((err, _req, res, _next) => {
  console.error('[ERROR]', err);
  res.status(500).json({ error: 'Internal server error' });
});

// ─── Bootstrap ────────────────────────────────────────────────────────────────

async function bootstrap() {
  try {
    initializeSchema();
    console.log('[db] Schema initialized.');

    await seed();

    app.listen(config.PORT, config.HOST, () => {
      console.log(`\n==================================================`);
      console.log(`  Siti Fatima Website is live`);
      console.log(`--------------------------------------------------`);
      console.log(`  Host:         ${config.HOST}:${config.PORT}`);
      console.log(`  Website:      http://localhost:${config.PORT}`);
      console.log(`  Admin Panel:  http://localhost:${config.PORT}/admin/login.html`);
      console.log(`  API Endpoint: http://localhost:${config.PORT}/api`);
      console.log(`==================================================\n`);
    });
  } catch (err) {
    console.error('[FATAL] Failed to start server:', err);
    process.exit(1);
  }
}

bootstrap();

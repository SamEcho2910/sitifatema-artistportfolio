/**
 * scripts/optimize-images.js
 * 
 * Optimizes artwork images to WebP for fast web delivery while preserving quality.
 * 
 * What it does:
 * 1. Reads from server/uploads/originals/ (backed-up source files)
 * 2. Creates optimized full-size WebP (max 1920px, quality 90) in server/uploads/
 * 3. Creates gallery thumbnails WebP (max 800px, quality 85) in server/uploads/thumbs/
 * 
 * WebP advantages over JPEG:
 *   - 30-40% smaller at same visual quality
 *   - Supports transparency (if needed)
 *   - Supported by ALL modern browsers (Chrome, Firefox, Safari 14+, Edge)
 * 
 * Usage:  node scripts/optimize-images.js
 */

const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

// ── Config ──────────────────────────────────────────────────────────────────
const UPLOADS_DIR   = path.join(__dirname, '..', 'server', 'uploads');
const ORIGINALS_DIR = path.join(UPLOADS_DIR, 'originals');
const THUMBS_DIR    = path.join(UPLOADS_DIR, 'thumbs');

const FULL_MAX_WIDTH   = 1920;   // Max width for full-size images
const FULL_QUALITY     = 90;     // WebP quality for full-size (very high — no visible loss)
const THUMB_MAX_WIDTH  = 800;    // Max width for gallery card thumbnails
const THUMB_QUALITY    = 85;     // WebP quality for thumbnails (still high quality)

const IMAGE_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.webp', '.tiff', '.bmp'];

// ── Helpers ─────────────────────────────────────────────────────────────────

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function getImageFiles(dir) {
  return fs.readdirSync(dir).filter(file => {
    const ext = path.extname(file).toLowerCase();
    return IMAGE_EXTENSIONS.includes(ext) && fs.statSync(path.join(dir, file)).isFile();
  });
}

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

// ── Main ────────────────────────────────────────────────────────────────────

async function optimizeImages() {
  console.log('\n🎨  Siti Fatima — WebP Image Optimizer\n');
  console.log('   Quality preserved. All originals safe in /originals.\n');

  ensureDir(ORIGINALS_DIR);
  ensureDir(THUMBS_DIR);

  // If originals directory exists and has files, use those as source
  // Otherwise, back up from uploads dir first
  let sourceDir = ORIGINALS_DIR;
  let sourceFiles = getImageFiles(ORIGINALS_DIR);

  if (sourceFiles.length === 0) {
    // First run: back up from uploads dir
    sourceDir = UPLOADS_DIR;
    sourceFiles = getImageFiles(UPLOADS_DIR);

    if (sourceFiles.length === 0) {
      console.log('   No images found.');
      return;
    }

    console.log('   Backing up originals first...\n');
    for (const file of sourceFiles) {
      const src = path.join(UPLOADS_DIR, file);
      const dest = path.join(ORIGINALS_DIR, file);
      if (!fs.existsSync(dest)) {
        fs.copyFileSync(src, dest);
        console.log(`   📦 Backed up: ${file}`);
      }
    }
    console.log('');
    // Re-read from originals
    sourceFiles = getImageFiles(ORIGINALS_DIR);
  }

  console.log(`   Found ${sourceFiles.length} original images.\n`);
  console.log('   ─────────────────────────────────────────────\n');

  // Clean old optimized files from uploads (except originals dir, thumbs dir, .gitkeep)
  const existingUploads = fs.readdirSync(UPLOADS_DIR).filter(f => {
    const fullPath = path.join(UPLOADS_DIR, f);
    return fs.statSync(fullPath).isFile() && f !== '.gitkeep';
  });
  for (const f of existingUploads) {
    fs.unlinkSync(path.join(UPLOADS_DIR, f));
  }

  // Clean old thumbs
  const existingThumbs = getImageFiles(THUMBS_DIR);
  for (const f of existingThumbs) {
    fs.unlinkSync(path.join(THUMBS_DIR, f));
  }

  let totalOriginal = 0;
  let totalOptimized = 0;
  let totalThumbs = 0;

  for (const file of sourceFiles) {
    const inputPath  = path.join(ORIGINALS_DIR, file);
    const baseName   = path.parse(file).name;
    const outputWebP = path.join(UPLOADS_DIR, `${baseName}.webp`);
    const thumbWebP  = path.join(THUMBS_DIR, `${baseName}.webp`);

    const originalSize = fs.statSync(inputPath).size;
    totalOriginal += originalSize;

    try {
      const metadata = await sharp(inputPath).metadata();

      // Step 1: Create optimized full-size WebP
      await sharp(inputPath)
        .rotate()  // auto-rotate based on EXIF
        .resize({
          width: FULL_MAX_WIDTH,
          height: FULL_MAX_WIDTH,
          fit: 'inside',
          withoutEnlargement: true
        })
        .webp({
          quality: FULL_QUALITY,
          effort: 6,          // Higher effort = better compression (0-6)
          smartSubsample: true // Smart chroma subsampling
        })
        .toFile(outputWebP);

      const optimizedSize = fs.statSync(outputWebP).size;
      totalOptimized += optimizedSize;

      // Step 2: Create thumbnail WebP
      await sharp(inputPath)
        .rotate()
        .resize({
          width: THUMB_MAX_WIDTH,
          height: THUMB_MAX_WIDTH,
          fit: 'inside',
          withoutEnlargement: true
        })
        .webp({
          quality: THUMB_QUALITY,
          effort: 6,
          smartSubsample: true
        })
        .toFile(thumbWebP);

      const thumbSize = fs.statSync(thumbWebP).size;
      totalThumbs += thumbSize;

      const reduction = ((1 - optimizedSize / originalSize) * 100).toFixed(1);

      console.log(`   ✅ ${file} → ${baseName}.webp`);
      console.log(`      Original:  ${formatSize(originalSize)} (${metadata.width}×${metadata.height})`);
      console.log(`      Full WebP: ${formatSize(optimizedSize)} (−${reduction}%)`);
      console.log(`      Thumbnail: ${formatSize(thumbSize)}`);
      console.log('');

    } catch (err) {
      console.error(`   ❌ Failed: ${file} — ${err.message}\n`);
    }
  }

  console.log('   ─────────────────────────────────────────────\n');
  console.log(`   📊 Summary:`);
  console.log(`      Original total:   ${formatSize(totalOriginal)}`);
  console.log(`      Full WebP total:  ${formatSize(totalOptimized)}`);
  console.log(`      Thumbnails total: ${formatSize(totalThumbs)}`);
  console.log(`      Total saved:      ${formatSize(totalOriginal - totalOptimized)} (${((1 - totalOptimized / totalOriginal) * 100).toFixed(1)}%)`);
  console.log(`      Originals safe:   ${ORIGINALS_DIR}`);
  console.log('');
}

optimizeImages().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});

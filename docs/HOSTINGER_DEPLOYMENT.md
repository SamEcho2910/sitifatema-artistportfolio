# 🚀 Hostinger Deployment Guide — Siti Fatima Artist Portfolio

This project is fully optimized for hosting on **Hostinger** (both Hostinger VPS and Hostinger Shared / Business Web Hosting).

---

## 📁 Recommended Files to Upload to Hostinger

When uploading your project to Hostinger, upload all files **EXCEPT** local development folders:

### ✅ Include (Upload these):
- `public/` (Static HTML, CSS, JS, images, and `.htaccess`)
- `server/` (Express API controllers, database schema, & seed files)
- `package.json` & `package-lock.json`
- `ecosystem.config.js` (PM2 process manager configuration)
- `.env.production.example` (Copy & rename to `.env` on Hostinger)

### ❌ Exclude (Do NOT upload these):
- `node_modules/` (Install fresh on server via `npm install --omit=dev`)
- `.git/` (Local git repository history)

---

## 🛠️ Option 1: Hostinger VPS Deployment (Recommended for Express Backend)

### Step 1: Connect via SSH
Connect to your Hostinger VPS IP address via SSH:
```bash
ssh root@YOUR_HOSTINGER_VPS_IP
```

### Step 2: Upload / Clone Project
Clone your repository or upload the files to `/var/www/sitifatema_artist_portfoliowebsite`.

### Step 3: Run Automated Setup Script
```bash
chmod +x deploy/setup-vps.sh
./deploy/setup-vps.sh
```

### Step 4: Install Production Dependencies & Set `.env`
```bash
cd /var/www/sitifatema_artist_portfoliowebsite
npm install --omit=dev
cp .env.production.example .env
nano .env
```

### Step 5: Start Node Server with PM2
```bash
npm run pm2:start
pm2 startup
pm2 save
```

---

## 🌐 Option 2: Hostinger hPanel Node.js Application Manager

If using Hostinger Business Web Hosting with hPanel's **Setup Node.js App**:
1. Upload the project files to your domain folder (`public_html` or app root).
2. In Hostinger hPanel, go to **Setup Node.js App**.
3. Select **Node.js 20+**.
4. Set **Application Root**: `/`
5. Set **Application Startup File**: `server/index.js`
6. Click **NPM Run Install** to install dependencies.
7. Click **Restart App**.

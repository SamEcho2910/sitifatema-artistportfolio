# 🌐 VPS Deployment Guide — Siti Fatema Portfolio

This directory is fully configured for deployment on any Linux Virtual Private Server (VPS) running **Ubuntu 22.04 / 24.04** or **Debian 12+**.

---

## 📋 Included Production Configuration Files

| File | Purpose |
| :--- | :--- |
| [ecosystem.config.js](file:///d:/greyvoid/sitifatema_artist_portfoliowebsite/ecosystem.config.js) | PM2 process manager config (auto-restarts app on crash/reboot) |
| [.env.production.example](file:///d:/greyvoid/sitifatema_artist_portfoliowebsite/.env.production.example) | Template for production environment variables |
| [deploy/nginx.conf.example](file:///d:/greyvoid/sitifatema_artist_portfoliowebsite/deploy/nginx.conf.example) | Nginx reverse proxy template (with gzip, caching & 20MB file upload limits) |
| [deploy/setup-vps.sh](file:///d:/greyvoid/sitifatema_artist_portfoliowebsite/deploy/setup-vps.sh) | Shell script to automate Node.js 22, PM2, Nginx, UFW & SSL installation |

---

## 🚀 Step-by-Step Deployment Instructions

### Step 1: Connect to your VPS & Prepare Dependencies
Run the included setup script on your VPS:
```bash
chmod +x deploy/setup-vps.sh
./deploy/setup-vps.sh
```

### Step 2: Set Up Project Files & Environment Variables
1. Move/clone the project folder into `/var/www/sitifatema_artist_portfoliowebsite`.
2. Install production dependencies:
   ```bash
   npm install --omit=dev
   ```
3. Copy the production environment file:
   ```bash
   cp .env.production.example .env
   ```
4. Edit `.env` and set your secret values:
   ```bash
   nano .env
   # Update JWT_SECRET and CORS_ORIGIN
   ```

### Step 3: Launch Node.js Backend with PM2
Start the application background process:
```bash
npm run pm2:start
```
To ensure the server restarts automatically when the server reboots:
```bash
pm2 startup
pm2 save
```

### Step 4: Configure Nginx Reverse Proxy
1. Copy the Nginx configuration file:
   ```bash
   sudo cp deploy/nginx.conf.example /etc/nginx/sites-available/sitifatema
   ```
2. Edit domain name:
   ```bash
   sudo nano /etc/nginx/sites-available/sitifatema
   # Change 'yourdomain.com' to your actual domain name
   ```
3. Enable site and reload Nginx:
   ```bash
   sudo ln -s /etc/nginx/sites-available/sitifatema /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl reload nginx
   ```

### Step 5: Enable Free SSL / HTTPS (Let's Encrypt)
Run Certbot to automatically configure SSL certificates for HTTPS:
```bash
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

---

## 🛠️ Helpful PM2 Management Commands

- View live status: `npm run pm2:logs`
- Restart app: `npm run pm2:restart`
- Stop app: `npm run pm2:stop`

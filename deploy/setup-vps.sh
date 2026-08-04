#!/bin/bash

# ==============================================================================
# Siti Fatema Portfolio — Automated VPS Setup Script (Ubuntu / Debian)
# ==============================================================================

set -e

echo "🚀 Starting VPS deployment setup for Siti Fatema Portfolio..."

# 1. Update package list and install system dependencies
echo "📦 Updating packages..."
sudo apt update && sudo apt upgrade -y
sudo apt install -y curl git unzip build-essential ufw nginx certbot python3-certbot-nginx

# 2. Install Node.js 22.x LTS (NodeSource)
echo "🟢 Installing Node.js 22.x LTS..."
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs

echo "Node version installed: $(node -v)"
echo "NPM version installed: $(npm -v)"

# 3. Install PM2 process manager globally
echo "⚡ Installing PM2 globally..."
sudo npm install -g pm2

# 4. Configure UFW Firewall
echo "🛡️ Configuring UFW firewall rules..."
sudo ufw allow 22/tcp     # SSH
sudo ufw allow 80/tcp     # HTTP
sudo ufw allow 443/tcp    # HTTPS
sudo ufw --force enable

# 5. Application Setup Notice
echo ""
echo "=========================================================================="
echo " ✅ Base VPS requirements installed successfully!"
echo "=========================================================================="
echo ""
echo "Next Steps to launch your website:"
echo " 1. Copy project code to: /var/www/sitifatema_artist_portfoliowebsite"
echo " 2. Run: cd /var/www/sitifatema_artist_portfoliowebsite"
echo " 3. Install dependencies: npm install --omit=dev"
echo " 4. Create production env: cp .env.production.example .env"
echo " 5. Edit .env and update JWT_SECRET & CORS_ORIGIN"
echo " 6. Start server with PM2: npm run pm2:start"
echo " 7. Enable PM2 startup: pm2 startup && pm2 save"
echo " 8. Configure Nginx: sudo cp deploy/nginx.conf.example /etc/nginx/sites-available/sitifatema"
echo "    sudo ln -s /etc/nginx/sites-available/sitifatema /etc/nginx/sites-enabled/"
echo "    sudo nginx -t && sudo systemctl reload nginx"
echo " 9. Get SSL Certificate: sudo certbot --nginx -d yourdomain.com"
echo "=========================================================================="

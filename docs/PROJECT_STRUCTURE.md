# 📁 Project Structure & Categorization Standard — Siti Fatima Portfolio

This document outlines the organized, modular directory structure of the project.

---

## 📂 Root Directory Overview

```
sitifatema_artist_portfoliowebsite/
├── deploy/                     # Server deployment configurations & scripts
│   ├── nginx.conf.example      # Nginx reverse proxy & caching config template
│   └── setup-vps.sh            # Automated Linux VPS setup script (Ubuntu/Debian)
├── docs/                       # Project documentation & hosting guides
│   ├── HOSTINGER_DEPLOYMENT.md # Hostinger VPS & hPanel deployment guide
│   ├── VPS_DEPLOYMENT.md       # Linux VPS & PM2 process manager guide
│   └── PROJECT_STRUCTURE.md    # Repository structure documentation (this file)
├── public/                     # Public web root & static assets
│   ├── admin/                  # CMS Admin dashboard UI & JS modules
│   ├── css/                    # Modular design system CSS (variables, layout, pages)
│   ├── img/                    # Optimized artwork images & brand icons
│   ├── js/                     # Client-side JavaScript modules (animations, pages)
│   ├── pages/                  # Secondary HTML pages (about, work, exhibitions, contact)
│   ├── .htaccess               # Apache/LiteSpeed web server rewrite & caching rules
│   └── index.html              # Hero landing page
├── scripts/                    # Build & asset optimization utilities
│   └── optimize-images.js      # Image processing & thumbnail generation script
├── server/                     # Node.js + Express API server
│   ├── controllers/            # Express request handlers & logic
│   ├── database/               # SQLite schema, seed data, & database file
│   ├── middleware/             # Authentication & request validation middleware
│   ├── routes/                 # Express REST API routes
│   ├── uploads/                # Dynamic uploaded image storage & thumbnails
│   ├── config.js               # Server environment configuration
│   └── index.js                # Express app entry point
├── .env.example                # Development environment variable template
├── .env.production.example     # Production environment variable template
├── ecosystem.config.js         # PM2 process manager production configuration
├── package.json                # Node.js dependencies & npm scripts
└── README.md                   # Project summary & overview
```

---

## 🛠️ Modular Component Design

### 1. `public/css/` (Modular Design Tokens)
- `variables.css`: Global color palette, typography tokens, & transition speeds.
- `reset.css` & `typography.css`: CSS reset baseline & Playfair / DM Sans font declarations.
- `layout.css`: Header navbar, split header architecture, & footer layouts.
- `components.css`: Buttons, modals, carousels, forms, & lightboxes.
- `pages.css`: Page-specific layouts (Exhibitions reel, Journals masonry, Contact split).
- `home-tiles.css` & `animations.css`: Interactive tile gallery & motion effects.

### 2. `public/js/` (Client-Side JS Modules)
- `app.js` & `api.js`: Dynamic API client & data binding.
- `navigation.js`: Responsive navbar, mobile overlay, & smooth scrolling.
- `animations.js`: IntersectionObserver motion triggers.
- `pages/`: Page-specific JS handlers (`exhibitions.js`, `journals.js`, `contact.js`, `work.js`).

### 3. `server/` (REST API & SQLite Database)
- `controllers/`: Decoupled route controllers for artworks, exhibitions, journals, & settings.
- `database/`: SQLite database initialization (`schema.js`), seed data (`seed.js`), & `.db` storage.
- `routes/`: Modular Express router definitions.

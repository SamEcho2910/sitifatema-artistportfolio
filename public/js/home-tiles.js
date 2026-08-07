/**
 * js/home-tiles.js — Home Page Image Grid Parallax & Overlay transitions
 * Replicates the Artflow Demo-01 landing page layout and interaction.
 *
 * FIX: Entrance animation now plays on every page load/navigation,
 *      including when coming back from another page.
 */

class HomeTiles {
  constructor() {
    this.container   = document.querySelector('[data-js-pieces]');
    this.exploreBtn  = document.querySelector('[data-js-explore]');
    this.closeBtn    = document.querySelector('[data-js-close-menu]');
    this.menuOverlay = document.querySelector('[data-js-preview-nav]');
    this.heroSection = document.querySelector('.hero-preview');

    this.rows = 7;
    this.cols = 6;
    this.bgImage = '/uploads/Ultimate_Knowledge_oil_on_canvas_size_-_24_X30_year_-_2024.webp';

    // Stores { tx, ty, rotate, delay } for each piece so entrance anim can reuse them
    this._pieceData = [];

    this.init();
  }

  async init() {
    if (!this.container) return;

    // 1. Fetch featured artwork dynamically from API
    await this.fetchFeaturedArtwork();

    // 2. Generate grid pieces (starts hidden at scattered positions)
    this.createGrid();

    // 3. Play fly-in entrance animation (pieces assemble from scatter → grid)
    //    Delay slightly to let the page fade-in (initPageTransitions: 300ms) finish first
    this.playEntrance();

    // 4. Restart CSS animations on the branding text (title + subtitle)
    this.restartTextAnimations();

    // 5. Setup mouse movement for 3D Parallax/Tilt
    this.setupParallax();

    // 6. Setup transitions for Explore and Close Menu buttons
    this.setupTransitions();
  }

  // ─────────────────────────────────────────────────────────────
  // Fetch featured artwork from API
  // ─────────────────────────────────────────────────────────────

  async fetchFeaturedArtwork() {
    try {
      const res = await fetch(`/api/artworks?_t=${Date.now()}`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          const featured = data.find(art => art.featured === 1) || data[0];
          if (featured && featured.imageUrl) {
            this.bgImage = featured.imageUrl;
          }
        }
      }
    } catch (err) {
      console.warn('[HomeTiles] Failed to fetch featured artwork, using default fallback:', err);
    }
  }

  // ─────────────────────────────────────────────────────────────
  // Build the 7×6 grid — pieces start at their scatter positions
  // so the entrance animation can fly them into place
  // ─────────────────────────────────────────────────────────────

  createGrid() {
    this.container.innerHTML = '';
    this._pieceData = [];

    const fragment = document.createDocumentFragment();

    // Seamless single background layer for assembled state
    const singleBg = document.createElement('div');
    singleBg.className = 'pieces-bg';
    singleBg.style.backgroundImage = `url("${this.bgImage}")`;
    fragment.appendChild(singleBg);
    this.singleBg = singleBg;

    const centerX = (this.cols - 1) / 2; // 2.5
    const centerY = (this.rows - 1) / 2; // 3.0
    const maxDist = Math.sqrt(centerX ** 2 + centerY ** 2);

    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const piece = document.createElement('div');
        piece.className = 'piece';

        // Grid position via CSS custom properties
        piece.style.setProperty('--row', r);
        piece.style.setProperty('--col', c);
        piece.style.backgroundImage = `url("${this.bgImage}")`;

        // Direction vector away from center
        let vx = c - centerX;
        let vy = r - centerY;
        if (vx === 0 && vy === 0) {
          vx = (Math.random() - 0.5) * 0.5;
          vy = (Math.random() - 0.5) * 0.5;
        }
        const len = Math.sqrt(vx ** 2 + vy ** 2) || 1;
        const dx  = vx / len;
        const dy  = vy / len;

        // Scatter distance & rotation
        const distance = 400 + Math.random() * 200;
        const tx       = dx * distance;
        const ty       = dy * distance;
        const rotate   = (Math.random() - 0.5) * 40;

        // CSS vars used by is-explored flyaway rule
        piece.style.setProperty('--fly-x', `${tx}px`);
        piece.style.setProperty('--fly-y', `${ty}px`);
        piece.style.setProperty('--fly-r', `${rotate}deg`);

        // Fly-away delay: center tiles leave last
        const dist      = Math.sqrt((c - centerX) ** 2 + (r - centerY) ** 2);
        const flyDelay  = (maxDist - dist) * 0.12;
        piece.style.setProperty('--delay', `${flyDelay.toFixed(3)}s`);

        // Entrance delay: outer tiles arrive first (inverse of fly-away)
        // This creates the ripple-from-outside-in assembly effect
        const enterDelay = dist * 0.07;

        // START each piece at its scatter position immediately (no transition yet)
        piece.style.transition = 'none';
        piece.style.transform  = `translate3d(${tx}px,${ty}px,0) rotate(${rotate}deg) scale(0.3)`;
        piece.style.opacity    = '0';

        // Store enter delay for use in playEntrance()
        this._pieceData.push({ piece, enterDelay });

        fragment.appendChild(piece);
      }
    }

    this.container.appendChild(fragment);
  }

  // ─────────────────────────────────────────────────────────────
  // Entrance animation — fly pieces from scatter → assembled grid
  // ─────────────────────────────────────────────────────────────

  playEntrance() {
    // Wait 350ms for the page's opacity fade-in transition (300ms) to complete 
    // before starting the grid assembly. This prevents visual glitching/flickering.
    setTimeout(() => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          this._pieceData.forEach(({ piece, enterDelay }) => {
            // Re-enable transitions with per-piece entrance delay
            piece.style.transition = `transform 1.4s cubic-bezier(0.16, 1, 0.3, 1) ${enterDelay.toFixed(3)}s,
                                      opacity   1.2s cubic-bezier(0.16, 1, 0.3, 1) ${enterDelay.toFixed(3)}s`;
            // Animate to assembled (resting) position
            piece.style.transform = 'translate3d(0,0,0) rotate(0deg) scale(1)';
            piece.style.opacity   = '1';
          });

          // Once all entrance transitions finish, hand control back to CSS
          // and show seamless background layer
          const maxEnterDelay = Math.max(...this._pieceData.map(d => d.enterDelay));
          const totalMs = (maxEnterDelay + 1.4) * 1000;

          setTimeout(() => {
            this._pieceData.forEach(({ piece }) => {
              piece.style.transition = '';
              piece.style.transform  = '';
              piece.style.opacity    = '';
            });
            if (this.singleBg) {
              this.singleBg.classList.add('visible');
            }
          }, totalMs + 50);
        });
      });
    }, 350);
  }

  // ─────────────────────────────────────────────────────────────
  // Restart CSS animations on title & subtitle
  // This ensures introFadeIn replays on every visit, even when
  // navigating back from another page (browser caches DOM state)
  // ─────────────────────────────────────────────────────────────

  restartTextAnimations() {
    const els = document.querySelectorAll('.intro-title, .intro-subtitle');
    els.forEach(el => {
      el.style.animation = 'none';
      void el.offsetHeight; // force reflow — makes browser treat it as a new element
      el.style.animation  = '';
    });
  }

  // ─────────────────────────────────────────────────────────────
  // 3D Parallax / Tilt on mouse move
  // ─────────────────────────────────────────────────────────────

  setupParallax() {
    if (!this.heroSection || !this.container) return;

    const onMouseMove = (e) => {
      if (this.container.closest('.home-tiles')?.classList.contains('is-explored')) return;

      const rect  = this.heroSection.getBoundingClientRect();
      const normX = ((e.clientX - rect.left)  / rect.width)  * 2 - 1;
      const normY = ((e.clientY - rect.top)   / rect.height) * 2 - 1;

      const maxRotX  = 7;
      const maxRotY  = 7;
      const maxTransX = 12;
      const maxTransY = 12;

      const rx = -normY * maxRotX;
      const ry =  normX * maxRotY;
      const tx =  normX * maxTransX;
      const ty =  normY * maxTransY;

      this.container.style.transform =
        `perspective(1000px) translate3d(${tx}px,${ty}px,0) rotateX(${rx}deg) rotateY(${ry}deg)`;
    };

    const onMouseLeave = () => {
      if (this.container.closest('.home-tiles')?.classList.contains('is-explored')) return;
      this.container.style.transform =
        'perspective(1000px) translate3d(0,0,0) rotateX(0deg) rotateY(0deg)';
    };

    this.heroSection.addEventListener('mousemove',  onMouseMove,  { passive: true });
    this.heroSection.addEventListener('mouseleave', onMouseLeave, { passive: true });
  }

  // ─────────────────────────────────────────────────────────────
  // Explore button → fly-away; Close button → reassemble
  // ─────────────────────────────────────────────────────────────

  setupTransitions() {
    const tilesContainer = document.querySelector('.home-tiles');

    if (this.exploreBtn) {
      this.exploreBtn.addEventListener('click', (e) => {
        e.preventDefault();
        window.location.href = 'pages/work.html';
      });
    }

    if (this.closeBtn) {
      this.closeBtn.addEventListener('click', (e) => {
        e.preventDefault();
        tilesContainer?.classList.remove('is-explored');
        this.menuOverlay?.classList.remove('open');
        if (this.singleBg) this.singleBg.classList.add('visible');
      });
    }
  }
}

// ── Bootstrap ────────────────────────────────────────────────────────────────
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => new HomeTiles());
} else {
  new HomeTiles();
}

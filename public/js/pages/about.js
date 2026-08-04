import { getSettings, getArtworks } from '../api.js';

async function initAbout() {
  // 1. Fetch settings
  const settingsRes = await getSettings();
  if (settingsRes.success && settingsRes.data) {
    const data = settingsRes.data;

    // Biography paragraphs
    const bioTextContainer = document.querySelector('.bio-text');
    if (bioTextContainer && data.about_biography) {
      // Find all existing <p> tags before the .about-stats container
      const paragraphs = Array.from(bioTextContainer.querySelectorAll('p'));
      
      // Clean up existing bio paragraphs
      paragraphs.forEach(p => p.remove());

      // Insert new bio paragraphs in correct order
      const bioParagraphs = data.about_biography.split('\n\n');
      const statsContainer = bioTextContainer.querySelector('.about-stats');
      bioParagraphs.forEach(para => {
        if (!para.trim()) return;
        const p = document.createElement('p');
        p.innerHTML = para.trim().replace(/\n/g, '<br>');
        bioTextContainer.insertBefore(p, statsContainer);
      });
    }

    // Artist Statement paragraphs
    const statementBlock = document.querySelector('.statement-blockquote');
    if (statementBlock && data.about_statement) {
      statementBlock.innerHTML = '';
      const statementParas = data.about_statement.split('\n\n');
      statementParas.forEach(para => {
        if (!para.trim()) return;
        const p = document.createElement('p');
        p.innerHTML = para.trim().replace(/\n/g, '<br>');
        statementBlock.appendChild(p);
      });
    }

    // Profile image
    const portraitDiv = document.querySelector('.portrait-placeholder');
    if (portraitDiv && data.about_image) {
      portraitDiv.innerHTML = `<img src="/uploads/${data.about_image}" alt="Siti Fatima in her studio" loading="eager" style="width:100%; height:100%; object-fit:cover;">`;
      portraitDiv.style.background = 'none';
      portraitDiv.style.border = 'none';
    }
  }

  // 2. Fetch artworks to count them
  const artworksRes = await getArtworks();
  if (artworksRes.success && artworksRes.data) {
    const count = artworksRes.data.length;
    const worksCreatedEl = document.querySelector('.about-stats .about-stat:nth-child(3) .about-stat__number');
    if (worksCreatedEl) {
      worksCreatedEl.innerHTML = `${count}<span class="gold-text">+</span>`;
    }
  }

  // 3. Calculate Years Painting automatically
  const yearsEl = document.querySelector('.about-stats .about-stat:nth-child(1) .about-stat__number');
  if (yearsEl) {
    const currentYear = new Date().getFullYear();
    const years = currentYear - 2011; // 15 years as of 2026
    yearsEl.innerHTML = `${years}<span class="gold-text">+</span>`;
  }
}

document.addEventListener('DOMContentLoaded', initAbout);
// Backup trigger if DOMContentLoaded has already fired
if (document.readyState !== 'loading') {
  initAbout();
}

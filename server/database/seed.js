const bcrypt = require('bcryptjs');
const db = require('./schema');

const SEED_ARTWORKS = [
  // ── In Search of Soul ──────────────────────────────────────────────────────
  {
    title: 'In Search of Soul',
    medium: 'Oil on Canvas',
    size: '40" x 46"',
    year: 2023,
    price: 1800,
    description: 'A journey inward — layers of color explore the restless search for identity and meaning.',
    category: 'oil-on-canvas',
    image_filename: 'In_search_of_Soul_oil_on_canvas_size_-_40_X46_year_-2023.webp',
    featured: 1,
    sort_order: 1,
    concept: 'A journey inward — layers of color explore the restless search for identity and meaning.',
    dimensions: '40" x 46"',
    status: 'For Sale',
    edition: 'Unique work',
    exhibition_history: '[]',
    series_name: 'In Search of Soul'
  },
  {
    title: 'Ultimate Knowledge',
    medium: 'Oil on Canvas',
    size: '24" x 30"',
    year: 2024,
    price: 1500,
    description: 'A profound depiction of spiritual realization and the culmination of inner learning.',
    category: 'oil-on-canvas',
    image_filename: 'Ultimate_Knowledge_oil_on_canvas_size_-_24_X30_year_-_2024.webp',
    featured: 1,
    sort_order: 2,
    concept: 'A profound depiction of spiritual realization and the culmination of inner learning.',
    dimensions: '24" x 30"',
    status: 'For Sale',
    edition: 'Unique work',
    exhibition_history: '[]',
    series_name: 'In Search of Soul'
  },
  {
    title: 'Inner Silence',
    medium: 'Oil on Canvas',
    size: '24" x 30"',
    year: 2023,
    price: 1100,
    description: 'An exploration of quietness and spiritual introspection.',
    category: 'oil-on-canvas',
    image_filename: 'IMG_5789.webp',
    featured: 0,
    sort_order: 3,
    concept: 'An exploration of quietness and spiritual introspection.',
    dimensions: '24" x 30"',
    status: 'For Sale',
    edition: 'Unique work',
    exhibition_history: '[]',
    series_name: 'In Search of Soul'
  },
  {
    title: 'Enlightenment',
    medium: 'Oil on Canvas',
    size: '30" x 40"',
    year: 2024,
    price: 1900,
    description: 'Shifting colors and glowing details capture the moment of spiritual awakening.',
    category: 'oil-on-canvas',
    image_filename: 'IMG_7219.webp',
    featured: 0,
    sort_order: 4,
    concept: 'Shifting colors and glowing details capture the moment of spiritual awakening.',
    dimensions: '30" x 40"',
    status: 'For Sale',
    edition: 'Unique work',
    exhibition_history: '[]',
    series_name: 'In Search of Soul'
  },
  {
    title: 'The Spiritual Path',
    medium: 'Oil on Canvas',
    size: '20" x 28"',
    year: 2023,
    price: 1000,
    description: 'A visual journey depicting the search for spiritual alignment.',
    category: 'oil-on-canvas',
    image_filename: 'IMG_5954.webp',
    featured: 0,
    sort_order: 5,
    concept: 'A visual journey depicting the search for spiritual alignment.',
    dimensions: '20" x 28"',
    status: 'For Sale',
    edition: 'Unique work',
    exhibition_history: '[]',
    series_name: 'In Search of Soul'
  },

  // ── Sufi & Folklore ────────────────────────────────────────────────────────
  {
    title: 'The Galloping Horse of Hason Raja',
    medium: 'Oil on Canvas',
    size: '30" x 36"',
    year: 2025,
    price: 3500,
    description: 'Inspired by the folk poet Hason Raja — freedom, spirit, and the Sufi soul rendered in motion.',
    category: 'oil-on-canvas',
    image_filename: 'IMG_7586.webp',
    featured: 1,
    sort_order: 6,
    concept: 'Inspired by the folk poet Hason Raja — freedom, spirit, and the Sufi soul rendered in motion.',
    dimensions: '30" x 36"',
    status: 'For Sale',
    edition: 'Unique work',
    exhibition_history: '[]',
    series_name: 'Sufi & Folklore'
  },
  {
    title: 'The Union of Souls',
    medium: 'Oil on Canvas',
    size: '24" x 24"',
    year: 2020,
    price: 1600,
    description: 'A tribute to the parallel spiritual realms of Baul philosopher Lalon Shah and Rabindranath Tagore.',
    category: 'oil-on-canvas',
    image_filename: 'IMG_3975.webp',
    featured: 1,
    sort_order: 7,
    concept: 'A tribute to the parallel spiritual realms of Baul philosopher Lalon Shah and Rabindranath Tagore.',
    dimensions: '24" x 24"',
    status: 'Featured',
    edition: 'Unique work',
    exhibition_history: '[]',
    series_name: 'Sufi & Folklore'
  },
  {
    title: 'Sufi Portrait',
    medium: 'Watercolor on Paper',
    size: '12" x 16"',
    year: 2022,
    price: 800,
    description: 'A study in watercolor capturing the weathered wisdom and deep contemplations of a Sufi mystic.',
    category: 'watercolor',
    image_filename: 'IMG_0251.webp',
    featured: 0,
    sort_order: 8,
    concept: 'A study in watercolor capturing the weathered wisdom and deep contemplations of a Sufi mystic.',
    dimensions: '12" x 16"',
    status: 'For Sale',
    edition: 'Unique work',
    exhibition_history: '[]',
    series_name: 'Sufi & Folklore'
  },
  {
    title: 'Divine & Hail',
    medium: 'Oil on Canvas',
    size: '24" x 24"',
    year: 2022,
    price: 2200,
    description: 'Sacred geometry meets raw expression — a dialogue between the heavenly and the earthly.',
    category: 'oil-on-canvas',
    image_filename: 'Hail_and_Devine_oil_on_canvas_size_-_24_X24_year-_2022.webp',
    featured: 1,
    sort_order: 9,
    concept: 'Sacred geometry meets raw expression — a dialogue between the heavenly and the earthly.',
    dimensions: '24" x 24"',
    status: 'For Sale',
    edition: 'Unique work',
    exhibition_history: '[]',
    series_name: 'Sufi & Folklore'
  },

  // ── Barriers & Boundaries ──────────────────────────────────────────────────
  {
    title: 'Barrier (3)',
    medium: 'Oil on Canvas',
    size: '16" x 14"',
    year: 2024,
    price: 950,
    description: 'Third in the Barrier series — obstacles persist but the light beyond grows stronger.',
    category: 'oil-on-canvas',
    image_filename: 'IMG_4255.webp',
    featured: 0,
    sort_order: 10,
    concept: 'Third in the Barrier series — obstacles persist but the light beyond grows stronger.',
    dimensions: '16" x 14"',
    status: 'For Sale',
    edition: 'Unique work',
    exhibition_history: '[]',
    series_name: 'Barriers & Boundaries'
  },
  {
    title: 'Barrier (2)',
    medium: 'Oil on Canvas',
    size: '16" x 14"',
    year: 2024,
    price: 950,
    description: 'Second in the Barrier series — the weight of resistance rendered in shifting planes of color.',
    category: 'oil-on-canvas',
    image_filename: 'IMG_4331.webp',
    featured: 0,
    sort_order: 11,
    concept: 'Second in the Barrier series — the weight of resistance rendered in shifting planes of color.',
    dimensions: '16" x 14"',
    status: 'For Sale',
    edition: 'Unique work',
    exhibition_history: '[]',
    series_name: 'Barriers & Boundaries'
  },
  {
    title: 'Barrier (1)',
    medium: 'Watercolor on Paper',
    size: '10" x 12"',
    year: 2018,
    price: 950,
    description: 'First in the Barrier series — the moment a boundary is first perceived.',
    category: 'watercolor',
    image_filename: 'IMG_4141.webp',
    featured: 0,
    sort_order: 12,
    concept: 'First in the Barrier series — the moment a boundary is first perceived.',
    dimensions: '10" x 12"',
    status: 'For Sale',
    edition: 'Unique work',
    exhibition_history: '[]',
    series_name: 'Barriers & Boundaries'
  },

  // ── Spaces & Forms ─────────────────────────────────────────────────────────
  {
    title: 'Uncertainty',
    medium: 'Mixed Media',
    size: '11" x 11"',
    year: 2025,
    price: 1400,
    description: 'Blurred edges and dissolving forms capture the unsettling beauty of not knowing.',
    category: 'mixed-medium',
    image_filename: 'IMG_6734.webp',
    featured: 0,
    sort_order: 13,
    concept: 'Blurred edges and dissolving forms capture the unsettling beauty of not knowing.',
    dimensions: '11" x 11"',
    status: 'For Sale',
    edition: 'Unique work',
    exhibition_history: '[]',
    series_name: 'Spaces & Forms'
  },
  {
    title: 'Balance',
    medium: 'White Cement',
    size: '8" x 10" x 3"',
    year: 2024,
    price: 700,
    description: 'Harmony achieved through contrast — warm and cool tones held in quiet equilibrium.',
    category: 'sculpture',
    image_filename: 'balance.webp',
    featured: 0,
    sort_order: 14,
    concept: 'Harmony achieved through contrast — warm and cool tones held in quiet equilibrium.',
    dimensions: '8" x 10" x 3"',
    status: 'For Sale',
    edition: 'Unique work',
    exhibition_history: '[]',
    series_name: 'Spaces & Forms'
  },
  {
    title: 'Immersion',
    medium: 'Oil on Canvas',
    size: '40" x 46"',
    year: 2019,
    price: 1200,
    description: 'Deep tones and fluid brushwork evoke total submersion in thought and emotion.',
    category: 'oil-on-canvas',
    image_filename: 'IMG_3956.webp',
    featured: 0,
    sort_order: 15,
    concept: 'Deep tones and fluid brushwork evoke total submersion in thought and emotion.',
    dimensions: '40" x 46"',
    status: 'Sold',
    edition: 'Unique work',
    exhibition_history: '[]',
    series_name: 'Spaces & Forms'
  },
  {
    title: 'Mystic Horizon',
    medium: 'Oil on Canvas',
    size: '40" x 30"',
    year: 2023,
    price: 1300,
    description: 'A landscape-oriented contemplation on the infinite nature of the soul.',
    category: 'oil-on-canvas',
    image_filename: 'IMG_6694.webp',
    featured: 0,
    sort_order: 16,
    concept: 'A landscape-oriented contemplation on the infinite nature of the soul.',
    dimensions: '40" x 30"',
    status: 'For Sale',
    edition: 'Unique work',
    exhibition_history: '[]',
    series_name: 'Spaces & Forms'
  },
  {
    title: 'Divine Light',
    medium: 'Oil on Canvas',
    size: '30" x 40"',
    year: 2024,
    price: 1700,
    description: 'A representation of transcendental light and spiritual guidance.',
    category: 'oil-on-canvas',
    image_filename: 'IMG_6232.webp',
    featured: 0,
    sort_order: 17,
    concept: 'A representation of transcendental light and spiritual guidance.',
    dimensions: '30" x 40"',
    status: 'For Sale',
    edition: 'Unique work',
    exhibition_history: '[]',
    series_name: 'Spaces & Forms'
  }
];

const SEED_SERIES = [
  {
    title: 'In Search of Soul',
    concept: 'A series of deep, layered oil paintings exploring the spiritual search for identity, inner silence, and the path towards enlightenment.'
  },
  {
    title: 'Sufi & Folklore',
    concept: 'Portraits and figurative scenes inspired by Sufism, folk songs, and the union of spiritual traditions in Bengal, celebrating the legends of Lalon Shah, Rabindranath Tagore, and Hason Raja.'
  },
  {
    title: 'Barriers & Boundaries',
    concept: 'An intense exploration of limitations, resistance, and the eventual breakthrough of light through physical and psychological barriers.'
  },
  {
    title: 'Spaces & Forms',
    concept: 'Abstract explorations of spatial orientation, texture, and structural balance using white cement, mixed media, and deep oil tones.'
  }
];

async function seed() {
  const sqlite = db.countArtworks;

  // Seed settings if empty
  if (db.getSetting('about_biography') === null) {
    console.log('[seed] Seeding settings...');
    db.setSetting('about_biography', `Born in Dhaka in 1988, Siti Fatima discovered her passion for art from an early age — inspired by her father's unfulfilled dream of painting. She completed her BFA (Honors) and MFA from the Department of Drawing and Painting at the Faculty of Fine Arts, University of Dhaka.

Fatima's roots trace back to the Sylhet region, a place steeped in the songs and spiritual traditions of Sufi and Baul mystics. Over time, her artistic journey evolved into an exploration of Sufism and mysticism — seeking to translate their intangible essence into visual form.

Through her works, Fatima bridges the simplicity of the mystics' lives with the complexity of modern existence. Her paintings embody a profound spiritual dialogue — between the material and the divine, between the seen and the unseen.`);
    db.setSetting('about_statement', `My art is a visual reflection of inner spirituality — a quest to depict the unseen connections between the Creator and creation. Deeply inspired by Sufism and the mystic traditions of the Baul singers, my paintings are not mere representations, but contemplations of divine truth and human experience.

The Bauls' songs — rich with metaphors and allegories — have become a guiding force in my creative process. To me, painting is a meditative act — an attempt to hold onto the fleeting essence of enlightenment. Each piece is a spiritual experiment: an attempt to visualize the invisible, to make tangible the harmony between faith, philosophy, and the human condition.`);
    db.setSetting('about_image', '');
    db.setSetting('contact_email', 'sfatima003@gmail.com');
    db.setSetting('contact_phone', '+880 1946 800 980');
    db.setSetting('contact_instagram', 'https://instagram.com/sitifatema');
    db.setSetting('contact_facebook', 'https://facebook.com/sitifatema');
  }

  // Seed default series if empty
  const allSeries = db.getAllSeries();
  const seriesMap = {};
  if (allSeries.length === 0) {
    console.log('[seed] Seeding default series...');
    for (const s of SEED_SERIES) {
      const id = db.createSeries(s);
      seriesMap[s.title] = id;
    }
  } else {
    allSeries.forEach(s => {
      seriesMap[s.title] = s.id;
    });
  }

  // Seed default exhibitions if empty
  if (db.getAllExhibitions().length === 0) {
    console.log('[seed] Seeding default exhibitions...');
    const defaultExhibitions = [
      {
        title: 'International Online Exhibition "Pancharothi"',
        year: 2025,
        location: 'Artist Group of Kolkata, India',
        type: 'Group',
        status: 'Past',
        description: 'Artist Group of Kolkata, India'
      },
      {
        title: 'International Exhibition on Painting',
        year: 2024,
        location: 'Nandalal Bose Gallery, Indian Council for Cultural Relations (ICCR), Kolkata, India',
        type: 'Group',
        status: 'Past',
        description: 'Nandalal Bose Gallery, Indian Council for Cultural Relations (ICCR), Kolkata, India'
      },
      {
        title: 'Academic Publication',
        year: 2023,
        location: 'Praxis International Journal of Social Science and Literature',
        type: 'Solo',
        status: 'Past',
        description: 'Praxis International Journal of Social Science and Literature, Vol. 06, No. 06'
      },
      {
        title: 'Young Art Exhibition',
        year: 2020,
        location: 'Bangladesh Shilpakala Academy',
        type: 'Group',
        status: 'Past',
        description: 'Bangladesh Shilpakala Academy'
      },
      {
        title: 'Women’s Day Art Exhibition',
        year: 2019,
        location: 'Bishsho Shahittya Kendro Art Gallery',
        type: 'Group',
        status: 'Past',
        description: 'Bishsho Shahittya Kendro Art Gallery'
      },
      {
        title: 'Celebration of International Mother Language Day',
        year: 2019,
        location: 'Bangladesh Shilpakala Academy',
        type: 'Group',
        status: 'Past',
        description: 'Bangladesh Shilpakala Academy'
      },
      {
        title: 'Oshino Fuji Art Contest',
        year: 2018,
        location: 'Japan',
        type: 'Group',
        status: 'Past',
        description: 'Japan'
      },
      {
        title: 'Group Exhibition',
        year: 2017,
        location: 'Patan Museum and Pokhara Art Gallery, Nepal',
        type: 'Group',
        status: 'Past',
        description: 'Patan Museum and Pokhara Art Gallery, Nepal'
      },
      {
        title: 'Workshop & Exhibition',
        year: 2011,
        location: 'Dhaka Art Center',
        type: 'Group',
        status: 'Past',
        description: 'With Samarjit Roy Chowdhury, Rezaul Karim, and Samiran Chowdhury — Dhaka Art Center'
      },
      {
        title: 'Workshop & Exhibition',
        year: 2010,
        location: 'Shilpangan Art Gallery',
        type: 'Group',
        status: 'Past',
        description: 'With Biren Shome, Alokesh Ghosh, and Monirul Islam — Shilpangan Art Gallery'
      },
      {
        title: 'Watercolor Workshop & Publication',
        year: 2009,
        location: 'Hamiduzzaman Khan Workshop',
        type: 'Group',
        status: 'Past',
        description: 'Workshop under Sculptor Hamiduzzaman Khan · Publication: Mete Uthi Ronger Khelay'
      }
    ];

    for (const ex of defaultExhibitions) {
      db.createExhibition(ex);
    }
  }

  if (db.countArtworks() === 0) {
    console.log('[seed] Seeding artworks...');
    for (const artwork of SEED_ARTWORKS) {
      const sId = seriesMap[artwork.series_name] || null;
      db.createArtwork({
        title: artwork.title,
        medium: artwork.medium,
        size: artwork.size,
        year: artwork.year,
        price: artwork.price,
        description: artwork.description,
        category: artwork.category,
        image_filename: artwork.image_filename,
        featured: artwork.featured,
        sort_order: artwork.sort_order,
        concept: artwork.concept,
        dimensions: artwork.dimensions,
        status: artwork.status,
        edition: artwork.edition,
        exhibition_history: artwork.exhibition_history,
        series_id: sId
      });
    }
    console.log(`[seed] Inserted ${SEED_ARTWORKS.length} artworks.`);
  }

  if (db.countUsers() === 0) {
    console.log('[seed] Creating default admin user...');
    const hashedPassword = await bcrypt.hash('admin123', 12);
    db.createUser('admin', hashedPassword);
    console.log('[seed] Admin user created (username: admin, password: admin123).');
  }
}

module.exports = { seed };

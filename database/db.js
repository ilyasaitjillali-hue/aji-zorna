/**
 * ═══════════════════════════════════════════════════════
 *  database/db.js
 *  Connexion et initialisation de la base de données SQLite
 *  Utilise le module natif node:sqlite (Node.js 22+)
 *
 *  Ce fichier :
 *   1. Ouvre (ou crée) le fichier tourism.db
 *   2. Crée les tables si elles n'existent pas encore
 *   3. Insère les données de départ (seed) si les tables sont vides
 *   4. Exporte la connexion db pour que les autres fichiers l'utilisent
 * ═══════════════════════════════════════════════════════
 */

const { DatabaseSync } = require('node:sqlite');
const path = require('path');

// Chemin du fichier de base de données (à la racine du projet)
const DB_PATH = path.join(__dirname, '..', 'tourism.db');

// Ouvrir (ou créer) la base de données SQLite
const db = new DatabaseSync(DB_PATH);

// ── Activer les clés étrangères et le mode WAL pour de meilleures performances ──
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

// ══════════════════════════════════════════════════════════
//  CRÉATION DES TABLES
// ══════════════════════════════════════════════════════════

db.exec(`
  CREATE TABLE IF NOT EXISTS tours (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT    NOT NULL,
    city        TEXT    NOT NULL,
    category    TEXT    NOT NULL,   -- JSON array stocké en texte : '["culture","food"]'
    rating      REAL    DEFAULT 0,
    price       TEXT    DEFAULT 'Moyen',
    best_season TEXT,
    description TEXT,
    highlights  TEXT,               -- JSON array stocké en texte
    image       TEXT,
    lat         REAL,
    lng         REAL,
    created_at  TEXT    DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS bookings (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    tour_id      INTEGER REFERENCES tours(id) ON DELETE SET NULL,
    destination  TEXT    NOT NULL,
    tour_type    TEXT,
    people       INTEGER DEFAULT 1,
    date_from    TEXT,
    date_to      TEXT,
    status       TEXT    DEFAULT 'pending',  -- pending | confirmed | cancelled
    created_at   TEXT    DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS contacts (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    first_name     TEXT NOT NULL,
    last_name      TEXT NOT NULL,
    email          TEXT NOT NULL,
    phone          TEXT,
    location       TEXT,
    nationality    TEXT,
    destination    TEXT,
    group_size     TEXT,
    arrival_date   TEXT,
    departure_date TEXT,
    budget         TEXT,
    services       TEXT,   -- JSON array
    subject        TEXT,
    message        TEXT,
    source         TEXT,
    created_at     TEXT DEFAULT (datetime('now'))
  );
`);

// ══════════════════════════════════════════════════════════
//  SEED — Données initiales (insérées seulement si vide)
// ══════════════════════════════════════════════════════════

const countRow = db.prepare('SELECT COUNT(*) AS cnt FROM tours').get();

if (countRow.cnt === 0) {
  const insert = db.prepare(`
    INSERT INTO tours (name, city, category, rating, price, best_season, description, highlights, image, lat, lng)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const seedData = [
    {
      name: 'Marrakech',
      city: 'Marrakech-Safi',
      category: ['culture', 'food', 'adventure'],
      rating: 4.9,
      price: 'Moyen',
      best_season: 'Mars–Mai, Sept–Nov',
      description: 'Médina vibrante, souks colorés et cuisine marocaine authentique.',
      highlights: ['Djemaa el-Fna', 'Jardins Majorelle', 'Hammam traditionnel'],
      image: 'https://images.unsplash.com/photo-1489493887464-892be6d1daae?w=800',
      lat: 31.6295, lng: -7.9811,
    },
    {
      name: 'Sahara Desert',
      city: 'Errachidia',
      category: ['adventure', 'relax'],
      rating: 5.0,
      price: 'Moyen-Haut',
      best_season: 'Oct–Avr',
      description: 'Nuits étoilées, dunes de sable dorées et magie du désert infini.',
      highlights: ['Erg Chebbi', 'Balade à chameau', 'Camp sous les étoiles'],
      image: 'https://images.unsplash.com/photo-1548013146-72479768bada?w=800',
      lat: 31.1728, lng: -3.9953,
    },
    {
      name: 'Chefchaouen',
      city: 'Tanger-Tétouan-Al Hoceïma',
      category: ['relax', 'culture'],
      rating: 4.8,
      price: 'Économique',
      best_season: "Toute l'année",
      description: "La Perle Bleue des montagnes du Rif — ruelles bleues magiques.",
      highlights: ['Médina bleue', 'Kasbah', "Cascades d'Akchour"],
      image: 'https://images.unsplash.com/photo-1553603227-2358aabe821e?w=800',
      lat: 35.1688, lng: -5.2636,
    },
    {
      name: 'Essaouira',
      city: 'Marrakech-Safi',
      category: ['relax', 'adventure'],
      rating: 4.7,
      price: 'Économique-Moyen',
      best_season: 'Avr–Oct',
      description: 'Charme côtier atlantique, surf, musique Gnaoua et artisanat.',
      highlights: ['Remparts UNESCO', 'Port de pêche', 'Festival Gnaoua'],
      image: 'https://images.unsplash.com/photo-1569383746724-6f1b882b8f46?w=800',
      lat: 31.5085, lng: -9.7595,
    },
    {
      name: 'Fès',
      city: 'Fès-Meknès',
      category: ['culture', 'food'],
      rating: 4.8,
      price: 'Moyen',
      best_season: 'Mars–Mai, Sept–Nov',
      description: 'Capitale spirituelle, plus ancienne médina du monde et tanneries.',
      highlights: ['Médina Fès el-Bali', 'Tanneries Chouara', 'Al-Qarawiyyin'],
      image: 'https://images.unsplash.com/photo-1548017095-4553cd5f9c5d?w=800',
      lat: 34.0181, lng: -5.0078,
    },
    {
      name: 'Atlas Mountains',
      city: 'Marrakech-Safi',
      category: ['adventure', 'relax'],
      rating: 4.9,
      price: 'Moyen',
      best_season: 'Avr–Jun, Sept–Nov',
      description: "Trekking, villages berbères et Jbel Toubkal, toit de l'Afrique du Nord.",
      highlights: ['Jbel Toubkal 4167m', 'Vallée Ourika', 'Culture Amazigh'],
      image: 'https://images.unsplash.com/photo-1473615695634-8f1ff5c22e9f?w=800',
      lat: 31.0600, lng: -7.9168,
    },
  ];

  for (const t of seedData) {
    insert.run(
      t.name, t.city,
      JSON.stringify(t.category),
      t.rating, t.price, t.best_season,
      t.description,
      JSON.stringify(t.highlights),
      t.image, t.lat, t.lng
    );
  }

  console.log('✅  Base de données initialisée avec les données de départ.');
}

// ══════════════════════════════════════════════════════════
//  HELPER : parse les champs JSON stockés en texte
// ══════════════════════════════════════════════════════════
function parseTour(row) {
  if (!row) return null;
  return {
    ...row,
    category:   safeJSON(row.category,   []),
    highlights: safeJSON(row.highlights, []),
    coords: { lat: row.lat, lng: row.lng },
  };
}

function safeJSON(str, fallback) {
  try { return JSON.parse(str); } catch { return fallback; }
}

module.exports = { db, parseTour, safeJSON };

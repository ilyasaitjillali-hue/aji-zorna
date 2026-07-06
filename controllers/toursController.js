/**
 * ═══════════════════════════════════════════════════════
 *  controllers/toursController.js
 *  Logique métier pour les destinations (tours)
 *
 *  Fonctions exportées :
 *   getAllTours(mood)  → liste toutes les destinations (filtrables)
 *   getTourById(id)   → une destination par ID
 *   createTour(data)  → ajouter une destination
 *   updateTour(id, d) → modifier une destination
 *   deleteTour(id)    → supprimer une destination
 *   getStats()        → statistiques globales
 * ═══════════════════════════════════════════════════════
 */

const { db, parseTour } = require('../database/db');

// ── Récupérer toutes les destinations (avec filtre optionnel par humeur) ──
function getAllTours(mood) {
  let rows;

  if (mood) {
    // SQLite stocke category en JSON texte — on cherche la valeur dans la chaîne
    rows = db.prepare(`
      SELECT * FROM tours
      WHERE LOWER(category) LIKE ?
      ORDER BY rating DESC
    `).all(`%"${mood.toLowerCase()}"%`);
  } else {
    rows = db.prepare('SELECT * FROM tours ORDER BY rating DESC').all();
  }

  return rows.map(parseTour);
}

// ── Récupérer une destination par ID ──
function getTourById(id) {
  const row = db.prepare('SELECT * FROM tours WHERE id = ?').get(id);
  return parseTour(row);
}

// ── Créer une nouvelle destination ──
function createTour(data) {
  const {
    name, city, category = [], rating = 0, price = 'Moyen',
    best_season = '', description = '', highlights = [],
    image = '', lat = 0, lng = 0,
  } = data;

  const stmt = db.prepare(`
    INSERT INTO tours (name, city, category, rating, price, best_season, description, highlights, image, lat, lng)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const result = stmt.run(
    name, city,
    JSON.stringify(Array.isArray(category) ? category : [category]),
    parseFloat(rating), price, best_season, description,
    JSON.stringify(Array.isArray(highlights) ? highlights : [highlights]),
    image, parseFloat(lat), parseFloat(lng)
  );

  return getTourById(result.lastInsertRowid);
}

// ── Mettre à jour une destination existante ──
function updateTour(id, data) {
  const existing = getTourById(id);
  if (!existing) return null;

  const {
    name       = existing.name,
    city       = existing.city,
    category   = existing.category,
    rating     = existing.rating,
    price      = existing.price,
    best_season = existing.best_season,
    description = existing.description,
    highlights  = existing.highlights,
    image       = existing.image,
    lat         = existing.coords.lat,
    lng         = existing.coords.lng,
  } = data;

  db.prepare(`
    UPDATE tours
    SET name=?, city=?, category=?, rating=?, price=?, best_season=?,
        description=?, highlights=?, image=?, lat=?, lng=?
    WHERE id=?
  `).run(
    name, city,
    JSON.stringify(Array.isArray(category) ? category : [category]),
    parseFloat(rating), price, best_season, description,
    JSON.stringify(Array.isArray(highlights) ? highlights : [highlights]),
    image, parseFloat(lat), parseFloat(lng),
    id
  );

  return getTourById(id);
}

// ── Supprimer une destination ──
function deleteTour(id) {
  const existing = getTourById(id);
  if (!existing) return false;
  db.prepare('DELETE FROM tours WHERE id = ?').run(id);
  return true;
}

// ── Statistiques globales ──
function getStats() {
  const tours  = db.prepare('SELECT * FROM tours').all().map(parseTour);
  const totalB = db.prepare('SELECT COUNT(*) AS cnt FROM bookings').get().cnt;
  const avgR   = tours.length
    ? (tours.reduce((s, t) => s + t.rating, 0) / tours.length).toFixed(1)
    : 0;
  const categories = [...new Set(tours.flatMap(t => t.category))];

  return {
    total_destinations: tours.length,
    total_bookings:     totalB,
    total_travelers:    12453,
    satisfaction_rate:  98,
    average_rating:     parseFloat(avgR),
    categories,
  };
}

module.exports = { getAllTours, getTourById, createTour, updateTour, deleteTour, getStats };

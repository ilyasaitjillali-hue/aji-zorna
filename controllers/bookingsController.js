/**
 * ═══════════════════════════════════════════════════════
 *  controllers/bookingsController.js
 *  Logique métier pour les réservations
 * ═══════════════════════════════════════════════════════
 */

const { db } = require('../database/db');

function getAllBookings() {
  return db.prepare(`
    SELECT b.*, t.name AS tour_name
    FROM bookings b
    LEFT JOIN tours t ON b.tour_id = t.id
    ORDER BY b.created_at DESC
  `).all();
}

function createBooking(data) {
  const { tour_id = null, destination, tour_type, people = 1, date_from, date_to } = data;
  const result = db.prepare(`
    INSERT INTO bookings (tour_id, destination, tour_type, people, date_from, date_to)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(tour_id, destination, tour_type, people, date_from, date_to);
  return db.prepare('SELECT * FROM bookings WHERE id = ?').get(result.lastInsertRowid);
}

module.exports = { getAllBookings, createBooking };

/**
 * ═══════════════════════════════════════════════════════
 *  controllers/contactsController.js
 *  Logique métier pour les messages de contact
 * ═══════════════════════════════════════════════════════
 */

const { db, safeJSON } = require('../database/db');

function getAllContacts() {
  return db.prepare('SELECT * FROM contacts ORDER BY created_at DESC').all()
    .map(c => ({ ...c, services: safeJSON(c.services, []) }));
}

function createContact(data) {
  const {
    first_name, last_name, email, phone, location, nationality,
    destination, group_size, arrival_date, departure_date,
    budget, services = [], subject, message, source,
  } = data;

  const result = db.prepare(`
    INSERT INTO contacts
      (first_name, last_name, email, phone, location, nationality,
       destination, group_size, arrival_date, departure_date,
       budget, services, subject, message, source)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
  `).run(
    first_name, last_name, email, phone, location, nationality,
    destination, group_size, arrival_date, departure_date,
    budget, JSON.stringify(services), subject, message, source
  );

  return db.prepare('SELECT * FROM contacts WHERE id = ?').get(result.lastInsertRowid);
}

module.exports = { getAllContacts, createContact };

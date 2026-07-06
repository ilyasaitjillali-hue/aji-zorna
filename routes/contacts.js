/**
 * ═══════════════════════════════════════════════════════
 *  routes/contacts.js
 *  Routes pour les messages de contact
 * ═══════════════════════════════════════════════════════
 */

const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/contactsController');

// GET /contacts  (admin seulement)
router.get('/', (req, res) => {
  res.json({ data: ctrl.getAllContacts() });
});

// POST /contacts  (remplace l'ancien /api/touriste)
router.post('/', (req, res) => {
  const { first_name, last_name, email, message } = req.body;
  if (!first_name || !last_name || !email || !message) {
    return res.status(400).json({ error: 'first_name, last_name, email et message sont requis.' });
  }
  try {
    const contact = ctrl.createContact(req.body);
    res.status(201).json({ status: 'Succès', message: "Message reçu ! Nous vous répondrons sous 24h.", data: contact });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

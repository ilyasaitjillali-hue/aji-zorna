/**
 * ═══════════════════════════════════════════════════════
 *  routes/bookings.js
 *  Routes pour les réservations
 * ═══════════════════════════════════════════════════════
 */

const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/bookingsController');

// GET /bookings
router.get('/', (req, res) => {
  res.json({ data: ctrl.getAllBookings() });
});

// POST /bookings
router.post('/', (req, res) => {
  const { destination } = req.body;
  if (!destination) return res.status(400).json({ error: 'destination est requise.' });
  try {
    const booking = ctrl.createBooking(req.body);
    res.status(201).json({ message: 'Réservation créée.', data: booking });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

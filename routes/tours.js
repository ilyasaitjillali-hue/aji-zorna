/**
 * ═══════════════════════════════════════════════════════
 *  routes/tours.js
 *  Routes Express pour les destinations (CRUD complet)
 *
 *  GET    /places           → toutes les destinations
 *  GET    /places/:id       → une destination
 *  POST   /places           → créer (admin)
 *  PUT    /places/:id       → modifier (admin)
 *  DELETE /places/:id       → supprimer (admin)
 * ═══════════════════════════════════════════════════════
 */

const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/toursController');

// GET /places  (ou /places?mood=adventure)
router.get('/', (req, res) => {
  const { mood } = req.query;
  const results = ctrl.getAllTours(mood);

  if (mood && results.length === 0) {
    return res.status(404).json({
      error: `Aucune destination trouvée pour l'humeur "${mood}"`,
      valid_moods: ['adventure', 'relax', 'culture', 'food'],
    });
  }

  res.json({ total: results.length, filter: mood || 'none', data: results });
});

// GET /places/:id
router.get('/:id', (req, res) => {
  const tour = ctrl.getTourById(parseInt(req.params.id));
  if (!tour) return res.status(404).json({ error: `Destination ID ${req.params.id} introuvable.` });
  res.json({ data: tour });
});

// POST /places — Créer une destination
router.post('/', (req, res) => {
  const { name, city } = req.body;
  if (!name || !city) return res.status(400).json({ error: 'name et city sont requis.' });

  try {
    const tour = ctrl.createTour(req.body);
    res.status(201).json({ message: 'Destination créée avec succès.', data: tour });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /places/:id — Modifier une destination
router.put('/:id', (req, res) => {
  const tour = ctrl.updateTour(parseInt(req.params.id), req.body);
  if (!tour) return res.status(404).json({ error: `Destination ID ${req.params.id} introuvable.` });
  res.json({ message: 'Destination mise à jour.', data: tour });
});

// DELETE /places/:id — Supprimer une destination
router.delete('/:id', (req, res) => {
  const ok = ctrl.deleteTour(parseInt(req.params.id));
  if (!ok) return res.status(404).json({ error: `Destination ID ${req.params.id} introuvable.` });
  res.json({ message: 'Destination supprimée avec succès.' });
});

module.exports = router;

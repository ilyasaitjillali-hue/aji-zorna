/**
 * Smart Tourism Morocco  |  server.js  
 *  Backend Node.js avec Express + SQLite (node:sqlite)
 *
 *  Routes disponibles :
 *   GET  /                  → message de bienvenue
 *   GET  /places            → toutes les destinations (depuis SQLite)
 *   GET  /places?mood=XXX   → filtrées par humeur
 *   GET  /places/:id        → une destination par ID
 *   POST /places            → créer une destination (admin)
 *   PUT  /places/:id        → modifier une destination (admin)
 *   DELETE /places/:id      → supprimer une destination (admin)
 *   GET  /stats             → statistiques globales
 *   GET  /bookings          → toutes les réservations
 *   POST /bookings          → créer une réservation
 *   POST /contacts          → envoyer un message (remplace /api/touriste)
 *   GET  /contacts          → lire les messages (admin)
 *   GET  /admin             → tableau de bord administrateur
 *
 *  Lancement : node server.js
 *  Port      : 3000
 * 
 * 
 */

// ── Imports ──
const express = require('express');
const cors    = require('cors');
const path    = require('path');

// Initialise la base de données dès le démarrage
// (crée tourism.db + tables + seed si nécessaire)
require('./database/db');

// Routeurs
const toursRouter    = require('./routes/tours');
const bookingsRouter = require('./routes/bookings');
const contactsRouter = require('./routes/contacts');

const { getStats } = require('./controllers/toursController');

// ── Application Express ──
const app  = express();
//const PORT = 3000;
const PORT = process.env.PORT || 3000;

// ── Middlewares ──
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname)));   // sert index.html, style.css, etc.

// ── Routes API ──
app.use('/places',   toursRouter);
app.use('/bookings', bookingsRouter);
app.use('/contacts', contactsRouter);

// Rétrocompatibilité : l'ancien endpoint /api/touriste redirige vers /contacts
app.post('/api/touriste', (req, res) => {
  const body = req.body;
  // Adapter l'ancien format { message } vers le nouveau format contacts
  req.body = {
    first_name: 'Visiteur',
    last_name:  '',
    email:      body.email || 'inconnu@mita.ma',
    message:    body.message || '',
  };
  res.redirect(307, '/contacts');
});

// ── Stats ──
app.get('/stats', (req, res) => {
  res.json(getStats());
});

// ── Accueil API ──
app.get('/api', (req, res) => {
  res.json({
    message: '☽ Bienvenue sur l\'API MITA – Smart Tourism Morocco',
    version: '2.0.0',
    database: 'SQLite (tourism.db)',
    routes: [
      'GET  /places            → toutes les destinations',
      'GET  /places?mood=XXX   → filtrées par humeur',
      'GET  /places/:id        → une destination',
      'POST /places            → créer (admin)',
      'PUT  /places/:id        → modifier (admin)',
      'DELETE /places/:id      → supprimer (admin)',
      'GET  /stats             → statistiques',
      'GET  /bookings          → réservations',
      'POST /bookings          → créer réservation',
      'GET  /contacts          → messages reçus (admin)',
      'POST /contacts          → envoyer un message',
      'GET  /admin             → tableau de bord admin',
    ],
  });
});

// ── Admin Dashboard (sert le fichier HTML admin) ──
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'admin.html'));
});

// ── Démarrage ──
app.listen(PORT, () => {
  console.log('\n☽  aji zorna API en ligne !');
  console.log(`🌍 Site       : http://localhost:${PORT}`);
  console.log(`🛠  Admin      : http://localhost:${PORT}/admin`);
  console.log(`📡 API        : http://localhost:${PORT}/places`);
  console.log(`🗄  Base       : tourism.db (SQLite)\n`);
});

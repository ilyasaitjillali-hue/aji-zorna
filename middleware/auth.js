/**
 * middleware/auth.js
 * Contrôle d'accès : vérifie qu'une session utilisateur est active.
 * Utilisé pour protéger les routes admin (GET /contacts, GET /bookings, CRUD /places).
 */

// Vérifie que l'utilisateur est connecté (session active)
function requireLogin(req, res, next) {
  if (req.session && req.session.userId) {
    return next();
  }
  // Requête API → JSON, sinon redirection vers login
  if (req.headers['accept'] && req.headers['accept'].includes('application/json')) {
    return res.status(401).json({ error: 'Non autorisé. Veuillez vous connecter.' });
  }
  return res.redirect('/login');
}

// Vérifie que l'utilisateur a le rôle 'admin'
function requireAdmin(req, res, next) {
  if (req.session && req.session.userRole === 'admin') {
    return next();
  }
  return res.status(403).json({ error: 'Accès refusé. Droits administrateur requis.' });
}

module.exports = { requireLogin, requireAdmin };

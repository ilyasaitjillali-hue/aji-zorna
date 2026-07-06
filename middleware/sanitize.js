/**
 * middleware/sanitize.js
 * Protection XSS : échappe les caractères HTML dangereux dans toutes les
 * chaînes reçues dans req.body avant qu'elles n'atteignent les contrôleurs.
 */

// Échappe les 5 caractères HTML critiques
function escapeHtml(str) {
  if (typeof str !== 'string') return str;
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

// Parcourt récursivement un objet et échappe toutes les strings
function sanitizeObject(obj) {
  if (typeof obj === 'string') return escapeHtml(obj);
  if (Array.isArray(obj))      return obj.map(sanitizeObject);
  if (obj && typeof obj === 'object') {
    const clean = {};
    for (const key of Object.keys(obj)) {
      clean[key] = sanitizeObject(obj[key]);
    }
    return clean;
  }
  return obj;
}

// Middleware Express : nettoie req.body à chaque requête
function sanitizeBody(req, res, next) {
  if (req.body) {
    req.body = sanitizeObject(req.body);
  }
  next();
}

module.exports = { sanitizeBody, escapeHtml };

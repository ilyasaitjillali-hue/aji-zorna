/**
 * routes/auth.js
 * Routes d'authentification avec validation des données (express-validator)
 * Protection : validation + filtrage des entrées utilisateur
 */

const express    = require('express');
const router     = express.Router();
const { body, validationResult } = require('express-validator');
const ctrl       = require('../controllers/authController');
const { requireLogin } = require('../middleware/auth');

// Règles de validation pour l'inscription
const registerRules = [
  body('username')
    .trim()
    .isLength({ min: 3, max: 30 }).withMessage('Le nom d\'utilisateur doit contenir entre 3 et 30 caractères.')
    .matches(/^[a-zA-Z0-9_]+$/).withMessage('Caractères autorisés : lettres, chiffres, underscore.'),
  body('email')
    .trim()
    .isEmail().withMessage('Adresse email invalide.')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 8 }).withMessage('Le mot de passe doit contenir au moins 8 caractères.')
    .matches(/[A-Z]/).withMessage('Le mot de passe doit contenir au moins une majuscule.')
    .matches(/[0-9]/).withMessage('Le mot de passe doit contenir au moins un chiffre.'),
];

// Règles de validation pour la connexion
const loginRules = [
  body('email').trim().isEmail().withMessage('Email invalide.').normalizeEmail(),
  body('password').notEmpty().withMessage('Mot de passe requis.'),
];

// Middleware : retourner les erreurs de validation
function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
}

// POST /auth/register
router.post('/register', registerRules, validate, ctrl.register);

// POST /auth/login
router.post('/login', loginRules, validate, ctrl.login);

// POST /auth/logout
router.post('/logout', requireLogin, ctrl.logout);

// GET /auth/me — profil de la session courante
router.get('/me', requireLogin, ctrl.me);

module.exports = router;

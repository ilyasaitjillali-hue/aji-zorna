/**
 * controllers/authController.js
 * Gestion de l'inscription et connexion avec bcrypt pour les mots de passe.
 * Protection SQL Injection : requêtes préparées (paramètres ?)
 * Sécurité mots de passe : bcrypt avec saltRounds = 12
 */

const bcrypt = require('bcryptjs');
const { db }  = require('../database/db');

const SALT_ROUNDS = 12;

// ── Inscription ──────────────────────────────────────────
async function register(req, res) {
  const { username, email, password } = req.body;

  // Vérifier unicité (requête préparée → anti SQL injection)
  const existing = db.prepare(
    'SELECT id FROM users WHERE email = ? OR username = ?'
  ).get(email, username);

  if (existing) {
    return res.status(409).json({ error: 'Cet email ou nom d\'utilisateur existe déjà.' });
  }

  // Hacher le mot de passe avec bcrypt
  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

  // Insérer (requête préparée → anti SQL injection)
  const result = db.prepare(
    'INSERT INTO users (username, email, password) VALUES (?, ?, ?)'
  ).run(username, email, hashedPassword);

  return res.status(201).json({
    status: 'Succès',
    message: 'Compte créé avec succès. Vous pouvez maintenant vous connecter.',
    userId: result.lastInsertRowid,
  });
}

// ── Connexion ────────────────────────────────────────────
async function login(req, res) {
  const { email, password } = req.body;

  // Chercher l'utilisateur (requête préparée → anti SQL injection)
  const user = db.prepare(
    'SELECT * FROM users WHERE email = ?'
  ).get(email);

  if (!user) {
    // Message générique pour ne pas révéler si l'email existe
    return res.status(401).json({ error: 'Email ou mot de passe incorrect.' });
  }

  // Vérifier le mot de passe avec bcrypt
  const validPassword = await bcrypt.compare(password, user.password);
  if (!validPassword) {
    return res.status(401).json({ error: 'Email ou mot de passe incorrect.' });
  }

  // Régénérer la session pour prévenir la fixation de session
  req.session.regenerate((err) => {
    if (err) return res.status(500).json({ error: 'Erreur de session.' });

    req.session.userId   = user.id;
    req.session.username = user.username;
    req.session.userRole = user.role;

    return res.json({
      status: 'Succès',
      message: `Bienvenue, ${user.username} !`,
      user: { id: user.id, username: user.username, role: user.role },
    });
  });
}

// ── Déconnexion ──────────────────────────────────────────
function logout(req, res) {
  req.session.destroy((err) => {
    if (err) return res.status(500).json({ error: 'Erreur lors de la déconnexion.' });
    res.clearCookie('mita.sid');
    return res.json({ message: 'Déconnecté avec succès.' });
  });
}

// ── Profil (session actuelle) ────────────────────────────
function me(req, res) {
  return res.json({
    userId:   req.session.userId,
    username: req.session.username,
    role:     req.session.userRole,
  });
}

module.exports = { register, login, logout, me };

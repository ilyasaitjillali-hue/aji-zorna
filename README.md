# ☽ MITA – Smart Tourism Morocco v2.0

## 🚀 Démarrage rapide

```bash
npm start
# → http://localhost:3000       (site public)
# → http://localhost:3000/admin (tableau de bord admin)
```

> **Prérequis** : Node.js v22 ou supérieur (pour `node:sqlite` intégré)

---

## 📁 Structure du projet

```
PROJETVIVI/web/
│
├── server.js               ← Serveur Express 
├── tourism.db              ← Base de données SQLite (créée au 1er démarrage)
├── admin.html              ←  Tableau de bord administrateur
├── package.json            ← Modifié : scripts start/dev
│
├── database/
│   └── db.js               ←  Connexion SQLite + création tables + seed
│
├── routes/
│   ├── tours.js            ←  Routes CRUD /places
│   ├── bookings.js         ←  Routes /bookings
│   └── contacts.js         ←  Routes /contacts
│
├── controllers/
│   ├── toursController.js  ←  Logique métier tours (getAllTours, createTour…)
│   ├── bookingsController.js ←  Logique réservations
│   └── contactsController.js ←  Logique messages contact
│
├── index.html              ← Inchangé (design préservé)
├── style.css               ← Inchangé
└── scripths.js             ← Modifié : +submitContactForm, +confirmBooking → API
```

---

## 🗄 Base de données SQLite

Fichier : `tourism.db` (créé automatiquement au premier lancement)

### Tables

| Table      | Colonnes principales |
|------------|----------------------|
| `tours`    | id, name, city, category, rating, price, best_season, description, highlights, image, lat, lng, created_at |
| `bookings` | id, tour_id, destination, tour_type, people, date_from, date_to, status, created_at |
| `contacts` | id, first_name, last_name, email, phone, location, destination, budget, services, message, created_at |

---

## 📡 Routes API

| Méthode | Route            | Description                          |
|---------|------------------|--------------------------------------|
| GET     | `/places`        | Toutes les destinations              |
| GET     | `/places?mood=X` | Filtrées par humeur                  |
| GET     | `/places/:id`    | Une destination par ID               |
| POST    | `/places`        | Créer une destination (admin)        |
| PUT     | `/places/:id`    | Modifier une destination (admin)     |
| DELETE  | `/places/:id`    | Supprimer une destination (admin)    |
| GET     | `/stats`         | Statistiques globales                |
| GET     | `/bookings`      | Toutes les réservations              |
| POST    | `/bookings`      | Créer une réservation                |
| GET     | `/contacts`      | Messages reçus (admin)               |
| POST    | `/contacts`      | Envoyer un message de contact        |
| GET     | `/admin`         | Tableau de bord administrateur       |

---

## 🛠 Tableau de bord Admin (`/admin`)

- **Destinations** : voir, ajouter, modifier, supprimer toutes les destinations
- **Réservations** : consulter toutes les réservations enregistrées
- **Messages** : consulter tous les messages du formulaire de contact
- **Statistiques** en temps réel (destinations, réservations, note moyenne)

---

##  Ce qui a changé (résumé)

1. `database/db.js` — initialise SQLite avec `node:sqlite` (intégré Node 22, sans dépendance npm)
2. `controllers/` — logique métier séparée pour tours, bookings, contacts
3. `routes/` — routes Express organisées par ressource
4. `server.js` — rewired pour utiliser SQLite + les nouveaux routeurs
5. `admin.html` — tableau de bord CRUD complet avec design sombre assorti
6. `scripths.js` — `submitContactForm()` et `confirmBooking()` envoient maintenant vers l'API
7. `package.json` — script `npm start` avec le bon flag Node

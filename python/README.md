# — Module Python (POO + SQLite + Dashboard Tkinter)

Ce dossier contient la partie Python du projet **Smart Tourism Morocco**,
conçue pour fonctionner en parallèle du backend Node.js/Express sans jamais
modifier ce dernier.

## 📁 Fichiers

| Fichier | Rôle |
|---|---|
| `db_connector.py` | Connexion directe et robuste à `../tourism.db` (lecture des tables `tours`, `bookings`, `contacts`) |
| `classes.py` | Classes POO : `Tourist`, `Place`, `RecommendationSystem` — moteur de scoring dynamique + 21 destinations marocaines |
| `main.py` | Démo console : connexion live à la base + recommandations scorées |
| `tkinter_app.py` | **Admin Dashboard** graphique (3 panneaux) |

## Lancement

Depuis la **racine du projet** (recommandé) :
```bash
python python/main.py
python python/tkinter_app.py
```

Ou depuis le dossier `/python` lui-même :
```bash
cd python
python main.py
python tkinter_app.py
```

Les deux façons de lancer fonctionnent : le chemin vers `tourism.db` est résolu
via `os.path.abspath(__file__)`, jamais via le répertoire de travail courant.

>  Pour que les données "live" (destinations ajoutées via l'admin, réservations,
> messages de contact) apparaissent, lancez d'abord le serveur Node.js une fois
> (`npm start`) afin que `tourism.db` soit créé et peuplé.

## 🧠 Upgrade 1 — Liaison SQLite directe

`db_connector.py` ouvre une connexion **lecture** vers `tourism.db` (mode WAL,
compatible avec le serveur Express qui écrit dessus en parallèle) et expose :
- `fetch_tours()`, `fetch_bookings()`, `fetch_contacts()`
- `get_live_stats()` pour les compteurs globaux

## 🧠 Upgrade 2 — Moteur de recommandation à scoring dynamique

`RecommendationSystem.score_place(place, mood)` calcule un score entre 0 et 1 :

```
score = (pertinence_humeur × 0.70) + (note_normalisée × 0.30)
```

- La pertinence dépend de la position de l'humeur dans les catégories du lieu
  (catégorie dominante = meilleur score).
- 21 destinations marocaines curées sont incluses (Marrakech, Sahara, Chefchaouen,
  Essaouira, Fès, Atlas, Agadir, Ouarzazate, Rabat, Dades Valley, Merzouga, Dakhla,
  Tanger, Casablanca, Meknès, Ifrane, Cascades d'Ouzoud, Taghazout, Asilah,
  Tafraoute, Imlil), plus fusion automatique avec les destinations ajoutées
  en base via `load_from_db()`.

## 🧠 Upgrade 3 — Dashboard Tkinter (3 panneaux)

1. **🎯 Recommandation** — Smart Recommendation Tester : dropdown d'humeur,
   curseur du nombre de résultats, bouton d'action, classement scoré.
2. **🗺 Destinations** — grille complète (curées + live DB), filtre par humeur,
   recherche texte, badge de provenance (`Curée` / `Live DB`).
3. **📋 Réservations** — Live Booking Tracker lisant directement `tourism.db`,
   filtre par statut, compteurs (en attente / confirmées / annulées).

Un indicateur en haut à droite ("● tourism.db connectée") confirme en temps réel
l'état de la connexion à la base.

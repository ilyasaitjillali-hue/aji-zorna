"""
═══════════════════════════════════════════════════════════
  MITA – Smart Tourism Morocco  |  db_connector.py
  Liaison directe avec la base de données SQLite du backend
  Node.js (tourism.db) — lecture live des tables :
    - tours
    - bookings
    - contacts

  Ce module est partagé par main.py et tkinter_app.py.
  Il résout le chemin de la base de données de façon robuste,
  peu importe le dossier depuis lequel le script est lancé.
═══════════════════════════════════════════════════════════
"""

import os
import json
import sqlite3


# ═══════════════════════════════════════════════════════
#  RÉSOLUTION DU CHEMIN DE LA BASE DE DONNÉES
# ═══════════════════════════════════════════════════════
def get_db_path() -> str:
    """
    Retourne le chemin absolu vers 'tourism.db', qui se trouve
    à la racine du projet Node.js (un dossier au-dessus de /python).

    Utilise le chemin du fichier courant (__file__) plutôt que le
    répertoire de travail (cwd), donc cela fonctionne peu importe
    d'où le script est lancé :
        python python/tkinter_app.py     (depuis la racine)
        python tkinter_app.py            (depuis /python)
        python -m python.main            (en tant que module)

    Retour :
        str : Chemin absolu vers tourism.db
    """
    current_dir = os.path.dirname(os.path.abspath(__file__))
    db_path = os.path.normpath(os.path.join(current_dir, '..', 'tourism.db'))
    return db_path


def db_exists() -> bool:
    """Vérifie si le fichier tourism.db existe bien sur le disque."""
    return os.path.isfile(get_db_path())


def get_connection() -> sqlite3.Connection:
    """
    Ouvre une connexion SQLite vers tourism.db en lecture.

    - Utilise 'sqlite3.Row' pour accéder aux colonnes par nom (comme un dict).
    - Le mode WAL utilisé côté Node.js (better-sqlite3 / node:sqlite)
      permet une lecture concurrente sans verrouiller le serveur Express.

    Retour :
        sqlite3.Connection : Connexion ouverte prête à l'emploi

    Lève :
        FileNotFoundError : si tourism.db n'existe pas encore
                             (le serveur Node.js n'a jamais été lancé)
    """
    db_path = get_db_path()
    if not os.path.isfile(db_path):
        raise FileNotFoundError(
            f"❌ Base de données introuvable : {db_path}\n"
            f"   ➜ Lancez d'abord le serveur Node.js ('npm start') "
            f"pour créer et initialiser tourism.db."
        )

    conn = sqlite3.connect(db_path, timeout=5.0)
    conn.row_factory = sqlite3.Row

    # Lire en mode WAL sans bloquer le serveur Node.js qui écrit dessus
    try:
        conn.execute('PRAGMA journal_mode = WAL;')
    except sqlite3.Error:
        pass  # Pas grave si le PRAGMA échoue (base déjà en WAL par Node)

    return conn


def _safe_json_list(raw_value):
    """
    Convertit une chaîne JSON (stockée par Node.js) en liste Python.
    Retourne une liste vide si le champ est vide ou mal formé.

    Paramètre :
        raw_value (str|None) : Valeur brute stockée en base (souvent du JSON)

    Retour :
        list : Liste Python correspondante
    """
    if not raw_value:
        return []
    try:
        parsed = json.loads(raw_value)
        return parsed if isinstance(parsed, list) else [str(parsed)]
    except (json.JSONDecodeError, TypeError):
        # Si ce n'est pas du JSON, on tente un simple split par virgule
        return [v.strip() for v in str(raw_value).split(',') if v.strip()]


# ═══════════════════════════════════════════════════════
#  LECTURE DE LA TABLE 'tours'
# ═══════════════════════════════════════════════════════
def fetch_tours() -> list:
    """
    Récupère toutes les destinations (tours) live depuis tourism.db.

    Retour :
        list[dict] : Liste de destinations avec category/highlights
                     déjà parsés en listes Python.
    """
    conn = get_connection()
    try:
        cur = conn.cursor()
        cur.execute('SELECT * FROM tours ORDER BY rating DESC')
        rows = cur.fetchall()

        tours = []
        for row in rows:
            data = dict(row)
            data['category']   = _safe_json_list(data.get('category'))
            data['highlights'] = _safe_json_list(data.get('highlights'))
            tours.append(data)
        return tours
    finally:
        conn.close()


# ═══════════════════════════════════════════════════════
#  LECTURE DE LA TABLE 'bookings'
# ═══════════════════════════════════════════════════════
def fetch_bookings() -> list:
    """
    Récupère toutes les réservations live depuis tourism.db,
    triées par date de création (les plus récentes en premier).

    Retour :
        list[dict] : Liste des réservations
    """
    conn = get_connection()
    try:
        cur = conn.cursor()
        cur.execute('SELECT * FROM bookings ORDER BY created_at DESC')
        return [dict(row) for row in cur.fetchall()]
    finally:
        conn.close()


# ═══════════════════════════════════════════════════════
#  LECTURE DE LA TABLE 'contacts'
# ═══════════════════════════════════════════════════════
def fetch_contacts() -> list:
    """
    Récupère tous les messages de contact live depuis tourism.db,
    triés par date de création (les plus récents en premier).

    Retour :
        list[dict] : Liste des messages de contact
    """
    conn = get_connection()
    try:
        cur = conn.cursor()
        cur.execute('SELECT * FROM contacts ORDER BY created_at DESC')
        return [dict(row) for row in cur.fetchall()]
    finally:
        conn.close()


# ═══════════════════════════════════════════════════════
#  STATISTIQUES GLOBALES (pour dashboard / main.py)
# ═══════════════════════════════════════════════════════
def get_live_stats() -> dict:
    """
    Calcule des statistiques rapides à partir des 3 tables live.

    Retour :
        dict : { 'tours': int, 'bookings': int, 'contacts': int,
                 'pending_bookings': int, 'confirmed_bookings': int }
    """
    conn = get_connection()
    try:
        cur = conn.cursor()

        cur.execute('SELECT COUNT(*) AS c FROM tours')
        nb_tours = cur.fetchone()['c']

        cur.execute('SELECT COUNT(*) AS c FROM bookings')
        nb_bookings = cur.fetchone()['c']

        cur.execute('SELECT COUNT(*) AS c FROM contacts')
        nb_contacts = cur.fetchone()['c']

        cur.execute("SELECT COUNT(*) AS c FROM bookings WHERE status = 'pending'")
        nb_pending = cur.fetchone()['c']

        cur.execute("SELECT COUNT(*) AS c FROM bookings WHERE status = 'confirmed'")
        nb_confirmed = cur.fetchone()['c']

        return {
            'tours':              nb_tours,
            'bookings':           nb_bookings,
            'contacts':           nb_contacts,
            'pending_bookings':   nb_pending,
            'confirmed_bookings': nb_confirmed,
        }
    finally:
        conn.close()


# ═══════════════════════════════════════════════════════
#  TEST RAPIDE EN LIGNE DE COMMANDE
# ═══════════════════════════════════════════════════════
if __name__ == '__main__':
    print(f"📂 Chemin de la base : {get_db_path()}")
    print(f"✅ Base trouvée ? {db_exists()}")

    if db_exists():
        stats = get_live_stats()
        print(f"📊 Statistiques live : {stats}")

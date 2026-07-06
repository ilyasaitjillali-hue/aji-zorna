"""
═══════════════════════════════════════════════════════════
  aji zorna – Smart Tourism Morocco  |  main.py
  Point d'entrée principal de l'application Python

  Démontre :
    1. La liaison directe avec tourism.db (tours / bookings / contacts)
    2. L'utilisation des classes POO (Tourist, Place, RecommendationSystem)
    3. Le nouveau moteur de scoring dynamique par humeur
═══════════════════════════════════════════════════════════
  Lancement : python python/main.py   (depuis la racine du projet)
           ou : python main.py          (depuis le dossier /python)
═══════════════════════════════════════════════════════════
"""

from classes import Tourist, RecommendationSystem
import db_connector


def separator(title=""):
    """Affiche un séparateur visuel dans la console."""
    print(f"\n{'─' * 55}")
    if title:
        print(f"  {title}")
        print(f"{'─' * 55}")


def show_live_database_section():
    """
    UPGRADE 1 — Liaison SQLite directe.
    Se connecte à tourism.db et affiche des données LIVE
    venant des tables tours / bookings / contacts.
    """
    separator("1. Connexion live à tourism.db")
    print(f"   📂 Chemin détecté : {db_connector.get_db_path()}")

    if not db_connector.db_exists():
        print("   ⚠  tourism.db introuvable : lancez d'abord 'npm start' "
              "à la racine du projet pour créer et initialiser la base.")
        return

    stats = db_connector.get_live_stats()
    print(f"   ✅ Connexion réussie !")
    print(f"   🗺  Destinations (tours)  : {stats['tours']}")
    print(f"   📋 Réservations (bookings): {stats['bookings']} "
          f"(en attente : {stats['pending_bookings']}, confirmées : {stats['confirmed_bookings']})")
    print(f"   ✉  Messages (contacts)   : {stats['contacts']}")

    separator("2. Aperçu des destinations en base (live)")
    tours = db_connector.fetch_tours()
    for tour in tours[:5]:
        cats = ', '.join(tour['category']) if tour['category'] else '—'
        print(f"   • {tour['name']} ({tour['city']}) — {tour['rating']}/5 — [{cats}]")
    if len(tours) > 5:
        print(f"   … et {len(tours) - 5} autre(s) destination(s) en base.")

    separator("3. Dernières réservations (live)")
    bookings = db_connector.fetch_bookings()
    if not bookings:
        print("   ℹ  Aucune réservation enregistrée pour le moment.")
    else:
        for b in bookings[:5]:
            print(f"   • #{b['id']} — {b['destination']} — {b['people']} pers. "
                  f"— statut : {b['status']}")

    separator("4. Derniers messages de contact (live)")
    contacts = db_connector.fetch_contacts()
    if not contacts:
        print("   ℹ  Aucun message de contact pour le moment.")
    else:
        for c in contacts[:5]:
            print(f"   • {c['first_name']} {c['last_name']} ({c['email']}) "
                  f"— sujet : {c.get('subject') or 'N/A'}")


def show_recommendation_engine_section():
    """
    UPGRADE 2 — Moteur de recommandation avec scoring dynamique.
    Fusionne les destinations curées (Python) avec les destinations
    live (tourism.db), puis démontre le système sur plusieurs profils.
    """
    separator("5. Initialisation du moteur de recommandation")
    system = RecommendationSystem()
    print(f"   ✅ {len(system)} destinations curées chargées en mémoire.")

    added = system.load_from_db()
    print(f"   🔄 Fusion avec tourism.db : {added} destination(s) live ajoutée(s).")
    print(f"   📦 Total disponible pour le moteur : {len(system)} destinations.")

    separator("6. Création de touristes types")
    alice = Tourist(name="Alice Dupont", mood="adventure")
    bob   = Tourist(name="Bob Martin",   mood="culture")
    lina  = Tourist(name="Lina Benali",  mood="relax")
    max_  = Tourist(name="Max Schmidt",  mood="food")

    for t in [alice, bob, lina, max_]:
        print(f"   {t}")

    separator("7. Recommandations avec score dynamique (mood_match + rating)")
    for tourist in [alice, bob, lina, max_]:
        print(f"\n   🎯 Top recommandations pour {tourist.name} ({tourist.mood}) :")
        for place, score in system.recommend_with_scores(tourist, limit=3):
            print(f"      • {place.name:<20} score={score:.3f}  "
                  f"{place.get_stars()} {place.rating}/5")

    separator("8. Favoris, visites & recommandations mises à jour")
    places = system.get_all_places()
    alice.add_favorite(places[0])
    alice.mark_visited(places[0])
    print(f"\n   Profil Alice : {alice.get_profile()}")
    print(f"   (« {places[0].name} » est désormais exclu de ses futures recommandations)")
    for place, score in system.recommend_with_scores(alice, limit=3):
        print(f"      • {place.name:<20} score={score:.3f}")

    separator("9. Top 5 destinations toutes catégories confondues")
    for i, p in enumerate(system.top_rated(5), 1):
        print(f"   {i}. {p.name} — {p.get_stars()} {p.rating}/5")


def main():
    print("╔═══════════════════════════════════════════════════╗")
    print("║   ☽  AJI ZORNA – Smart Tourism Morocco  (Python)       ║")
    print("║      SQLite + Moteur de Recommandation Dynamique  ║")
    print("╚═══════════════════════════════════════════════════╝")

    show_live_database_section()
    show_recommendation_engine_section()

    print("\n╔═══════════════════════════════════════════════════╗")
    print("║  ✅ Démonstration terminée avec succès !           ║")
    print("║  ▶  Lancez tkinter_app.py pour le dashboard GUI   ║")
    print("╚═══════════════════════════════════════════════════╝\n")


if __name__ == "__main__":
    main()


    import os

# Hna Python kay-check wash khddam f sserver d Vercel wlla f l-PC
IS_SERVER = "VERCEL" in os.environ

if not IS_SERVER:
    # --- 7tt hna ga3 l-code dial Tkinter dialk ---
    import tkinter as tk
    root = tk.Tk()
    root.title("Projet Touristique")
    # ... hadchi khasso ykhdem ghir f l-PC dialk wlla dial l-oustada
    root.mainloop()
else:
    # --- Hna shno y-tra f l-server (f l-internet) ---
    # Python ghir ghadi y-sifet d-data l Express bla ma y-7al 7ta window
    print("Khddam f sserver: Pomijam Tkinter")

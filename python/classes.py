"""
═══════════════════════════════════════════════════════════
  MITA – Smart Tourism Morocco  |  classes.py
  Partie Python – Programmation Orientée Objet (POO)

  Ce fichier définit toutes les classes du projet :
    1. Tourist     → représente un touriste avec ses préférences
    2. Place       → représente une destination touristique
    3. RecommendationSystem → moteur de recommandation (scoring dynamique)
═══════════════════════════════════════════════════════════
"""

try:
    # Import optionnel : permet à RecommendationSystem de fusionner
    # les destinations "live" venant de tourism.db (voir load_from_db()).
    from db_connector import fetch_tours
except ImportError:
    fetch_tours = None


# ═══════════════════════════════════
#  CLASSE 1 : Tourist (Touriste)
# ═══════════════════════════════════
class Tourist:
    """
    Représente un touriste qui utilise l'application.
    
    Attributs :
        name (str)       : Nom complet du touriste
        mood (str)       : Humeur / préférence de voyage
                           Valeurs possibles :
                           'adventure', 'relax', 'culture', 'food'
        favorites (list) : Liste des destinations favorites
        visited  (list)  : Liste des destinations déjà visitées
    """

    # Humeurs valides acceptées par le système
    VALID_MOODS = ['adventure', 'relax', 'culture', 'food']

    def __init__(self, name: str, mood: str = 'adventure'):
        """
        Constructeur — crée un nouveau touriste.
        
        Paramètres :
            name (str) : Nom du touriste (ex: "Alice")
            mood (str) : Humeur de voyage (défaut: 'adventure')
        """
        self.name      = name.strip().title()  # Capitaliser le nom
        self.mood      = mood.lower().strip()  # Normaliser l'humeur
        self.favorites = []                    # Liste vide au départ
        self.visited   = []                    # Aucune ville visitée

        # Valider l'humeur fournie
        if self.mood not in self.VALID_MOODS:
            print(f"⚠  Humeur '{mood}' non reconnue. Humeurs valides : {self.VALID_MOODS}")
            self.mood = 'adventure'  # Valeur par défaut

    def set_mood(self, new_mood: str) -> None:
        """
        Change l'humeur du touriste.
        
        Paramètre :
            new_mood (str) : Nouvelle humeur (doit être dans VALID_MOODS)
        """
        new_mood = new_mood.lower().strip()
        if new_mood in self.VALID_MOODS:
            old_mood  = self.mood
            self.mood = new_mood
            print(f"✅ Humeur mise à jour : '{old_mood}' → '{self.mood}'")
        else:
            print(f"❌ Humeur invalide '{new_mood}'. Options : {self.VALID_MOODS}")

    def add_favorite(self, place) -> None:
        """
        Ajoute une destination aux favoris.
        
        Paramètre :
            place (Place) : Instance de la classe Place
        """
        if place not in self.favorites:
            self.favorites.append(place)
            print(f"♥  '{place.name}' ajouté aux favoris de {self.name}!")
        else:
            print(f"ℹ  '{place.name}' est déjà dans vos favoris.")

    def mark_visited(self, place) -> None:
        """
        Marque une destination comme visitée.
        
        Paramètre :
            place (Place) : Instance de la classe Place
        """
        if place not in self.visited:
            self.visited.append(place)
            print(f"✈  {self.name} a visité '{place.name}'!")
        else:
            print(f"ℹ  {self.name} a déjà visité '{place.name}'.")

    def get_profile(self) -> dict:
        """
        Retourne le profil complet du touriste sous forme de dictionnaire.
        
        Retour :
            dict : Informations du touriste
        """
        return {
            'name':       self.name,
            'mood':       self.mood,
            'favorites':  [p.name for p in self.favorites],
            'visited':    [p.name for p in self.visited],
            'nb_favs':    len(self.favorites),
            'nb_visited': len(self.visited),
        }

    def __str__(self) -> str:
        """Représentation lisible du touriste."""
        return (f"🧳 Touriste : {self.name} | "
                f"Humeur : {self.mood} | "
                f"Favoris : {len(self.favorites)} | "
                f"Visités : {len(self.visited)}")

    def __repr__(self) -> str:
        """Représentation technique (pour le debugging)."""
        return f"Tourist(name='{self.name}', mood='{self.mood}')"


# ═══════════════════════════════════
#  CLASSE 2 : Place (Destination)
# ═══════════════════════════════════
class Place:
    """
    Représente une destination touristique marocaine.
    
    Attributs :
        name        (str)   : Nom de la destination (ex: "Marrakech")
        city        (str)   : Ville/région
        category    (list)  : Liste d'humeurs compatibles
        rating      (float) : Note sur 5.0
        price       (str)   : Niveau de prix ('économique', 'moyen', 'haut')
        description (str)   : Description courte
        highlights  (list)  : Points forts de la destination
    """

    def __init__(self, name: str, city: str, category: list,
                 rating: float = 4.5, price: str = 'moyen',
                 description: str = '', highlights: list = None):
        """
        Constructeur — crée une nouvelle destination.
        
        Paramètres :
            name        (str)   : Nom de la destination
            city        (str)   : Ville/région de la destination
            category    (list)  : Humeurs compatibles ex: ['adventure', 'culture']
            rating      (float) : Note de 0 à 5 (défaut: 4.5)
            price       (str)   : Niveau tarifaire (défaut: 'moyen')
            description (str)   : Description (défaut: chaîne vide)
            highlights  (list)  : Points d'intérêt (défaut: liste vide)
        """
        self.name        = name
        self.city        = city
        self.category    = [c.lower() for c in category]  # Normaliser en minuscules
        self.rating      = max(0.0, min(5.0, float(rating)))  # Limiter entre 0 et 5
        self.price       = price.lower()
        self.description = description
        self.highlights  = highlights or []  # Si None, utiliser liste vide

    def is_compatible(self, mood: str) -> bool:
        """
        Vérifie si la destination correspond à une humeur donnée.
        
        Paramètre :
            mood (str) : Humeur à vérifier
            
        Retour :
            bool : True si compatible, False sinon
        """
        return mood.lower() in self.category

    def get_stars(self) -> str:
        """
        Retourne une représentation visuelle de la note (étoiles).
        
        Retour :
            str : Étoiles (ex: "⭐⭐⭐⭐⭐")
        """
        full_stars  = int(self.rating)           # étoiles pleines
        half_star   = 1 if self.rating % 1 >= 0.5 else 0  # demi-étoile
        return '⭐' * full_stars + ('✦' * half_star)

    def __str__(self) -> str:
        """Représentation lisible de la destination."""
        categories_str = ', '.join(self.category)
        return (f"📍 {self.name} ({self.city}) | "
                f"{self.get_stars()} {self.rating}/5 | "
                f"Prix: {self.price} | "
                f"Catégories: {categories_str}")

    def __repr__(self) -> str:
        """Représentation technique."""
        return f"Place(name='{self.name}', city='{self.city}', rating={self.rating})"

    def to_dict(self) -> dict:
        """
        Convertit la destination en dictionnaire (utile pour JSON).
        
        Retour :
            dict : Données de la destination
        """
        return {
            'name':        self.name,
            'city':        self.city,
            'category':    self.category,
            'rating':      self.rating,
            'price':       self.price,
            'description': self.description,
            'highlights':  self.highlights,
        }


# ═══════════════════════════════════════════════
#  CLASSE 3 : RecommendationSystem
#  Moteur de recommandation de destinations
# ═══════════════════════════════════════════════
class RecommendationSystem:
    """
    Système de recommandation de destinations touristiques.
    
    Ce système :
    - Stocke toutes les destinations disponibles
    - Filtre les destinations selon l'humeur du touriste
    - Trie par note décroissante
    - Exclut les destinations déjà visitées
    
    Attributs :
        places (list) : Liste de toutes les destinations disponibles
    """

    def __init__(self):
        """
        Constructeur — initialise le système avec les destinations marocaines.
        Les destinations sont créées comme instances de la classe Place.
        """
        # Créer toutes les destinations (instances de Place)
        self.places = [
            Place(
                name        = 'Marrakech',
                city        = 'Marrakech-Safi',
                category    = ['culture', 'food', 'adventure'],
                rating      = 4.9,
                price       = 'moyen',
                description = 'Médina vibrante, souks colorés et cuisine authentique.',
                highlights  = ['Djemaa el-Fna', 'Jardins Majorelle', 'Hammam'],
            ),
            Place(
                name        = 'Sahara Desert',
                city        = 'Errachidia',
                category    = ['adventure', 'relax'],
                rating      = 5.0,
                price       = 'haut',
                description = 'Nuits étoilées et dunes de sable dorées infinies.',
                highlights  = ['Erg Chebbi', 'Balade chameau', 'Camp étoilé'],
            ),
            Place(
                name        = 'Chefchaouen',
                city        = 'Tanger-Tétouan',
                category    = ['relax', 'culture'],
                rating      = 4.8,
                price       = 'économique',
                description = 'La Perle Bleue du Rif, ruelles bleues magiques.',
                highlights  = ['Médina bleue', 'Kasbah', 'Cascades d\'Akchour'],
            ),
            Place(
                name        = 'Essaouira',
                city        = 'Marrakech-Safi',
                category    = ['relax', 'adventure'],
                rating      = 4.7,
                price       = 'économique',
                description = 'Charme côtier, surf et musique Gnaoua.',
                highlights  = ['Remparts UNESCO', 'Port de pêche', 'Surf'],
            ),
            Place(
                name        = 'Fès',
                city        = 'Fès-Meknès',
                category    = ['culture', 'food'],
                rating      = 4.8,
                price       = 'moyen',
                description = 'Plus ancienne médina du monde, spiritualité et artisanat.',
                highlights  = ['Médina UNESCO', 'Tanneries Chouara', 'Al-Qarawiyyin'],
            ),
            Place(
                name        = 'Atlas Mountains',
                city        = 'Marrakech-Safi',
                category    = ['adventure', 'relax'],
                rating      = 4.9,
                price       = 'moyen',
                description = 'Trekking, villages berbères et Toubkal 4167m.',
                highlights  = ['Jbel Toubkal', 'Vallée Ourika', 'Culture Amazigh'],
            ),
            Place(
                name        = 'Agadir',
                city        = 'Souss-Massa',
                category    = ['relax', 'food'],
                rating      = 4.5,
                price       = 'moyen',
                description = 'Station balnéaire moderne, plage et soleil garanti.',
                highlights  = ['Plage 10km', 'Marina', 'Souk El Had'],
            ),
            Place(
                name        = 'Ouarzazate',
                city        = 'Drâa-Tafilalet',
                category    = ['adventure', 'culture'],
                rating      = 4.6,
                price       = 'moyen',
                description = 'La porte du désert, kasbahs et décors de cinéma.',
                highlights  = ['Aït Ben Haddou', 'Studios Atlas', 'Kasbah Taourirt'],
            ),
            Place(
                name        = 'Rabat',
                city        = 'Rabat-Salé',
                category    = ['culture', 'food'],
                rating      = 4.4,
                price       = 'moyen',
                description = 'Capitale moderne avec histoire millénaire.',
                highlights  = ['Tour Hassan', 'Kasbah Oudayas', 'Musée archéologique'],
            ),
            Place(
                name        = 'Dades Valley',
                city        = 'Drâa-Tafilalet',
                category    = ['adventure', 'relax'],
                rating      = 4.7,
                price       = 'économique',
                description = 'Gorges spectaculaires, kasbahs et paysages à couper le souffle.',
                highlights  = ['Gorges du Dadès', 'Route des kasbahs', 'Roses de Kelaat'],
            ),
            Place(
                name        = 'Merzouga',
                city        = 'Drâa-Tafilalet',
                category    = ['adventure', 'culture'],
                rating      = 4.9,
                price       = 'moyen',
                description = 'Porte d\'entrée mythique de l\'Erg Chebbi et de ses dunes géantes.',
                highlights  = ['Dunes de l\'Erg Chebbi', 'Bivouac berbère', 'Lac Dayet Srji'],
            ),
            Place(
                name        = 'Dakhla',
                city        = 'Dakhla-Oued Ed-Dahab',
                category    = ['adventure', 'relax'],
                rating      = 4.8,
                price       = 'moyen',
                description = 'Lagune turquoise du Sahara atlantique, paradis du kitesurf.',
                highlights  = ['Lagune de Dakhla', 'Kitesurf & Windsurf', 'Point de vue de la Dune Blanche'],
            ),
            Place(
                name        = 'Tanger',
                city        = 'Tanger-Tétouan-Al Hoceïma',
                category    = ['culture', 'food'],
                rating      = 4.6,
                price       = 'moyen',
                description = 'Ville blanche entre deux mers, carrefour d\'artistes et d\'écrivains.',
                highlights  = ['Grotte d\'Hercule', 'Kasbah de Tanger', 'Café Hafa'],
            ),
            Place(
                name        = 'Casablanca',
                city        = 'Casablanca-Settat',
                category    = ['culture', 'food'],
                rating      = 4.3,
                price       = 'moyen',
                description = 'Capitale économique moderne, mélange d\'Art déco et de modernité.',
                highlights  = ['Mosquée Hassan II', 'Corniche d\'Ain Diab', 'Quartier Habous'],
            ),
            Place(
                name        = 'Meknès',
                city        = 'Fès-Meknès',
                category    = ['culture', 'food'],
                rating      = 4.5,
                price       = 'économique',
                description = 'Ville impériale royale aux portes monumentales et greniers immenses.',
                highlights  = ['Bab Mansour', 'Mausolée Moulay Ismaïl', 'Ruines de Volubilis'],
            ),
            Place(
                name        = 'Ifrane',
                city        = 'Fès-Meknès',
                category    = ['relax', 'adventure'],
                rating      = 4.6,
                price       = 'moyen',
                description = 'La "Suisse du Maroc" : cèdres, chalets et air pur de montagne.',
                highlights  = ['Forêt de cèdres de l\'Atlas', 'Parc national d\'Ifrane', 'Lac de Sidi Ali'],
            ),
            Place(
                name        = 'Cascades d\'Ouzoud',
                city        = 'Béni Mellal-Khénifra',
                category    = ['adventure', 'relax'],
                rating      = 4.8,
                price       = 'économique',
                description = 'Les plus hautes cascades du Maroc, entourées de singes magots.',
                highlights  = ['Chute principale 110m', 'Balade en barque', 'Singes magots'],
            ),
            Place(
                name        = 'Taghazout',
                city        = 'Souss-Massa',
                category    = ['relax', 'adventure'],
                rating      = 4.7,
                price       = 'économique',
                description = 'Village de surfeurs décontracté sur la côte atlantique.',
                highlights  = ['Spots de surf', 'Anchor Point', 'Coucher de soleil sur l\'océan'],
            ),
            Place(
                name        = 'Asilah',
                city        = 'Tanger-Tétouan-Al Hoceïma',
                category    = ['culture', 'relax'],
                rating      = 4.5,
                price       = 'économique',
                description = 'Médina fortifiée couverte de fresques murales colorées.',
                highlights  = ['Remparts portugais', 'Fresques murales', 'Festival des arts'],
            ),
            Place(
                name        = 'Tafraoute',
                city        = 'Souss-Massa',
                category    = ['adventure', 'culture'],
                rating      = 4.6,
                price       = 'économique',
                description = 'Vallée rose de l\'Anti-Atlas, villages berbères et rochers peints.',
                highlights  = ['Vallée d\'Ammeln', 'Rochers peints de Napoléon Bonaparte', 'Palmeraie'],
            ),
            Place(
                name        = 'Imlil',
                city        = 'Marrakech-Safi',
                category    = ['adventure', 'relax'],
                rating      = 4.8,
                price       = 'économique',
                description = 'Village de départ vers le Toubkal, cœur du trekking berbère.',
                highlights  = ['Ascension du Jbel Toubkal', 'Gîtes berbères', 'Vallée des Aït Mizane'],
            ),
        ]

    def get_all_places(self) -> list:
        """
        Retourne toutes les destinations disponibles.
        
        Retour :
            list : Liste de tous les objets Place
        """
        return self.places

    # ── Poids de l'algorithme de scoring ──
    # (ajustables sans casser le reste du moteur)
    MATCH_WEIGHT  = 0.70   # importance de la pertinence de l'humeur
    RATING_WEIGHT = 0.30   # importance de la note globale

    def score_place(self, place, mood: str) -> float:
        """
        Calcule un score dynamique (0.0 → 1.0) qui mesure à quel point
        une destination correspond à une humeur donnée.

        Algorithme de scoring :
            1. Pertinence de l'humeur (mood_match) :
               - 0.0 si l'humeur n'est pas du tout dans les catégories
               - Sinon, plus l'humeur apparaît TÔT dans la liste des
                 catégories de la destination, plus elle est "dominante"
                 pour ce lieu → score de pertinence plus élevé.
                 Ex: category=['adventure','relax'] → 'adventure' est
                 la catégorie n°1 (dominante) donc mieux notée que 'relax'.
            2. Qualité de la destination (rating_score) :
               - La note (0-5) est normalisée sur 0-1.
            3. Score final = (pertinence * MATCH_WEIGHT) +
                              (note_normalisée * RATING_WEIGHT)

        Paramètres :
            place (Place) : Destination à évaluer
            mood  (str)   : Humeur du touriste

        Retour :
            float : Score entre 0.0 et 1.0 (0.0 = aucune correspondance)
        """
        mood = mood.lower().strip()

        if mood not in place.category:
            return 0.0

        # Pertinence selon la position dans la liste de catégories :
        # 1ère catégorie = 1.0, 2ème = 0.85, 3ème = 0.70, etc. (plancher à 0.5)
        position = place.category.index(mood)
        mood_match = max(1.0 - (position * 0.15), 0.5)

        rating_score = place.rating / 5.0

        final_score = (mood_match * self.MATCH_WEIGHT) + (rating_score * self.RATING_WEIGHT)
        return round(final_score, 4)

    def recommend(self, tourist: Tourist, limit: int = 5) -> list:
        """
        Recommande des destinations adaptées à l'humeur du touriste,
        grâce à un score dynamique (et non plus un simple filtre binaire).

        Algorithme :
            1. Calculer un score de correspondance pour chaque destination
               (voir score_place) — combine pertinence de l'humeur + note
            2. Exclure les destinations sans correspondance (score = 0)
               ou déjà visitées par le touriste
            3. Trier par score décroissant (meilleur match en premier)
            4. Limiter au nombre demandé

        Paramètres :
            tourist (Tourist) : Le touriste pour lequel recommander
            limit   (int)     : Nombre max de recommandations (défaut: 5)

        Retour :
            list : Liste triée des destinations recommandées (les mieux
                   notées / les plus pertinentes en premier)
        """
        mood = tourist.mood
        visited_names = {p.name for p in tourist.visited}  # set pour O(1) lookup

        # Étape 1 & 2 : Scorer, puis exclure les non-pertinents et les visités
        scored = [
            (place, self.score_place(place, mood))
            for place in self.places
            if place.name not in visited_names
        ]
        scored = [(place, s) for place, s in scored if s > 0.0]

        # Étape 3 : Trier par score dynamique décroissant
        scored.sort(key=lambda pair: pair[1], reverse=True)

        # Étape 4 : Limiter le nombre de résultats
        return [place for place, _score in scored[:limit]]

    def recommend_with_scores(self, tourist: Tourist, limit: int = 5) -> list:
        """
        Identique à recommend(), mais retourne aussi le score de chaque
        destination — pratique pour l'affichage dans l'interface Tkinter
        ('Smart Recommendation Tester').

        Retour :
            list[tuple(Place, float)] : Paires (destination, score)
        """
        mood = tourist.mood
        visited_names = {p.name for p in tourist.visited}

        scored = [
            (place, self.score_place(place, mood))
            for place in self.places
            if place.name not in visited_names
        ]
        scored = [(place, s) for place, s in scored if s > 0.0]
        scored.sort(key=lambda pair: pair[1], reverse=True)

        return scored[:limit]

    def load_from_db(self) -> int:
        """
        Enrichit le moteur de recommandation avec les destinations LIVE
        stockées dans tourism.db (table 'tours', alimentée par le
        backend Node.js / l'interface admin).

        Les destinations déjà présentes (par nom) ne sont pas dupliquées :
        seules les nouvelles entrées de la base sont ajoutées à self.places.

        Retour :
            int : Nombre de nouvelles destinations ajoutées depuis la DB
        """
        if fetch_tours is None:
            print("⚠  db_connector indisponible : chargement DB ignoré.")
            return 0

        try:
            db_tours = fetch_tours()
        except FileNotFoundError as e:
            print(f"⚠  {e}")
            return 0
        except Exception as e:
            print(f"⚠  Erreur de lecture de tourism.db : {e}")
            return 0

        existing_names = {p.name.lower() for p in self.places}
        added = 0

        for row in db_tours:
            if row['name'].lower() in existing_names:
                continue  # déjà présent dans la liste curée

            place = Place(
                name        = row['name'],
                city        = row.get('city') or 'Maroc',
                category    = row.get('category') or ['culture'],
                rating      = row.get('rating') or 4.0,
                price       = (row.get('price') or 'moyen'),
                description = row.get('description') or '',
                highlights  = row.get('highlights') or [],
            )
            self.places.append(place)
            existing_names.add(place.name.lower())
            added += 1

        return added

    def search_by_name(self, keyword: str) -> list:
        """
        Recherche des destinations par nom (insensible à la casse).
        
        Paramètre :
            keyword (str) : Mot-clé de recherche
            
        Retour :
            list : Destinations dont le nom contient le mot-clé
        """
        keyword = keyword.lower().strip()
        return [
            place for place in self.places
            if keyword in place.name.lower()
        ]

    def filter_by_price(self, price_level: str) -> list:
        """
        Filtre les destinations par niveau de prix.
        
        Paramètre :
            price_level (str) : 'économique', 'moyen' ou 'haut'
            
        Retour :
            list : Destinations correspondant au budget
        """
        return [
            place for place in self.places
            if place.price == price_level.lower()
        ]

    def top_rated(self, n: int = 3) -> list:
        """
        Retourne les N meilleures destinations par note.
        
        Paramètre :
            n (int) : Nombre de destinations à retourner (défaut: 3)
            
        Retour :
            list : Les N meilleures destinations triées
        """
        sorted_places = sorted(self.places, key=lambda p: p.rating, reverse=True)
        return sorted_places[:n]

    def display_recommendations(self, tourist: Tourist, limit: int = 5) -> None:
        """
        Affiche les recommandations dans la console de façon lisible.
        
        Paramètres :
            tourist (Tourist) : Le touriste
            limit   (int)     : Nombre de recommandations
        """
        recs = self.recommend(tourist, limit)

        print(f"\n{'═' * 55}")
        print(f"  🌍 Recommandations pour {tourist.name}")
        print(f"  💫 Humeur : {tourist.mood.upper()}")
        print(f"{'═' * 55}")

        if not recs:
            print("  ⚠  Aucune destination disponible pour cette humeur.")
        else:
            for i, place in enumerate(recs, start=1):
                print(f"\n  {i}. {place.name}")
                print(f"     📍 {place.city}")
                print(f"     {place.get_stars()} {place.rating}/5 | Prix : {place.price}")
                print(f"     ✏  {place.description}")
                if place.highlights:
                    highlights_str = ' • '.join(place.highlights[:3])
                    print(f"     ✦  {highlights_str}")

        print(f"\n{'═' * 55}\n")

    def __len__(self) -> int:
        """Retourne le nombre total de destinations."""
        return len(self.places)

    def __str__(self) -> str:
        """Représentation du système."""
        return f"🗺  RecommendationSystem ({len(self.places)} destinations chargées)"

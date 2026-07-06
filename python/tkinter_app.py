"""
═══════════════════════════════════════════════════════════
  aji zorna – Smart Tourism Morocco  |  tkinter_app.py
  Dashboard Administrateur Desktop (Tkinter)

  Panneaux de l'Admin Dashboard :
    1.  Recommandation   → Smart Recommendation Tester
                              (dropdown d'humeur + scoring dynamique)
    2.  Destinations     → Destinations Viewer (grille complète,
                              fusion données curées + live tourism.db)
    3.  Réservations     → Live Booking Tracker
                              (lecture directe de tourism.db)

  Connexion base de données :  db_connector.py
  Lancement recommandé      : python python/tkinter_app.py
                               (depuis la racine du projet)
═══════════════════════════════════════════════════════════
"""

import tkinter as tk
from tkinter import ttk, messagebox

from classes import Tourist, RecommendationSystem
import db_connector


# ═══════════════════════════════════════════════════════
#  PALETTE DE COULEURS (thème désert marocain)
# ═══════════════════════════════════════════════════════
COLORS = {
    'bg':           '#1A1208',   # fond sombre (nuit désert)
    'surface':      '#2D1F0F',   # surface des cartes
    'surface2':     '#3D2A15',   # surface secondaire
    'terracotta':   '#C4622D',   # accent principal
    'gold':         '#D4A017',   # doré
    'sand':         '#E8D5B0',   # texte principal
    'sand_light':   '#F5ECD7',   # texte clair
    'text_muted':   '#8A6D5E',   # texte atténué
    'success':      '#4CAF50',   # vert succès
    'danger':       '#E05D44',   # rouge alerte
    'border':       '#3D2A15',   # couleur des bordures
}

MOOD_LABELS = {
    'adventure': '🥾 Adventure — Aventure & Exploration',
    'relax':     '🌿 Relax — Calme & Nature',
    'culture':   '🏛 Culture — Histoire & Art',
    'food':      '🍽 Food — Gastronomie & Saveurs',
}


# ═══════════════════════════════════════════════════════
#  CLASSE PRINCIPALE : MITAApp
# ═══════════════════════════════════════════════════════
class MITAApp:
    """
    Application graphique principale MITA — Admin Dashboard.
    Gère toute l'interface Tkinter (3 onglets) et les interactions.
    """

    def __init__(self, root: tk.Tk):
        self.root    = root
        self.system  = RecommendationSystem()   # Moteur de recommandation
        self.tourist = None
        self.results = []                       # Résultats courants (avec scores)

        # Fusionner les destinations live de tourism.db dès le démarrage
        self._db_added = 0
        try:
            self._db_added = self.system.load_from_db()
            self._db_ok = True
        except Exception:
            self._db_ok = False

        self._setup_window()
        self._create_styles()
        self._build_ui()

    # ─── Configuration de la fenêtre ───
    def _setup_window(self):
        self.root.title("☽ AJI ZORNA – Smart Tourism Morocco | Admin Dashboard")
        self.root.geometry("1100x760")
        self.root.minsize(880, 620)
        self.root.configure(bg=COLORS['bg'])
        self.root.option_add('*Font', 'Helvetica 10')

        self.root.update_idletasks()
        x = (self.root.winfo_screenwidth()  - 1100) // 2
        y = (self.root.winfo_screenheight() - 760) // 2
        self.root.geometry(f"1100x760+{x}+{y}")

    # ─── Styles ttk personnalisés ───
    def _create_styles(self):
        style = ttk.Style()
        style.theme_use('clam')

        style.configure('Custom.Treeview',
            background      = COLORS['surface'],
            foreground      = COLORS['sand'],
            fieldbackground = COLORS['surface'],
            borderwidth     = 0,
            rowheight       = 46,
            font            = ('Helvetica', 10),
        )
        style.configure('Custom.Treeview.Heading',
            background  = COLORS['surface2'],
            foreground  = COLORS['gold'],
            font        = ('Helvetica', 10, 'bold'),
            relief      = 'flat',
            borderwidth = 0,
        )
        style.map('Custom.Treeview',
            background = [('selected', COLORS['terracotta'])],
            foreground = [('selected', COLORS['sand_light'])],
        )

        style.configure('Custom.Vertical.TScrollbar',
            background  = COLORS['surface2'],
            troughcolor = COLORS['bg'],
            arrowcolor  = COLORS['terracotta'],
            borderwidth = 0,
        )

        # Notebook (onglets)
        style.configure('Custom.TNotebook',
            background  = COLORS['bg'],
            borderwidth = 0,
        )
        style.configure('Custom.TNotebook.Tab',
            background  = COLORS['surface2'],
            foreground  = COLORS['text_muted'],
            padding     = (18, 10),
            font        = ('Helvetica', 10, 'bold'),
        )
        style.map('Custom.TNotebook.Tab',
            background = [('selected', COLORS['terracotta'])],
            foreground = [('selected', COLORS['sand_light'])],
        )

        # Combobox (dropdown d'humeur)
        style.configure('Custom.TCombobox',
            fieldbackground = COLORS['surface2'],
            background      = COLORS['surface2'],
            foreground      = COLORS['sand_light'],
            arrowcolor      = COLORS['gold'],
            borderwidth     = 0,
        )

    # ─── Construction de l'interface ───
    def _build_ui(self):
        self._build_header()

        # ── Notebook (les 3 panneaux du dashboard) ──
        self.notebook = ttk.Notebook(self.root, style='Custom.TNotebook')
        self.notebook.pack(fill='both', expand=True, padx=14, pady=(10, 0))

        self.tab_recommend = tk.Frame(self.notebook, bg=COLORS['bg'])
        self.tab_places    = tk.Frame(self.notebook, bg=COLORS['bg'])
        self.tab_bookings  = tk.Frame(self.notebook, bg=COLORS['bg'])

        self.notebook.add(self.tab_recommend, text='🎯  Recommandation')
        self.notebook.add(self.tab_places,    text='🗺  Destinations')
        self.notebook.add(self.tab_bookings,  text='📋  Réservations')

        self._build_recommend_tab(self.tab_recommend)
        self._build_places_tab(self.tab_places)
        self._build_bookings_tab(self.tab_bookings)

        # ── Barre de statut ──
        self.status_var = tk.StringVar(value="👋 Bienvenue sur le tableau de bord admin MITA.")
        status_bar = tk.Label(self.root,
            textvariable = self.status_var,
            font         = ('Helvetica', 9),
            bg           = COLORS['surface2'],
            fg           = COLORS['text_muted'],
            anchor       = 'w',
            padx         = 12,
            pady         = 6,
        )
        status_bar.pack(fill='x', side='bottom')

        # Charger les données live au démarrage
        self._refresh_places()
        self._refresh_bookings()

    # ─── En-tête global + indicateur de connexion DB ───
    def _build_header(self):
        header = tk.Frame(self.root, bg=COLORS['surface'], pady=14)
        header.pack(fill='x')

        title_box = tk.Frame(header, bg=COLORS['surface'])
        title_box.pack(side='left', padx=20)

        tk.Label(title_box,
            text = "☽  AJI ZORNA — Admin Dashboard",
            font = ('Georgia', 20, 'bold'),
            bg   = COLORS['surface'],
            fg   = COLORS['gold'],
        ).pack(anchor='w')

        tk.Label(title_box,
            text = "✦  Destinations · Réservations · Recommandations intelligentes  ✦",
            font = ('Helvetica', 9),
            bg   = COLORS['surface'],
            fg   = COLORS['text_muted'],
        ).pack(anchor='w')

        # Indicateur de connexion à tourism.db (droite)
        db_box = tk.Frame(header, bg=COLORS['surface'])
        db_box.pack(side='right', padx=20)

        dot_color = COLORS['success'] if self._db_ok else COLORS['danger']
        dot_text  = "● tourism.db connectée" if self._db_ok else "● tourism.db introuvable"

        self.db_status_label = tk.Label(db_box,
            text = dot_text,
            font = ('Helvetica', 10, 'bold'),
            bg   = COLORS['surface'],
            fg   = dot_color,
        )
        self.db_status_label.pack(anchor='e')

        tk.Label(db_box,
            text = db_connector.get_db_path(),
            font = ('Helvetica', 8),
            bg   = COLORS['surface'],
            fg   = COLORS['text_muted'],
        ).pack(anchor='e')

    
    #  ONGLET 1 : SMART RECOMMENDATION TESTER
   
    def _build_recommend_tab(self, parent):
        main_frame = tk.Frame(parent, bg=COLORS['bg'])
        main_frame.pack(fill='both', expand=True, padx=6, pady=10)

        # Colonne gauche – Formulaire
        left = tk.Frame(main_frame, bg=COLORS['surface'], bd=0,
                        highlightthickness=1, highlightbackground=COLORS['border'])
        left.pack(side='left', fill='y', padx=(0, 10), ipadx=16, ipady=10)
        left.pack_propagate(False)
        left.configure(width=300)

        def label(parent_, text, size=10, color=None):
            return tk.Label(parent_, text=text, font=('Helvetica', size),
                             bg=COLORS['surface'], fg=color or COLORS['sand'], anchor='w')

        label(left, "🧳  PROFIL DU TOURISTE", 11, COLORS['gold']).pack(fill='x', pady=(12, 6))
        tk.Frame(left, bg=COLORS['gold'], height=1).pack(fill='x', pady=(0, 14))

        label(left, "Prénom :").pack(fill='x', pady=(0, 4))
        self.name_var = tk.StringVar(value="")
        tk.Entry(left, textvariable=self.name_var, font=('Helvetica', 12),
                 bg=COLORS['surface2'], fg=COLORS['sand_light'],
                 insertbackground=COLORS['gold'], relief='flat', bd=0
        ).pack(fill='x', ipady=8, pady=(0, 14))

        # ── Dropdown menu pour l'humeur (Smart Recommendation Tester) ──
        label(left, "Humeur de voyage :").pack(fill='x', pady=(0, 6))
        self.mood_var = tk.StringVar(value='adventure')
        mood_dropdown = ttk.Combobox(left,
            textvariable = self.mood_var,
            values       = list(MOOD_LABELS.values()),
            state        = 'readonly',
            style        = 'Custom.TCombobox',
            font         = ('Helvetica', 10),
        )
        mood_dropdown.current(0)
        mood_dropdown.pack(fill='x', ipady=4, pady=(0, 14))
        # On stocke la valeur "brute" (adventure/relax/...) séparément de l'affichage
        self._mood_keys = list(MOOD_LABELS.keys())

        tk.Frame(left, bg=COLORS['border'], height=1).pack(fill='x', pady=6)
        label(left, "Nombre de résultats :").pack(fill='x', pady=(6, 6))
        self.limit_var = tk.IntVar(value=5)
        tk.Scale(left, variable=self.limit_var, from_=1, to=10, orient='horizontal',
                 bg=COLORS['surface'], fg=COLORS['sand'], troughcolor=COLORS['surface2'],
                 activebackground=COLORS['terracotta'], highlightthickness=0,
                 relief='flat', font=('Helvetica', 9)
        ).pack(fill='x', pady=(0, 14))

        tk.Button(left, text="🔍  Obtenir les recommandations",
            command=self._get_recommendations, font=('Helvetica', 11, 'bold'),
            bg=COLORS['terracotta'], fg=COLORS['sand_light'],
            activebackground='#9B4A1F', activeforeground=COLORS['sand_light'],
            relief='flat', bd=0, pady=10, cursor='hand2',
        ).pack(fill='x', pady=(0, 6))

        tk.Button(left, text="↺  Réinitialiser",
            command=self._reset_recommend, font=('Helvetica', 10),
            bg=COLORS['surface2'], fg=COLORS['text_muted'],
            activebackground=COLORS['border'], activeforeground=COLORS['sand'],
            relief='flat', bd=0, pady=7, cursor='hand2',
        ).pack(fill='x')

        tk.Frame(left, bg=COLORS['border'], height=1).pack(fill='x', pady=12)
        label(left, "📊  Moteur de scoring :", 10, COLORS['gold']).pack(fill='x')
        label(left, f"   {len(self.system)} destinations en mémoire", 9, COLORS['text_muted']).pack(fill='x')
        label(left, "   score = 70% pertinence humeur + 30% note", 9, COLORS['text_muted']).pack(fill='x')

        # Colonne droite – Résultats
        right = tk.Frame(main_frame, bg=COLORS['bg'])
        right.pack(side='left', fill='both', expand=True)

        results_header = tk.Frame(right, bg=COLORS['bg'])
        results_header.pack(fill='x', pady=(0, 8))
        self.rec_title = tk.Label(results_header, text="📍  Destinations recommandées",
            font=('Georgia', 14, 'bold'), bg=COLORS['bg'], fg=COLORS['sand'], anchor='w')
        self.rec_title.pack(side='left')
        self.rec_count_label = tk.Label(results_header, text="", font=('Helvetica', 10),
            bg=COLORS['bg'], fg=COLORS['text_muted'], anchor='e')
        self.rec_count_label.pack(side='right')

        tree_frame = tk.Frame(right, bg=COLORS['bg'])
        tree_frame.pack(fill='both', expand=True)

        self.rec_tree = ttk.Treeview(tree_frame, style='Custom.Treeview',
            columns=('rank', 'dest', 'city', 'score', 'rating', 'price'),
            show='headings', selectmode='browse')

        headers = {
            'rank':   ('#', 40, 'center'),
            'dest':   ('Destination', 170, 'w'),
            'city':   ('Région', 160, 'w'),
            'score':  ('Score', 90, 'center'),
            'rating': ('Note', 90, 'center'),
            'price':  ('Budget', 100, 'center'),
        }
        for col, (text, width, anchor) in headers.items():
            self.rec_tree.heading(col, text=text)
            self.rec_tree.column(col, width=width, anchor=anchor)

        scrollbar = ttk.Scrollbar(tree_frame, orient='vertical',
            command=self.rec_tree.yview, style='Custom.Vertical.TScrollbar')
        self.rec_tree.configure(yscrollcommand=scrollbar.set)
        self.rec_tree.pack(side='left', fill='both', expand=True)
        scrollbar.pack(side='right', fill='y')

        self.rec_tree.bind('<Double-1>', self._show_rec_detail)
        self.rec_tree.bind('<Return>', self._show_rec_detail)

        detail_frame = tk.Frame(right, bg=COLORS['surface'], pady=12, padx=14,
            highlightthickness=1, highlightbackground=COLORS['border'])
        detail_frame.pack(fill='x', pady=(8, 0))

        tk.Label(detail_frame, text="💡  Double-cliquez sur une destination pour voir ses détails",
            font=('Helvetica', 9, 'italic'), bg=COLORS['surface'], fg=COLORS['text_muted']
        ).pack(anchor='w')

        self.rec_detail_text = tk.Text(detail_frame, height=5, font=('Helvetica', 10),
            bg=COLORS['surface'], fg=COLORS['sand'], relief='flat', bd=0,
            wrap='word', state='disabled', pady=6)
        self.rec_detail_text.pack(fill='x')

    def _get_recommendations(self):
        """Lit le formulaire, calcule le score dynamique et affiche le classement."""
        name = self.name_var.get().strip()
        limit = self.limit_var.get()

        # Trouver l'humeur "brute" à partir du libellé affiché dans le dropdown
        selected_label = self.mood_var.get()
        mood = next((k for k, v in MOOD_LABELS.items() if v == selected_label), 'adventure')

        if not name:
            messagebox.showwarning("Champ requis", "⚠  Veuillez entrer un prénom pour continuer.")
            return

        self.tourist = Tourist(name=name, mood=mood)
        self.results = self.system.recommend_with_scores(self.tourist, limit=limit)

        for row in self.rec_tree.get_children():
            self.rec_tree.delete(row)

        if not self.results:
            self.status_var.set(f"⚠  Aucune destination trouvée pour l'humeur '{mood}'.")
            self.rec_count_label.config(text="0 résultat")
            return

        for i, (place, score) in enumerate(self.results, start=1):
            tag = 'odd' if i % 2 else 'even'
            self.rec_tree.insert('', 'end', values=(
                i, place.name, place.city, f"{score:.3f}",
                f"{place.rating}/5", place.price.capitalize(),
            ), tags=(tag,))

        self.rec_tree.tag_configure('odd', background=COLORS['surface'])
        self.rec_tree.tag_configure('even', background=COLORS['surface2'])

        self.rec_title.config(text=f"📍  Recommandations — {MOOD_LABELS.get(mood, mood)}")
        self.rec_count_label.config(text=f"{len(self.results)} résultat(s)")
        self.status_var.set(
            f"✅  {len(self.results)} recommandation(s) générée(s) pour {self.tourist.name} "
            f"(humeur : {mood})"
        )
        self._set_text(self.rec_detail_text, "")

    def _show_rec_detail(self, event=None):
        selection = self.rec_tree.selection()
        if not selection:
            return
        index = self.rec_tree.index(selection[0])
        if index >= len(self.results):
            return
        place, score = self.results[index]
        highlights = ' • '.join(place.highlights) if place.highlights else 'N/A'
        detail = (
            f"📍 {place.name}  |  {place.city}  |  Score de correspondance : {score:.3f}\n"
            f"{place.get_stars()} {place.rating}/5  |  Budget : {place.price.capitalize()}\n"
            f"✏  {place.description}\n"
            f"✦  Points forts : {highlights}"
        )
        self._set_text(self.rec_detail_text, detail)

    def _reset_recommend(self):
        self.name_var.set("")
        self.mood_var.set(MOOD_LABELS['adventure'])
        self.limit_var.set(5)
        self.tourist = None
        self.results = []
        for row in self.rec_tree.get_children():
            self.rec_tree.delete(row)
        self._set_text(self.rec_detail_text, "")
        self.rec_title.config(text="📍  Destinations recommandées")
        self.rec_count_label.config(text="")
        self.status_var.set("↺  Formulaire réinitialisé.")

    # ═══════════════════════════════════════════════════
    #  ONGLET 2 : DESTINATIONS VIEWER
    # ═══════════════════════════════════════════════════
    def _build_places_tab(self, parent):
        toolbar = tk.Frame(parent, bg=COLORS['bg'])
        toolbar.pack(fill='x', padx=6, pady=(10, 6))

        tk.Label(toolbar, text="🗺  Destinations Viewer", font=('Georgia', 14, 'bold'),
            bg=COLORS['bg'], fg=COLORS['sand']).pack(side='left')

        tk.Button(toolbar, text="🔄  Rafraîchir depuis tourism.db",
            command=self._refresh_places, font=('Helvetica', 9, 'bold'),
            bg=COLORS['terracotta'], fg=COLORS['sand_light'], relief='flat',
            bd=0, padx=12, pady=6, cursor='hand2',
        ).pack(side='right')

        self.places_count_label = tk.Label(toolbar, text="", font=('Helvetica', 10),
            bg=COLORS['bg'], fg=COLORS['text_muted'])
        self.places_count_label.pack(side='right', padx=14)

        # Filtre par humeur + recherche
        filter_bar = tk.Frame(parent, bg=COLORS['bg'])
        filter_bar.pack(fill='x', padx=6, pady=(0, 8))

        tk.Label(filter_bar, text="Filtrer par humeur :", font=('Helvetica', 9),
            bg=COLORS['bg'], fg=COLORS['text_muted']).pack(side='left', padx=(0, 6))

        self.places_filter_var = tk.StringVar(value='Toutes')
        filter_dropdown = ttk.Combobox(filter_bar, textvariable=self.places_filter_var,
            values=['Toutes'] + list(MOOD_LABELS.keys()), state='readonly',
            style='Custom.TCombobox', width=14, font=('Helvetica', 9))
        filter_dropdown.pack(side='left', padx=(0, 16))
        filter_dropdown.bind('<<ComboboxSelected>>', lambda e: self._refresh_places())

        tk.Label(filter_bar, text="Rechercher :", font=('Helvetica', 9),
            bg=COLORS['bg'], fg=COLORS['text_muted']).pack(side='left', padx=(0, 6))
        self.places_search_var = tk.StringVar(value='')
        search_entry = tk.Entry(filter_bar, textvariable=self.places_search_var,
            font=('Helvetica', 9), bg=COLORS['surface2'], fg=COLORS['sand_light'],
            insertbackground=COLORS['gold'], relief='flat', bd=0, width=24)
        search_entry.pack(side='left', ipady=3)
        search_entry.bind('<KeyRelease>', lambda e: self._refresh_places())

        # Grille (Treeview) des destinations
        tree_frame = tk.Frame(parent, bg=COLORS['bg'])
        tree_frame.pack(fill='both', expand=True, padx=6, pady=(0, 10))

        self.places_tree = ttk.Treeview(tree_frame, style='Custom.Treeview',
            columns=('name', 'city', 'rating', 'price', 'categories', 'source'),
            show='headings', selectmode='browse')

        headers = {
            'name':       ('Destination', 170, 'w'),
            'city':       ('Région', 170, 'w'),
            'rating':     ('Note', 80, 'center'),
            'price':      ('Budget', 110, 'center'),
            'categories': ('Catégories', 220, 'w'),
            'source':     ('Source', 90, 'center'),
        }
        for col, (text, width, anchor) in headers.items():
            self.places_tree.heading(col, text=text)
            self.places_tree.column(col, width=width, anchor=anchor)

        scrollbar = ttk.Scrollbar(tree_frame, orient='vertical',
            command=self.places_tree.yview, style='Custom.Vertical.TScrollbar')
        self.places_tree.configure(yscrollcommand=scrollbar.set)
        self.places_tree.pack(side='left', fill='both', expand=True)
        scrollbar.pack(side='right', fill='y')

    def _refresh_places(self):
        """
        Recharge la grille des destinations en fusionnant :
        - les destinations curées en Python (classes.py)
        - les destinations live de tourism.db (table 'tours')
        Une nouvelle instance de RecommendationSystem est utilisée pour
        garantir des données toujours à jour avec la base.
        """
        try:
            system = RecommendationSystem()
            added = system.load_from_db()
            self._db_ok = True
        except Exception:
            system = self.system
            added = 0
            self._db_ok = False

        # Reconstruire l'étiquette de statut DB dans l'en-tête
        if hasattr(self, 'db_status_label'):
            if self._db_ok:
                self.db_status_label.config(text="● tourism.db connectée", fg=COLORS['success'])
            else:
                self.db_status_label.config(text="● tourism.db introuvable", fg=COLORS['danger'])

        mood_filter = self.places_filter_var.get()
        search_term = self.places_search_var.get().strip().lower()

        for row in self.places_tree.get_children():
            self.places_tree.delete(row)

        # Noms des destinations curées "de base" pour marquer la provenance
        base_names = {p.name.lower() for p in RecommendationSystem().places}
        # (recalcul léger, mais garde le tag Source fiable même après un load_from_db)

        count = 0
        for i, place in enumerate(system.get_all_places()):
            if mood_filter != 'Toutes' and mood_filter not in place.category:
                continue
            if search_term and search_term not in place.name.lower() and search_term not in place.city.lower():
                continue

            source = 'Curée' if place.name.lower() in base_names else 'Live DB'
            tag = 'odd' if count % 2 == 0 else 'even'
            self.places_tree.insert('', 'end', values=(
                place.name, place.city, f"{place.get_stars()} {place.rating}",
                place.price.capitalize(), ', '.join(place.category), source,
            ), tags=(tag,))
            count += 1

        self.places_tree.tag_configure('odd', background=COLORS['surface'])
        self.places_tree.tag_configure('even', background=COLORS['surface2'])

        self.places_count_label.config(text=f"{count} destination(s) affichée(s)")
        msg = f"🗺  Destinations rafraîchies ({count} affichées)"
        if added:
            msg += f" — {added} nouvelle(s) depuis tourism.db"
        if hasattr(self, 'status_var'):
            self.status_var.set(msg)

    # ═══════════════════════════════════════════════════
    #  ONGLET 3 : LIVE BOOKING TRACKER
    # ═══════════════════════════════════════════════════
    def _build_bookings_tab(self, parent):
        toolbar = tk.Frame(parent, bg=COLORS['bg'])
        toolbar.pack(fill='x', padx=6, pady=(10, 6))

        tk.Label(toolbar, text="📋  Live Booking Tracker", font=('Georgia', 14, 'bold'),
            bg=COLORS['bg'], fg=COLORS['sand']).pack(side='left')

        tk.Button(toolbar, text="🔄  Rafraîchir",
            command=self._refresh_bookings, font=('Helvetica', 9, 'bold'),
            bg=COLORS['terracotta'], fg=COLORS['sand_light'], relief='flat',
            bd=0, padx=12, pady=6, cursor='hand2',
        ).pack(side='right')

        self.bookings_summary_label = tk.Label(toolbar, text="", font=('Helvetica', 10),
            bg=COLORS['bg'], fg=COLORS['text_muted'])
        self.bookings_summary_label.pack(side='right', padx=14)

        # Filtre par statut
        filter_bar = tk.Frame(parent, bg=COLORS['bg'])
        filter_bar.pack(fill='x', padx=6, pady=(0, 8))

        tk.Label(filter_bar, text="Filtrer par statut :", font=('Helvetica', 9),
            bg=COLORS['bg'], fg=COLORS['text_muted']).pack(side='left', padx=(0, 6))

        self.booking_filter_var = tk.StringVar(value='Tous')
        filter_dropdown = ttk.Combobox(filter_bar, textvariable=self.booking_filter_var,
            values=['Tous', 'pending', 'confirmed', 'cancelled'], state='readonly',
            style='Custom.TCombobox', width=14, font=('Helvetica', 9))
        filter_dropdown.pack(side='left')
        filter_dropdown.bind('<<ComboboxSelected>>', lambda e: self._refresh_bookings())

        # Treeview des réservations (données live)
        tree_frame = tk.Frame(parent, bg=COLORS['bg'])
        tree_frame.pack(fill='both', expand=True, padx=6, pady=(0, 10))

        self.bookings_tree = ttk.Treeview(tree_frame, style='Custom.Treeview',
            columns=('id', 'destination', 'type', 'people', 'dates', 'status', 'created'),
            show='headings', selectmode='browse')

        headers = {
            'id':          ('#', 40, 'center'),
            'destination': ('Destination', 150, 'w'),
            'type':        ('Type', 110, 'w'),
            'people':      ('Pers.', 60, 'center'),
            'dates':       ('Dates', 170, 'center'),
            'status':      ('Statut', 100, 'center'),
            'created':     ('Créée le', 140, 'center'),
        }
        for col, (text, width, anchor) in headers.items():
            self.bookings_tree.heading(col, text=text)
            self.bookings_tree.column(col, width=width, anchor=anchor)

        scrollbar = ttk.Scrollbar(tree_frame, orient='vertical',
            command=self.bookings_tree.yview, style='Custom.Vertical.TScrollbar')
        self.bookings_tree.configure(yscrollcommand=scrollbar.set)
        self.bookings_tree.pack(side='left', fill='both', expand=True)
        scrollbar.pack(side='right', fill='y')

        self.bookings_empty_label = tk.Label(parent,
            text="ℹ  Aucune réservation trouvée dans tourism.db pour le moment.",
            font=('Helvetica', 10, 'italic'), bg=COLORS['bg'], fg=COLORS['text_muted'])

    def _refresh_bookings(self):
        """Recharge le tableau des réservations directement depuis tourism.db (live)."""
        for row in self.bookings_tree.get_children():
            self.bookings_tree.delete(row)
        self.bookings_empty_label.pack_forget()

        try:
            bookings = db_connector.fetch_bookings()
            self._db_ok = True
        except FileNotFoundError:
            bookings = []
            self._db_ok = False
        except Exception as e:
            bookings = []
            self._db_ok = False
            messagebox.showerror("Erreur base de données", str(e))

        if hasattr(self, 'db_status_label'):
            if self._db_ok:
                self.db_status_label.config(text="● tourism.db connectée", fg=COLORS['success'])
            else:
                self.db_status_label.config(text="● tourism.db introuvable", fg=COLORS['danger'])

        status_filter = self.booking_filter_var.get()

        count_shown = 0
        status_counts = {'pending': 0, 'confirmed': 0, 'cancelled': 0}

        for i, b in enumerate(bookings):
            status = (b.get('status') or 'pending').lower()
            if status in status_counts:
                status_counts[status] += 1

            if status_filter != 'Tous' and status != status_filter:
                continue

            dates = f"{b.get('date_from') or '—'} → {b.get('date_to') or '—'}"
            created = (b.get('created_at') or '')[:16]
            tag = 'odd' if count_shown % 2 == 0 else 'even'

            self.bookings_tree.insert('', 'end', values=(
                b.get('id'), b.get('destination'), b.get('tour_type') or '—',
                b.get('people') or 1, dates, status.capitalize(), created,
            ), tags=(tag,))
            count_shown += 1

        self.bookings_tree.tag_configure('odd', background=COLORS['surface'])
        self.bookings_tree.tag_configure('even', background=COLORS['surface2'])

        if not bookings:
            self.bookings_empty_label.pack(pady=20)

        self.bookings_summary_label.config(
            text=(f"Total : {len(bookings)}  |  En attente : {status_counts['pending']}  |  "
                  f"Confirmées : {status_counts['confirmed']}  |  Annulées : {status_counts['cancelled']}")
        )

        if hasattr(self, 'status_var'):
            self.status_var.set(f"📋  Réservations rafraîchies depuis tourism.db ({len(bookings)} au total).")

    # ─── Utilitaire commun ───
    def _set_text(self, widget: tk.Text, text: str):
        widget.config(state='normal')
        widget.delete('1.0', 'end')
        widget.insert('1.0', text)
        widget.config(state='disabled')


# ═══════════════════════════════════════════════════════
#  POINT D'ENTRÉE
# ═══════════════════════════════════════════════════════
if __name__ == "__main__":
    root = tk.Tk()
    app = MITAApp(root)
    root.mainloop()

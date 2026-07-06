const pptxgen = require("pptxgenjs");

// ══════════════════════════════════════════════
//  PALETTE — thème désert marocain (identité du projet AJI ZORNA)
// ══════════════════════════════════════════════
const DARK   = "1A1208"; // fond nuit désert (title/conclusion)
const TERRA  = "C4622D"; // terracotta (accent principal)
const GOLD   = "D4A017"; // doré (accent secondaire)
const SAND   = "E8D5B0"; // sable
const CREAM  = "FAF6EE"; // fond clair des slides de contenu
const CARD   = "FFFFFF"; // fond des cartes
const INKD   = "2D1F0F"; // texte sombre principal
const MUTED  = "8A6D5E"; // texte atténué
const WHITE  = "FFFFFF";

//const ICON = (name) => `icons/${name}.png`;
const ICON = (name) => "";
let pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.33 x 7.5 in
pres.author = "Ilyass";
pres.title = "AJI ZORNA - Soutenance de Projet de Fin de Module";

const PW = 13.333, PH = 7.5;

// ──────────────────────────────────────────────
//  HELPERS
// ──────────────────────────────────────────────
function newContentSlide() {
  let s = pres.addSlide();
  s.background = { color: CREAM };
  return s;
}

function addFooter(slide, slideNum) {
  slide.addText(`AJI ZORNA  •  Soutenance de Projet de Fin de Module`, {
    x: 0.6, y: PH - 0.45, w: 8, h: 0.3, fontFace: "Calibri",
    fontSize: 9, color: MUTED, align: "left", margin: 0,
  });
  slide.addText(`${slideNum} / 15`, {
    x: PW - 1.4, y: PH - 0.45, w: 0.8, h: 0.3, fontFace: "Calibri",
    fontSize: 9, color: MUTED, align: "right", margin: 0,
  });
}

function addHeader(slide, { kicker, title, icon }) {
  // Icon in colored circle (visual motif repeated across the deck)
  slide.addShape(pres.shapes.OVAL, {
    x: 0.6, y: 0.5, w: 0.72, h: 0.72, fill: { color: TERRA },
    shadow: { type: "outer", color: "000000", blur: 6, offset: 2, angle: 45, opacity: 0.18 },
  });
  slide.addImage({ path: ICON(icon), x: 0.82, y: 0.72, w: 0.28, h: 0.28 });

  slide.addText(kicker.toUpperCase(), {
    x: 1.5, y: 0.48, w: 9, h: 0.3, fontFace: "Calibri",
    fontSize: 12, bold: true, color: GOLD, charSpacing: 2, margin: 0,
  });
  slide.addText(title, {
    x: 1.5, y: 0.74, w: 11.2, h: 0.7, fontFace: "Cambria",
    fontSize: 26, bold: true, color: INKD, margin: 0, valign: "top",
  });
}

// Bullet rows with a check-in-circle motif (consistent across the deck)
function addBulletCard(slide, { x, y, w, h, items, title }) {
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x, y, w, h, rectRadius: 0.08, fill: { color: CARD },
    shadow: { type: "outer", color: "000000", blur: 8, offset: 2, angle: 45, opacity: 0.10 },
  });
  let cy = y + 0.28;
  if (title) {
    slide.addText(title, {
      x: x + 0.35, y: cy, w: w - 0.7, h: 0.35, fontFace: "Calibri",
      fontSize: 13, bold: true, color: TERRA, margin: 0,
    });
    cy += 0.5;
  }
  const rowH = (h - (cy - y) - 0.25) / items.length;
  items.forEach((text, i) => {
    const ry = cy + i * rowH;
    slide.addShape(pres.shapes.OVAL, {
      x: x + 0.32, y: ry + rowH / 2 - 0.13, w: 0.26, h: 0.26, fill: { color: GOLD },
    });
    slide.addImage({ path: ICON("check_white"), x: x + 0.395, y: ry + rowH / 2 - 0.065, w: 0.13, h: 0.13 });
    slide.addText(text, {
      x: x + 0.72, y: ry, w: w - 1.05, h: rowH, fontFace: "Calibri",
      fontSize: 13, color: INKD, valign: "middle", margin: 0,
      lineSpacingMultiple: 1.0,
    });
  });
}

function addSuggestionCard(slide, { x, y, w, h, text }) {
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x, y, w, h, rectRadius: 0.08, fill: { color: SAND },
  });
  slide.addImage({ path: ICON("camera_dark"), x: x + 0.28, y: y + 0.26, w: 0.3, h: 0.3 });
  slide.addText("SUGGESTION VISUELLE", {
    x: x + 0.7, y: y + 0.24, w: w - 1.0, h: 0.3, fontFace: "Calibri",
    fontSize: 11, bold: true, color: INKD, charSpacing: 1, margin: 0,
  });
  slide.addText(text, {
    x: x + 0.28, y: y + 0.65, w: w - 0.56, h: h - 0.9, fontFace: "Calibri",
    fontSize: 11.5, italic: true, color: "4A3A28", margin: 0, valign: "top",
    lineSpacingMultiple: 1.15,
  });
}

function addSlideNumberBadge(slide, n) {
  slide.addShape(pres.shapes.OVAL, {
    x: PW - 1.05, y: 0.5, w: 0.5, h: 0.5, fill: { color: DARK },
  });
  slide.addText(String(n), {
    x: PW - 1.05, y: 0.5, w: 0.5, h: 0.5, fontFace: "Cambria",
    fontSize: 16, bold: true, color: GOLD, align: "center", valign: "middle", margin: 0,
  });
}

// ══════════════════════════════════════════════
//  SLIDE 1 — TITRE
// ══════════════════════════════════════════════
{
  let s = pres.addSlide();
  s.background = { color: DARK };

  // Decorative circles (desert moon motif, not an edge stripe)
  s.addShape(pres.shapes.OVAL, { x: 10.9, y: -1.2, w: 4.2, h: 4.2, fill: { color: TERRA, transparency: 88 } });
  s.addShape(pres.shapes.OVAL, { x: -1.6, y: 4.8, w: 4.6, h: 4.6, fill: { color: GOLD, transparency: 92 } });

  s.addShape(pres.shapes.OVAL, { x: PW / 2 - 0.55, y: 0.75, w: 1.1, h: 1.1, fill: { color: TERRA } });
 s.addImage({ path: ICON("title_target"), x: PW / 2 - 0.27, y: 1.03, w: 0.54, h: 0.54 });

  s.addText("OFPPT  •  FILIÈRE DÉVELOPPEMENT DIGITAL", {
    x: 0, y: 2.15, w: PW, h: 0.35, align: "center", fontFace: "Calibri",
    fontSize: 13, bold: true, color: GOLD, charSpacing: 3, margin: 0,
  });

  s.addText("AJI ZORNA", {
    x: 0, y: 2.55, w: PW, h: 1.0, align: "center", fontFace: "Cambria",
    fontSize: 54, bold: true, color: WHITE, margin: 0,
  });
  s.addText("( VIVID Morocco )", {
    x: 0, y: 3.45, w: PW, h: 0.5, align: "center", fontFace: "Cambria",
    fontSize: 20, italic: true, color: SAND, margin: 0,
  });

  s.addText("Plateforme Hybride de Tourisme Intelligent — Écosystème Web & Desktop", {
    x: PW / 2 - 5.5, y: 4.1, w: 11, h: 0.45, align: "center", fontFace: "Calibri",
    fontSize: 15, color: SAND, margin: 0,
  });

  s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: PW / 2 - 3.4, y: 4.85, w: 6.8, h: 1.5, rectRadius: 0.08,
    fill: { color: "241A0E" }, line: { color: TERRA, width: 1 },
  });
  s.addText([
    { text: "Soutenance de Projet de Fin de Module", options: { breakLine: true, bold: true, color: WHITE, fontSize: 14 } },
    { text: "Présenté par : Ilyass", options: { breakLine: true, color: SAND, fontSize: 12.5 } },
    { text: "Stack : Node.js • Express • SQLite • JavaScript • Python (Tkinter)", options: { color: SAND, fontSize: 11.5 } },
  ], { x: PW / 2 - 3.1, y: 5.05, w: 6.2, h: 1.2, align: "center", fontFace: "Calibri", valign: "top", margin: 0, lineSpacingMultiple: 1.25 });

  s.addNotes(
    "Madame, Messieurs les membres du jury, bonjour et merci de votre attention. " +
    "Je suis heureux de vous présenter aujourd'hui mon projet de fin de module intitulé AJI ZORNA, également connu sous le nom VIVID Morocco, " +
    "développé dans le cadre de ma formation en Développement Digital à l'OFPPT. " +
    "Il s'agit d'une plateforme hybride de tourisme intelligent qui combine deux univers technologiques : une application web complète bâtie avec Node.js, Express et SQLite, " +
    "et un outil desktop développé en Python avec Tkinter. " +
    "Mon objectif durant cette présentation est de vous démontrer, étape par étape, l'architecture technique du projet, les choix de conception que j'ai effectués, " +
    "et surtout l'interopérabilité réelle entre ces deux environnements qui partagent une seule et même base de données. " +
    "Je vous propose de commencer par le contexte et les besoins qui ont motivé ce projet."
  );
}

// ══════════════════════════════════════════════
//  SLIDE 2 — Cahier des charges et besoins
// ══════════════════════════════════════════════
{
  let s = newContentSlide();
 // addHeader(s, { kicker: "Contexte du projet", title: "Cahier des Charges : Vers un Écosystème Connecté", icon: "needs_bulb" });
  addSlideNumberBadge(s, 2);

  addBulletCard(s, {
    x: 0.6, y: 1.65, w: 7.6, h: 5.0, title: "Besoins fonctionnels identifiés",
    items: [
      "Digitaliser la découverte touristique marocaine pour les visiteurs en ligne",
      "Offrir une vitrine web dynamique : circuits, réservation, prise de contact",
      "Doter l'agence d'un outil interne pour consulter les données sans navigateur",
      "Centraliser réservations et messages dans un point de vérité unique",
      "Éviter toute double saisie entre le site public et l'équipe interne",
      "Construire une architecture hybride Web (Node.js) + Desktop (Python)",
    ],
  });

  addSuggestionCard(s, {
    x: 8.4, y: 1.65, w: 4.33, h: 5.0,
    text: "Insérez ici un schéma simple : d'un côté l'icône \"Touriste / Navigateur\", de l'autre l'icône \"Agent / Poste de travail\", convergeant vers un même symbole de base de données. Un visuel avant/après (site vitrine seul vs écosystème complet) peut aussi être pertinent.",
  });

  addFooter(s, 2);
  s.addNotes(
    "Avant de vous montrer le code, je souhaite revenir sur l'origine du besoin. " +
    "Le cahier des charges initial de ce projet partait d'un constat simple : une agence de tourisme marocaine a besoin, d'une part, d'une vitrine web moderne pour attirer et convertir des visiteurs en ligne, " +
    "et d'autre part, d'un outil interne rapide pour que l'équipe puisse consulter les destinations et les réservations sans dépendre en permanence d'un navigateur. " +
    "Le risque, si l'on développe ces deux besoins séparément, c'est la duplication des données et les incohérences. " +
    "J'ai donc fait le choix dès le départ de concevoir un écosystème global où le site public, développé avec Node.js et Express, et l'outil desktop, développé en Python avec Tkinter, " +
    "s'appuient sur exactement la même base de données SQLite. " +
    "C'est ce choix d'architecture que je vais détailler dans les prochaines diapositives."
  );
}

// ══════════════════════════════════════════════
//  SLIDE 3 — Architecture globale (diagramme natif)
// ══════════════════════════════════════════════
{
  let s = newContentSlide();
  addHeader(s, { kicker: "Vue d'ensemble", title: "Architecture Globale du Système Hybride", icon: "arch_sitemap" });
  addSlideNumberBadge(s, 3);

  // Diagram row
  const boxY = 2.1, boxH = 1.55;
  const boxes = [
    { x: 0.6,  w: 2.7, title: "Client Web", sub: "Navigateur\n(HTML / CSS / JS)", color: TERRA },
    { x: 3.75, w: 2.7, title: "Serveur Node.js", sub: "Express\n(API REST)", color: TERRA },
    { x: 6.9,  w: 2.7, title: "tourism.db", sub: "SQLite\n(source unique)", color: DARK },
    { x: 10.05,w: 2.68, title: "App Desktop", sub: "Python / Tkinter", color: TERRA },
  ];
  boxes.forEach((b) => {
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: b.x, y: boxY, w: b.w, h: boxH, rectRadius: 0.1, fill: { color: b.color },
      shadow: { type: "outer", color: "000000", blur: 8, offset: 2, angle: 45, opacity: 0.15 },
    });
    s.addText([
      { text: b.title, options: { breakLine: true, bold: true, fontSize: 14, color: WHITE } },
      { text: b.sub, options: { fontSize: 10.5, color: SAND } },
    ], { x: b.x + 0.15, y: boxY + 0.18, w: b.w - 0.3, h: boxH - 0.36, align: "center", valign: "middle", fontFace: "Calibri", margin: 0, lineSpacingMultiple: 1.2 });
  });

  // Arrows between boxes
  const arrowY = boxY + boxH / 2 - 0.15;
  [[3.3, 3.75, "HTTP"], [6.45, 6.9, "SQL"], [9.6, 10.05, "SQL"]].forEach(([xa, xb, label]) => {
    s.addShape(pres.shapes.LINE, { x: xa, y: arrowY + 0.15, w: xb - xa, h: 0, line: { color: MUTED, width: 2, endArrowType: "triangle" } });
    s.addText(label, { x: xa, y: arrowY - 0.28, w: xb - xa, h: 0.25, align: "center", fontFace: "Calibri", fontSize: 9, color: MUTED, margin: 0 });
  });
  // Bidirectional note under the DB box down to python (already covered) - add a return arrow label under DB->Node
  s.addText("lecture directe, sans API intermédiaire", {
    x: 6.9, y: boxY + boxH + 0.12, w: 5.83, h: 0.3, align: "center", fontFace: "Calibri",
    fontSize: 9.5, italic: true, color: MUTED, margin: 0,
  });

  addBulletCard(s, {
    x: 0.6, y: 4.35, w: 12.13, h: 2.35,
    items: [
      "Le client web dialogue avec le serveur Express exclusivement via des requêtes HTTP (API REST)",
      "Le serveur Node.js est l'unique point d'écriture : il centralise la logique métier et la validation",
      "tourism.db (SQLite) constitue le référentiel de données commun aux deux applications",
      "L'application Desktop (Python) se connecte directement au fichier SQLite pour une lecture en temps réel, sans passer par l'API",
    ],
  });

  addFooter(s, 3);
  s.addNotes(
    "Voici le schéma qui résume l'architecture globale de mon système d'information. " +
    "À gauche, nous avons le client web classique : un navigateur qui affiche index.html et communique avec le serveur via des requêtes HTTP. " +
    "Au centre, le serveur Node.js avec Express joue le rôle de chef d'orchestre : il reçoit les requêtes, applique la logique métier, et lit ou écrit dans la base tourism.db. " +
    "Cette base SQLite, que vous voyez au centre du schéma, est le véritable cœur du système : c'est elle qui contient toutes les données de l'agence. " +
    "Et enfin, à droite, mon application Desktop développée en Python avec Tkinter vient se connecter directement à ce même fichier SQLite, sans passer par une API intermédiaire, " +
    "ce qui permet une lecture en temps réel des données saisies côté web. " +
    "C'est cette architecture hybride qui fait, à mon sens, l'originalité technique de ce projet."
  );
}

// ══════════════════════════════════════════════
//  SLIDE 4 — Le coeur de données partagé (tourism.db)
// ══════════════════════════════════════════════
{
  let s = newContentSlide();
  addHeader(s, { kicker: "Base de données", title: "tourism.db : Le Cœur de Données Partagé", icon: "db_database" });
  addSlideNumberBadge(s, 4);

  addBulletCard(s, {
    x: 0.6, y: 1.65, w: 7.6, h: 5.0, title: "Un fichier, deux technologies",
    items: [
      "Fichier SQLite unique situé à la racine du projet : un seul point de vérité",
      "Le backend Node.js (module node:sqlite) écrit et lit les tables tours, bookings, contacts",
      "db_connector.py ouvre une connexion Python en lecture directe vers ce même fichier",
      "Mode WAL (Write-Ahead Logging) : lecture Python simultanée sans bloquer le serveur web",
      "Aucune duplication : une réservation créée sur le site apparaît aussitôt côté Desktop",
    ],
  });

  addSuggestionCard(s, {
    x: 8.4, y: 1.65, w: 4.33, h: 5.0,
    text: "Capture d'écran recommandée : ouvrir tourism.db avec un explorateur SQLite (ex. DB Browser for SQLite) et montrer les 3 tables tours / bookings / contacts en train de se remplir en direct.",
  });

  addFooter(s, 4);
  s.addNotes(
    "Cette diapositive met en lumière ce que je considère comme la pièce maîtresse technique de mon projet : le fichier tourism.db. " +
    "Il s'agit d'un fichier SQLite unique, placé à la racine du projet, qui joue le rôle de référentiel central de données. " +
    "Côté serveur, Node.js utilise le module natif node:sqlite pour créer les tables tours, bookings et contacts, et pour y écrire toutes les opérations effectuées depuis le site web ou le panneau d'administration. " +
    "Côté Python, j'ai développé un module dédié, db_connector.py, qui ouvre une connexion en lecture directe vers ce même fichier, sans jamais passer par une API. " +
    "Grâce au mode WAL, c'est-à-dire Write-Ahead Logging, la lecture Python peut se faire simultanément pendant que le serveur Node.js continue de fonctionner normalement, sans aucun conflit d'accès. " +
    "Concrètement, cela signifie qu'une réservation créée par un visiteur sur le site apparaît instantanément dans mon tableau de bord Desktop, sans synchronisation manuelle ni duplication de données."
  );
}

// ══════════════════════════════════════════════
//  SLIDE 5 — Structure et modularité du code source
// ══════════════════════════════════════════════
{
  let s = newContentSlide();
  addHeader(s, { kicker: "Organisation du code", title: "Une Architecture de Code Modulaire", icon: "folder_tree" });
  addSlideNumberBadge(s, 5);

  // Folder tree card (monospace)
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 0.6, y: 1.65, w: 5.9, h: 5.0, rectRadius: 0.08, fill: { color: DARK },
  });
  s.addText("ARBORESCENCE DU PROJET", {
    x: 0.9, y: 1.85, w: 5.3, h: 0.3, fontFace: "Calibri", fontSize: 11, bold: true, color: GOLD, charSpacing: 1, margin: 0,
  });
  const tree =
`tourism-project/
├── server.js
├── tourism.db
├── admin.html · index.html
├── database/
│   └── db.js
├── routes/
│   ├── tours.js
│   ├── bookings.js
│   └── contacts.js
├── controllers/
│   ├── toursController.js
│   ├── bookingsController.js
│   └── contactsController.js
└── python/
    ├── classes.py
    ├── db_connector.py
    ├── main.py
    └── tkinter_app.py`;
  s.addText(tree, {
    x: 0.9, y: 2.25, w: 5.3, h: 4.25, fontFace: "Courier New",
    fontSize: 11, color: SAND, margin: 0, valign: "top", lineSpacingMultiple: 1.12,
  });

  addBulletCard(s, {
    x: 6.75, y: 1.65, w: 5.98, h: 5.0, title: "Principes de conception",
    items: [
      "Séparation stricte : routes/ (endpoints), controllers/ (logique métier), database/ (accès données)",
      "Chaque ressource métier (tours, bookings, contacts) possède sa route et son contrôleur dédiés",
      "Le dossier python/ suit la même rigueur : classes.py, db_connector.py, tkinter_app.py",
      "Une organisation qui facilite la maintenance et l'ajout de nouvelles fonctionnalités",
    ],
  });

  addFooter(s, 5);
  s.addNotes(
    "Je tenais à consacrer une diapositive à l'organisation de mon code source, car je considère qu'un bon développeur se reconnaît autant à la qualité de son architecture qu'à ses fonctionnalités. " +
    "Comme vous pouvez le voir sur l'arborescence à gauche, j'ai adopté une séparation claire des responsabilités : le dossier routes contient uniquement la définition des points d'accès, " +
    "le dossier controllers concentre toute la logique métier, et le dossier database gère la connexion et l'initialisation de SQLite. " +
    "Chaque ressource de mon application, que ce soit les destinations touristiques, les réservations ou les messages de contact, dispose de sa propre route et de son propre contrôleur. " +
    "Cette même rigueur se retrouve dans le dossier python, où chaque fichier a un rôle précis et unique. " +
    "Cette modularité n'est pas qu'une question d'esthétique : elle rend le projet plus facile à maintenir, à faire évoluer, et à déboguer, ce qui est essentiel dans un contexte professionnel."
  );
}

// ══════════════════════════════════════════════
//  SLIDE 6 — Node.js
// ══════════════════════════════════════════════
{
  let s = newContentSlide();
  addHeader(s, { kicker: "Backend — Environnement d'exécution", title: "Node.js : Le Moteur d'Exécution du Serveur", icon: "node_server" });
  addSlideNumberBadge(s, 6);

  addBulletCard(s, {
    x: 0.6, y: 1.65, w: 7.6, h: 5.0, title: "Rôle de Node.js dans le projet",
    items: [
      "Environnement d'exécution JavaScript côté serveur, basé sur le moteur V8",
      "Fait tourner l'application en local sur le port 3000 via la commande node server.js",
      "Modèle asynchrone non-bloquant : gère plusieurs requêtes simultanées sans ralentir le site",
      "Utilisation du module natif node:sqlite pour dialoguer directement avec tourism.db",
      "npm (Node Package Manager) gère les dépendances déclarées dans package.json",
    ],
  });

  addSuggestionCard(s, {
    x: 8.4, y: 1.65, w: 4.33, h: 5.0,
    text: "Capture recommandée : le terminal après exécution de npm start, montrant les logs de démarrage (port 3000, chemin de tourism.db) tels qu'affichés par server.js.",
  });

  addFooter(s, 6);
  s.addNotes(
    "Passons maintenant au cœur technique de la partie serveur : Node.js. " +
    "Node.js est un environnement d'exécution JavaScript côté serveur, construit sur le moteur V8 de Google Chrome, qui permet d'exécuter du code JavaScript en dehors du navigateur. " +
    "Dans mon projet, c'est Node.js qui fait tourner l'ensemble de l'application en local, sur le port 3000, via la commande node server.js. " +
    "Ce qui rend Node.js particulièrement adapté à ce type de projet, c'est son modèle asynchrone et non-bloquant : il peut traiter plusieurs requêtes simultanément, " +
    "par exemple afficher une page pendant qu'une autre requête interroge la base de données, sans que l'une ne bloque l'autre. " +
    "J'utilise également le module natif node:sqlite, directement intégré à Node.js, pour dialoguer avec ma base de données sans dépendance externe lourde. " +
    "Enfin, npm me permet de gérer proprement toutes les dépendances du projet, comme Express, déclarées dans mon fichier package.json."
  );
}

// ══════════════════════════════════════════════
//  SLIDE 7 — Express
// ══════════════════════════════════════════════
{
  let s = newContentSlide();
  addHeader(s, { kicker: "Backend — Framework web", title: "Express.js : L'Organisation du Routage HTTP", icon: "express_route" });
  addSlideNumberBadge(s, 7);

  addBulletCard(s, {
    x: 0.6, y: 1.65, w: 7.6, h: 5.0, title: "Comment Express structure le serveur",
    items: [
      "Framework minimaliste construit sur Node.js pour structurer routes et middlewares",
      "app.use('/places', toursRouter) : chaque ressource métier isolée dans son propre routeur",
      "Middlewares globaux : express.json() pour parser les requêtes, express.static() pour le site",
      "Chaque méthode HTTP (GET, POST, PUT, DELETE) est aiguillée vers le contrôleur correspondant",
      "CORS activé pour autoriser les échanges entre le frontend et l'API REST",
    ],
  });

  addSuggestionCard(s, {
    x: 8.4, y: 1.65, w: 4.33, h: 5.0,
    text: "Capture recommandée : extrait de server.js montrant les lignes app.use('/places', toursRouter), app.use('/bookings', ...) et app.use('/contacts', ...).",
  });

  addFooter(s, 7);
  s.addNotes(
    "Sur Node.js, j'ai construit mon serveur avec Express, un framework minimaliste et très largement utilisé dans l'industrie pour structurer une application web. " +
    "Express me permet d'organiser mes routes de façon claire et lisible : par exemple, la ligne app.use('/places', toursRouter) délègue toutes les requêtes commençant par /places à un routeur dédié, " +
    "que j'ai appelé toursRouter. J'applique exactement le même principe pour les réservations avec bookingsRouter, et pour les messages de contact avec contactsRouter. " +
    "J'utilise également des middlewares globaux : express.json() pour analyser automatiquement le corps des requêtes JSON envoyées par le frontend, " +
    "et express.static() pour servir directement mes fichiers HTML, CSS et JavaScript. " +
    "Chaque méthode HTTP, qu'il s'agisse d'un GET pour consulter, d'un POST pour créer, d'un PUT pour modifier ou d'un DELETE pour supprimer, " +
    "est ainsi aiguillée précisément vers la fonction du contrôleur qui doit la traiter."
  );
}

// ══════════════════════════════════════════════
//  SLIDE 8 — API et Endpoints (table)
// ══════════════════════════════════════════════
{
  let s = newContentSlide();
  addHeader(s, { kicker: "Backend — API REST", title: "Les API et Endpoints du Projet", icon: "api_exchange" });
  addSlideNumberBadge(s, 8);

  const headerRow = [
    { text: "Méthode", options: { bold: true, color: WHITE, fill: { color: DARK }, fontSize: 12 } },
    { text: "Endpoint", options: { bold: true, color: WHITE, fill: { color: DARK }, fontSize: 12 } },
    { text: "Description fonctionnelle", options: { bold: true, color: WHITE, fill: { color: DARK }, fontSize: 12 } },
  ];
  const rows = [
    ["GET", "/places", "Liste de toutes les destinations (filtrable par ?mood=)"],
    ["GET", "/places/:id", "Détail d'une destination précise"],
    ["POST", "/places", "Créer une nouvelle destination (admin)"],
    ["PUT", "/places/:id", "Modifier une destination existante (admin)"],
    ["DELETE", "/places/:id", "Supprimer une destination (admin)"],
    ["GET / POST", "/bookings", "Consulter ou créer une réservation"],
    ["GET / POST", "/contacts", "Consulter ou envoyer un message de contact"],
    ["GET", "/stats", "Statistiques globales de l'activité"],
  ];
  const tableRows = [headerRow, ...rows.map(([m, e, d]) => ([
    { text: m, options: { color: TERRA, bold: true, fontSize: 11.5 } },
    { text: e, options: { color: INKD, fontFace: "Courier New", fontSize: 11.5 } },
    { text: d, options: { color: INKD, fontSize: 11.5 } },
  ]))];

  s.addTable(tableRows, {
    x: 0.6, y: 1.7, w: 12.13, h: 4.6,
    colW: [1.9, 2.6, 7.63],
    border: { pt: 0.75, color: "E3D9C6" },
    fill: { color: CARD },
    autoPage: false,
    valign: "middle",
    rowH: 0.5,
  });

  addSuggestionCard(s, {
    x: 0.6, y: 6.45, w: 12.13, h: 0.65,
    text: "Suggestion : capture Postman/Thunder Client d'un appel GET /places retournant le JSON des destinations, en complément de ce tableau.",
  });

  addFooter(s, 8);
  s.addNotes(
    "Voici, sous forme de tableau, l'ensemble des points d'accès — les endpoints — de mon API REST. " +
    "Pour la ressource /places, j'ai implémenté les cinq opérations classiques : la lecture de toutes les destinations avec un filtre optionnel par humeur, " +
    "la lecture d'une destination précise par son identifiant, ainsi que la création, la modification et la suppression, réservées à l'interface d'administration. " +
    "Pour les réservations, l'endpoint /bookings permet à la fois de consulter la liste des réservations et d'en créer une nouvelle depuis le formulaire du site. " +
    "Le même principe s'applique à /contacts pour la gestion des messages envoyés par les visiteurs. " +
    "Enfin, l'endpoint /stats me fournit des statistiques globales, utilisées notamment dans le tableau de bord administrateur. " +
    "Cette organisation en endpoints clairs et prévisibles suit les conventions REST standards de l'industrie."
  );
}

// ══════════════════════════════════════════════
//  SLIDE 9 — Interface client front-end (index.html)
// ══════════════════════════════════════════════
{
  let s = newContentSlide();
  addHeader(s, { kicker: "Frontend — Vitrine publique", title: "index.html : Une Vitrine Dynamique Connectée", icon: "frontend_window" });
  addSlideNumberBadge(s, 9);

  addBulletCard(s, {
    x: 0.6, y: 1.65, w: 7.6, h: 5.0, title: "Fonctionnement du frontend public",
    items: [
      "Page publique construite en HTML5, CSS3 et JavaScript natif (scripths.js)",
      "Utilisation de l'API Fetch pour interroger /places en arrière-plan, sans rechargement",
      "Affichage dynamique des cartes de destinations générées à partir de la réponse JSON",
      "Formulaires de réservation et de contact envoyés en direct vers /bookings et /contacts",
      "Expérience utilisateur fluide : recherche, filtres par humeur, animations visuelles",
    ],
  });

  addSuggestionCard(s, {
    x: 8.4, y: 1.65, w: 4.33, h: 5.0,
    text: "Capture recommandée : maquette de la page d'accueil (index.html) montrant la grille des destinations, à côté d'un extrait de scripths.js avec l'appel fetch('/places').",
  });

  addFooter(s, 9);
  s.addNotes(
    "Passons maintenant du côté client, avec la page index.html qui constitue la vitrine publique du projet. " +
    "Cette page est construite avec les technologies fondamentales du web : HTML5 pour la structure, CSS3 pour le style, et JavaScript natif pour l'interactivité, " +
    "dans un fichier que j'ai nommé scripths.js. " +
    "L'élément technique central de cette page, c'est l'utilisation de l'API Fetch : au chargement, le JavaScript interroge silencieusement l'endpoint /places de mon API, " +
    "récupère les données au format JSON, puis génère dynamiquement les cartes de destinations affichées à l'écran, sans jamais recharger la page. " +
    "Les formulaires de réservation et de contact fonctionnent selon le même principe : les données saisies par le visiteur sont envoyées directement vers /bookings et /contacts. " +
    "J'ai également intégré une recherche en direct et des filtres par humeur de voyage, pour offrir une expérience utilisateur fluide et moderne."
  );
}

// ══════════════════════════════════════════════
//  SLIDE 10 — Panneau d'administration web (admin.html)
// ══════════════════════════════════════════════
{
  let s = newContentSlide();
  addHeader(s, { kicker: "Frontend — Back-office", title: "admin.html : Le Panneau d'Administration", icon: "admin_tools" });
  addSlideNumberBadge(s, 10);

  addBulletCard(s, {
    x: 0.6, y: 1.65, w: 7.6, h: 5.0, title: "Fonctionnalités CRUD opérationnelles",
    items: [
      "Interface web dédiée à la gestion complète du catalogue de destinations",
      "Cycle CRUD complet : Créer (POST), Lire (GET), Modifier (PUT), Supprimer (DELETE) sur /places",
      "Un même formulaire dynamique sert à la fois à la création et à la modification",
      "Suivi en direct des réservations (/bookings) et des messages reçus (/contacts)",
      "Statistiques globales affichées via /stats pour un pilotage rapide de l'activité",
    ],
  });

  addSuggestionCard(s, {
    x: 8.4, y: 1.65, w: 4.33, h: 5.0,
    text: "Capture recommandée : le tableau de bord admin.html avec la liste des destinations et les boutons Modifier / Supprimer visibles, plus le formulaire d'ajout ouvert.",
  });

  addFooter(s, 10);
  s.addNotes(
    "Cette diapositive présente admin.html, mon panneau d'administration web, pensé pour l'équipe interne de l'agence. " +
    "Contrairement à la page publique qui ne fait que consulter les données, cette interface implémente un cycle CRUD complet : " +
    "Create pour ajouter une nouvelle destination via une requête POST, Read pour lister les destinations existantes, " +
    "Update pour modifier une destination via PUT, et Delete pour la supprimer via DELETE. " +
    "Un détail d'implémentation dont je suis particulièrement satisfait : j'utilise un seul et même formulaire pour la création et la modification, " +
    "en détectant simplement si un identifiant de modification, editId, est présent ou non. " +
    "Ce panneau d'administration intègre également un suivi en direct des réservations et des messages de contact reçus, " +
    "ainsi que des statistiques globales, ce qui permet à l'agence de piloter son activité depuis une seule interface centralisée."
  );
}

// ══════════════════════════════════════════════
//  SLIDE 11 — Nouveau composant Desktop admin
// ══════════════════════════════════════════════
{
  let s = newContentSlide();
  addHeader(s, { kicker: "Application Desktop", title: "Un Complément Desktop : Pourquoi Tkinter ?", icon: "desktop_app" });
  addSlideNumberBadge(s, 11);

  addBulletCard(s, {
    x: 0.6, y: 1.65, w: 7.6, h: 5.0, title: "Justification du choix technique",
    items: [
      "L'agence a besoin d'un outil de consultation rapide, sans navigateur ni dépendance réseau",
      "Tkinter : bibliothèque graphique standard de Python, légère et livrée nativement",
      "Interface autonome qui s'exécute en local directement sur le poste de l'agent",
      "Trois panneaux opérationnels : Destinations, Réservations live, Testeur de recommandations",
      "Complémentarité totale avec le site web : les deux interfaces pilotent la même donnée",
    ],
  });

  addSuggestionCard(s, {
    x: 8.4, y: 1.65, w: 4.33, h: 5.0,
    text: "Capture recommandée : fenêtre principale de tkinter_app.py avec ses 3 onglets visibles (Recommandation, Destinations, Réservations) et le thème visuel désert marocain.",
  });

  addFooter(s, 11);
  s.addNotes(
    "J'arrive maintenant à la partie du projet qui, je pense, démontre le mieux ma polyvalence technique : le composant Desktop développé en Python avec Tkinter. " +
    "La question légitime que l'on peut se poser est : pourquoi ajouter une application de bureau alors qu'un site web existe déjà ? " +
    "La réponse tient au besoin métier : l'équipe de l'agence a besoin d'un outil de consultation rapide, qui fonctionne en local, " +
    "sans dépendre systématiquement d'un navigateur ou d'une connexion réseau stable. " +
    "J'ai choisi Tkinter car c'est la bibliothèque graphique standard de Python, livrée nativement avec l'interpréteur, ce qui la rend particulièrement légère à déployer. " +
    "Cette application desktop, autonome, s'exécute directement sur le poste de l'agent et propose trois panneaux : la visualisation des destinations, " +
    "le suivi en direct des réservations, et un testeur de recommandations intelligent que je vous démontrerai un peu plus loin. " +
    "L'essentiel à retenir, c'est que cette application n'est pas isolée : elle reste connectée à la même donnée que le site web."
  );
}

// ══════════════════════════════════════════════
//  SLIDE 12 — db_connector.py
// ══════════════════════════════════════════════
{
  let s = newContentSlide();
  addHeader(s, { kicker: "Python — Accès aux données", title: "db_connector.py : La Liaison Python-SQLite Live", icon: "python_link" });
  addSlideNumberBadge(s, 12);

  addBulletCard(s, {
    x: 0.6, y: 1.65, w: 7.6, h: 5.0, title: "Détails techniques de la connexion",
    items: [
      "Résolution automatique du chemin vers tourism.db via os.path, peu importe le dossier d'exécution",
      "Connexion en lecture avec sqlite3.Row : les résultats sont manipulables comme des dictionnaires",
      "Fonctions dédiées : fetch_tours(), fetch_bookings(), fetch_contacts(), get_live_stats()",
      "Conversion automatique des champs JSON (catégories, points forts) en listes Python exploitables",
      "Lecture 100% synchronisée : aucune donnée saisie côté web n'échappe à l'application Desktop",
    ],
  });

  addSuggestionCard(s, {
    x: 8.4, y: 1.65, w: 4.33, h: 5.0,
    text: "Capture recommandée : extrait de code de db_connector.py montrant la fonction get_connection() et get_db_path(), pour illustrer la résolution robuste du chemin.",
  });

  addFooter(s, 12);
  s.addNotes(
    "Entrons maintenant dans le détail technique du module db_connector.py, qui constitue le pont entre mon application Python et la base de données. " +
    "Le premier défi que j'ai dû résoudre était celui du chemin d'accès au fichier tourism.db : selon que le script est lancé depuis la racine du projet ou depuis le dossier python, " +
    "un chemin relatif classique aurait pu provoquer une erreur. J'ai donc utilisé os.path avec __file__ pour calculer un chemin absolu, garantissant que l'application fonctionne " +
    "quel que soit le répertoire de travail depuis lequel elle est lancée. " +
    "Une fois la connexion établie, j'utilise sqlite3.Row, ce qui me permet de manipuler chaque ligne de résultat comme un dictionnaire Python, avec un accès par nom de colonne. " +
    "J'ai ensuite créé des fonctions dédiées et réutilisables, comme fetch_tours, fetch_bookings et fetch_contacts, ainsi qu'une fonction de statistiques globales. " +
    "Un point technique supplémentaire : certains champs comme les catégories ou les points forts sont stockés en JSON dans la base ; " +
    "mon module se charge de les convertir automatiquement en listes Python directement exploitables par mes classes."
  );
}

// ══════════════════════════════════════════════
//  SLIDE 13 — classes.py (POO)
// ══════════════════════════════════════════════
{
  let s = newContentSlide();
  addHeader(s, { kicker: "Python — Programmation Orientée Objet", title: "classes.py : Modélisation Orientée Objet", icon: "oop_cubes" });
  addSlideNumberBadge(s, 13);

  // Three class cards
  const classCards = [
    { title: "Tourist", sub: "Le voyageur", items: ["Nom, humeur de voyage", "Liste de favoris", "Destinations visitées"] },
    { title: "Place", sub: "La destination", items: ["Ville, catégories, budget", "Note sur 5 (étoiles)", "Description, points forts"] },
    { title: "RecommendationSystem", sub: "Le moteur", items: ["Centralise les destinations", "Calcule les scores", "Orchestre les recommandations"] },
  ];
  const cw = 3.9, gap = 0.22, startX = 0.6, cy = 1.65, ch = 2.55;
  classCards.forEach((c, i) => {
    const x = startX + i * (cw + gap);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x, y: cy, w: cw, h: ch, rectRadius: 0.09, fill: { color: DARK },
      shadow: { type: "outer", color: "000000", blur: 8, offset: 2, angle: 45, opacity: 0.15 },
    });
    s.addText(c.title, { x: x + 0.25, y: cy + 0.2, w: cw - 0.5, h: 0.4, fontFace: "Courier New", fontSize: 15, bold: true, color: GOLD, margin: 0 });
    s.addText(c.sub, { x: x + 0.25, y: cy + 0.58, w: cw - 0.5, h: 0.3, fontFace: "Calibri", fontSize: 10.5, italic: true, color: SAND, margin: 0 });
    c.items.forEach((it, j) => {
      s.addText(it, { x: x + 0.25, y: cy + 1.05 + j * 0.42, w: cw - 0.5, h: 0.4, fontFace: "Calibri", fontSize: 10.5, color: "E8D5B0", margin: 0, bullet: { code: "2022" } });
    });
  });

  addBulletCard(s, {
    x: 0.6, y: 4.45, w: 12.13, h: 2.25,
    items: [
      "Encapsulation des règles métier : validation des humeurs, normalisation des données, calcul des étoiles",
      "22 destinations marocaines modélisées, enrichies dynamiquement par les données de tourism.db",
      "Une architecture orientée objet claire, réutilisée à la fois par main.py et par tkinter_app.py",
    ],
  });

  addFooter(s, 13);
  s.addNotes(
    "Cette diapositive présente le cœur algorithmique de mon module Python : classes.py, où j'applique les principes de la programmation orientée objet. " +
    "J'ai conçu trois classes principales. La classe Tourist représente le voyageur, avec son nom, son humeur de voyage parmi quatre choix, ses favoris et ses destinations déjà visitées. " +
    "La classe Place représente une destination touristique marocaine, avec sa ville, ses catégories, sa note, son budget et sa description. " +
    "Et la classe RecommendationSystem orchestre l'ensemble : elle centralise toutes les destinations disponibles et pilote le moteur de recommandation que je vais détailler juste après. " +
    "J'ai porté une attention particulière à l'encapsulation des règles métier : par exemple, la validation automatique des humeurs saisies, la normalisation des noms, " +
    "ou encore le calcul visuel des étoiles à partir de la note numérique. " +
    "Au total, vingt-deux destinations marocaines sont modélisées, entre les destinations curées directement en Python et celles enrichies dynamiquement depuis tourism.db."
  );
}

// ══════════════════════════════════════════════
//  SLIDE 14 — Moteur de recommandation (simulation live)
// ══════════════════════════════════════════════
{
  let s = newContentSlide();
  addHeader(s, { kicker: "Démonstration live", title: "Simulation Live : Le Moteur de Recommandation", icon: "engine_brain" });
  addSlideNumberBadge(s, 14);

  // Mini mockup of the Tkinter recommendation tester
  const mx = 0.6, my = 1.7, mw = 6.6, mh = 4.95;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: mx, y: my, w: mw, h: mh, rectRadius: 0.1, fill: { color: DARK } });
  s.addText("🎯  Smart Recommendation Tester", { x: mx + 0.3, y: my + 0.22, w: mw - 0.6, h: 0.35, fontFace: "Calibri", fontSize: 13, bold: true, color: GOLD, margin: 0 });

  s.addText("Prénom :", { x: mx + 0.3, y: my + 0.75, w: 1.6, h: 0.3, fontFace: "Calibri", fontSize: 10.5, color: SAND, margin: 0 });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: mx + 1.9, y: my + 0.7, w: mw - 2.2, h: 0.35, rectRadius: 0.05, fill: { color: "3D2A15" } });
  s.addText("Yassine", { x: mx + 2.05, y: my + 0.7, w: mw - 2.5, h: 0.35, fontFace: "Calibri", fontSize: 10.5, color: WHITE, valign: "middle", margin: 0 });

  s.addText("Humeur :", { x: mx + 0.3, y: my + 1.2, w: 1.6, h: 0.3, fontFace: "Calibri", fontSize: 10.5, color: SAND, margin: 0 });
  const moods = ["Adventure", "Relax", "Culture", "Food"];
  moods.forEach((mood, i) => {
    const bx = mx + 1.9 + i * ((mw - 2.2) / 4);
    const active = i === 0;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: bx, y: my + 1.15, w: (mw - 2.2) / 4 - 0.08, h: 0.4, rectRadius: 0.06, fill: { color: active ? TERRA : "3D2A15" } });
    s.addText(mood, { x: bx, y: my + 1.15, w: (mw - 2.2) / 4 - 0.08, h: 0.4, fontFace: "Calibri", fontSize: 8.5, color: active ? WHITE : SAND, align: "center", valign: "middle", margin: 0 });
  });

  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: mx + 0.3, y: my + 1.75, w: mw - 0.6, h: 0.4, rectRadius: 0.06, fill: { color: GOLD } });
  s.addText("🔍  Obtenir les recommandations", { x: mx + 0.3, y: my + 1.75, w: mw - 0.6, h: 0.4, fontFace: "Calibri", fontSize: 10.5, bold: true, color: DARK, align: "center", valign: "middle", margin: 0 });

  const results = [
    ["1", "Sahara Desert", "1.000", "Haut"],
    ["2", "Atlas Mountains", "0.994", "Moyen"],
    ["3", "Merzouga", "0.994", "Moyen"],
    ["4", "Dakhla", "0.988", "Moyen"],
  ];
  s.addTable(
    [
      [
        { text: "#", options: { bold: true, color: DARK, fill: { color: GOLD }, fontSize: 10 } },
        { text: "Destination", options: { bold: true, color: DARK, fill: { color: GOLD }, fontSize: 10 } },
        { text: "Score", options: { bold: true, color: DARK, fill: { color: GOLD }, fontSize: 10 } },
        { text: "Budget", options: { bold: true, color: DARK, fill: { color: GOLD }, fontSize: 10 } },
      ],
      ...results.map(r => r.map((v) => ({ text: v, options: { color: SAND, fontSize: 10, fill: { color: "241A0E" } } }))),
    ],
    { x: mx + 0.3, y: my + 2.35, w: mw - 0.6, h: 2.2, colW: [0.4, 2.9, 1.1, 1.15], border: { pt: 0.5, color: "3D2A15" }, valign: "middle" }
  );

  addBulletCard(s, {
    x: 7.45, y: 1.7, w: 5.28, h: 4.95, title: "Scénario de démonstration",
    items: [
      "Saisie d'un prénom et sélection d'une humeur parmi 4 choix (dropdown)",
      "Score dynamique calculé sur les 22 destinations disponibles",
      "Formule : 70% pertinence de l'humeur + 30% qualité de la destination",
      "Classement instantané avec destination, région, budget et note",
      "Démonstration en direct devant le jury sur l'interface Tkinter",
    ],
  });

  addFooter(s, 14);
  s.addNotes(
    "Pour cette avant-dernière diapositive, je vous propose un scénario de démonstration live que je réaliserai directement sur mon application Tkinter. " +
    "Le principe est simple : je saisis un prénom, par exemple Yassine, puis je sélectionne une humeur de voyage parmi les quatre choix proposés dans le menu déroulant : " +
    "Adventure, Relax, Culture ou Food. En cliquant sur le bouton Obtenir les recommandations, mon moteur, implémenté dans classes.py, " +
    "calcule un score dynamique pour chacune des vingt-deux destinations disponibles, en combinant soixante-dix pour cent de pertinence par rapport à l'humeur choisie " +
    "et trente pour cent lié à la qualité intrinsèque de la destination, c'est-à-dire sa note. " +
    "Le résultat s'affiche instantanément sous forme de classement, avec pour chaque destination son nom, sa région, son budget et sa note, " +
    "exactement comme vous le voyez sur cette maquette. " +
    "Je serai ravi de reproduire cette démonstration en direct devant vous à la fin de cette présentation."
  );
}

// ══════════════════════════════════════════════
//  SLIDE 15 — Conclusion
// ══════════════════════════════════════════════
{
  let s = pres.addSlide();
  s.background = { color: DARK };

  s.addShape(pres.shapes.OVAL, { x: 10.9, y: -1.2, w: 4.2, h: 4.2, fill: { color: TERRA, transparency: 88 } });
  s.addShape(pres.shapes.OVAL, { x: -1.6, y: 4.8, w: 4.6, h: 4.6, fill: { color: GOLD, transparency: 92 } });

  s.addShape(pres.shapes.OVAL, { x: 0.7, y: 0.65, w: 0.85, h: 0.85, fill: { color: TERRA } });
  s.addImage({ path: ICON("conclusion_check"), x: 0.92, y: 0.87, w: 0.41, h: 0.41 });

  s.addText("CONCLUSION", { x: 1.75, y: 0.68, w: 8, h: 0.35, fontFace: "Calibri", fontSize: 13, bold: true, color: GOLD, charSpacing: 3, margin: 0 });
  s.addText("Un Projet Full-Stack, Web & Desktop", { x: 1.75, y: 0.98, w: 10.5, h: 0.6, fontFace: "Cambria", fontSize: 27, bold: true, color: WHITE, margin: 0 });

  const items = [
    ["Backend", "Maîtrise de Node.js et Express pour construire une API REST complète et structurée"],
    ["Frontend", "Développement d'une interface dynamique avec HTML, CSS, JavaScript et l'API Fetch"],
    ["Données", "Gestion autonome d'une base SQLite partagée entre deux écosystèmes technologiques"],
    ["Python & POO", "Application concrète des principes de la Programmation Orientée Objet (classes, encapsulation)"],
    ["Interopérabilité", "Démonstration réelle de communication entre plusieurs langages et environnements"],
    ["Vision globale", "Compétences transférables : architecture logicielle et travail multi-technologies"],
  ];
  const cw = 5.95, ch = 1.42, gapx = 0.35, gapy = 0.25, startX = 0.7, startY = 1.85;
  items.forEach((it, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = startX + col * (cw + gapx);
    const y = startY + row * (ch + gapy);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: cw, h: ch, rectRadius: 0.09, fill: { color: "241A0E" } });
    s.addShape(pres.shapes.OVAL, { x: x + 0.25, y: y + 0.24, w: 0.42, h: 0.42, fill: { color: GOLD } });
    s.addImage({ path: ICON("check_small"), x: x + 0.36, y: y + 0.35, w: 0.2, h: 0.2 });
    s.addText(it[0], { x: x + 0.85, y: y + 0.16, w: cw - 1.1, h: 0.32, fontFace: "Calibri", fontSize: 13, bold: true, color: GOLD, margin: 0 });
    s.addText(it[1], { x: x + 0.85, y: y + 0.5, w: cw - 1.1, h: 0.82, fontFace: "Calibri", fontSize: 10.5, color: SAND, margin: 0, valign: "top", lineSpacingMultiple: 1.15 });
  });

  s.addText("Merci pour votre attention — Questions du jury", {
    x: 0, y: startY + 3 * (ch + gapy) + 0.05, w: PW, h: 0.5, align: "center",
    fontFace: "Cambria", fontSize: 16, italic: true, color: SAND, margin: 0,
  });

  s.addNotes(
    "Pour conclure cette présentation, je souhaite revenir sur les compétences que ce projet m'a permis de développer et de démontrer. " +
    "Sur le plan backend, j'ai conçu et implémenté une API REST complète avec Node.js et Express, en respectant une architecture claire et modulaire. " +
    "Sur le plan frontend, j'ai développé une interface dynamique, connectée en temps réel à cette API grâce à JavaScript et à l'API Fetch. " +
    "J'ai également géré de façon autonome une base de données SQLite, en la faisant cohabiter intelligemment entre deux écosystèmes technologiques différents : le web et le desktop. " +
    "Sur la partie Python, j'ai appliqué concrètement les principes de la programmation orientée objet, avec des classes claires, encapsulées et réutilisables. " +
    "Mais au-delà de ces compétences techniques prises séparément, ce que je retiens surtout de ce projet, c'est la démonstration réelle d'interopérabilité entre plusieurs langages et environnements d'exécution, " +
    "une compétence que je considère essentielle pour un futur développeur full-stack. " +
    "Je vous remercie sincèrement pour votre attention, et je me tiens à votre disposition pour répondre à toutes vos questions."
  );
}

pres.writeFile({ fileName: "AJI_ZORNA_Soutenance_PFM.pptx" }).then(() => {
  console.log("Presentation created successfully");
});

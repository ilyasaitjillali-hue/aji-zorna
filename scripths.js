/**
 * ═══════════════════════════════════════════════════════════
 *  Smart Tourism Morocco  |  script.js
 *  Fonctionnalités :
 *   1. Curseur personnalisé
 *   2. Navbar scroll + hamburger mobile
 *   3. Carrousel hero automatique
 *   4. Particules animées
 *   5. Animations au scroll (IntersectionObserver)
 *   6. Compteurs animés (stats)
 *   7. Système de filtre par humeur
 *   8. Barre de recherche live
 *   9. Chatbot AI (réponses prédéfinies)
 *  10. Modals de destination
 *  11. Favoris
 *  12. Newsletter
 * ═══════════════════════════════════════════════════════════
 */

// Exemple de fonction pour envoyer un message ou un commentaire
function envoyerDonneesTouriste(texteEcrit) {
    fetch('http://localhost:3000/api/touriste', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ message: texteEcrit }) // Les données envoyées
    })
    .then(res => res.json())
    .then(data => console.log("Réponse du serveur :", data));
}

/* ══════════════════════════════════════
   1. CURSEUR PERSONNALISÉ
   Suit la souris avec un léger décalage
══════════════════════════════════════ */
const cursorDot  = document.getElementById('cursorDot');
const cursorRing = document.getElementById('cursorRing');

// Position courante du ring (interpolée)
let ringX = 0, ringY = 0;
let dotX  = 0, dotY  = 0;

document.addEventListener('mousemove', (e) => {
  // Le point suit exactement la souris
  dotX = e.clientX;
  dotY = e.clientY;
  if (cursorDot) {
    cursorDot.style.left = dotX + 'px';
    cursorDot.style.top  = dotY + 'px';
  }
});

// Le ring suit avec une légère interpolation (lerp) → effet "traîne"
function animateCursor() {
  ringX += (dotX - ringX) * 0.15;
  ringY += (dotY - ringY) * 0.15;
  if (cursorRing) {
    cursorRing.style.left = ringX + 'px';
    cursorRing.style.top  = ringY + 'px';
  }
  requestAnimationFrame(animateCursor);
}
animateCursor();

// Agrandir le ring sur les éléments cliquables
document.querySelectorAll('a, button, input').forEach(el => {
  el.addEventListener('mouseenter', () => {
    if (cursorRing) cursorRing.style.transform = 'translate(-50%,-50%) scale(1.7)';
  });
  el.addEventListener('mouseleave', () => {
    if (cursorRing) cursorRing.style.transform = 'translate(-50%,-50%) scale(1)';
  });
});


/* ══════════════════════════════════════
   2. NAVBAR – effet scroll + menu mobile
══════════════════════════════════════ */
const navbar = document.getElementById('navbar');

window.addEventListener('scroll', () => {
  // Ajoute la classe .scrolled pour rendre la navbar opaque
  navbar.classList.toggle('scrolled', window.scrollY > 60);
  // Bouton "retour en haut"
  const btn = document.getElementById('backToTop');
  if (btn) btn.classList.toggle('show', window.scrollY > 400);
});

// Ouvre / ferme le menu hamburger sur mobile
function toggleMenu() {
  const links = document.getElementById('navLinks');
  const ham   = document.getElementById('hamburger');
  links.classList.toggle('open');
  ham.classList.toggle('open');
}

// Ferme le menu mobile en cliquant sur un lien
document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    document.getElementById('navLinks').classList.remove('open');
    document.getElementById('hamburger').classList.remove('open');
  });
});


/* ══════════════════════════════════════
   3. CARROUSEL HERO AUTOMATIQUE
   Change de slide toutes les 5 secondes
══════════════════════════════════════ */
const slides     = document.querySelectorAll('.hero-slide');
const dotsWrap   = document.getElementById('slideDots');
let   currentSlide = 0;

// Créer les points indicateurs
slides.forEach((_, i) => {
  const dot = document.createElement('button');
  dot.className = 'slide-dot' + (i === 0 ? ' active' : '');
  dot.setAttribute('aria-label', 'Slide ' + (i + 1));
  dot.addEventListener('click', () => goToSlide(i));
  dotsWrap && dotsWrap.appendChild(dot);
});

function goToSlide(index) {
  // Retirer la classe active sur le slide et le dot actuels
  slides[currentSlide].classList.remove('active');
  const dots = document.querySelectorAll('.slide-dot');
  if (dots[currentSlide]) dots[currentSlide].classList.remove('active');

  currentSlide = (index + slides.length) % slides.length;

  // Ajouter active sur le nouveau slide et dot
  slides[currentSlide].classList.add('active');
  if (dots[currentSlide]) dots[currentSlide].classList.add('active');
}

// Défilement automatique toutes les 5s
setInterval(() => goToSlide(currentSlide + 1), 5000);


/* ══════════════════════════════════════
   4. PARTICULES ANIMÉES
   Crée des petits points dorés qui montent
══════════════════════════════════════ */
function createParticles() {
  const container = document.getElementById('particles');
  if (!container) return;

  // Créer 18 particules avec des tailles et vitesses aléatoires
  for (let i = 0; i < 18; i++) {
    const p    = document.createElement('div');
    p.className = 'particle';
    const size = Math.random() * 6 + 3; // entre 3 et 9px
    p.style.cssText = `
      left:     ${Math.random() * 100}%;
      width:    ${size}px;
      height:   ${size}px;
      animation-duration:  ${Math.random() * 12 + 10}s;
      animation-delay:     ${Math.random() * 8}s;
      opacity:  ${Math.random() * 0.5 + 0.2};
    `;
    container.appendChild(p);
  }
}
createParticles();


/* ══════════════════════════════════════
   5. ANIMATIONS AU SCROLL
   IntersectionObserver → ajoute .visible
══════════════════════════════════════ */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      // On peut arrêter d'observer après l'apparition
      revealObserver.unobserve(entry.target);
    }
  });
}, {
  threshold: 0.12,    // déclencher quand 12% de l'élément est visible
  rootMargin: '0px 0px -50px 0px'
});

// Observer toutes les cartes de destination, guide, et le chat container
document.querySelectorAll('.dest-card, .guide-card, .chat-container, .section-header')
  .forEach(el => revealObserver.observe(el));


/* ══════════════════════════════════════
   6. COMPTEURS ANIMÉS (stats section)
   Anime les nombres de 0 jusqu'à leur cible
══════════════════════════════════════ */
function animateCounter(el) {
  const target   = parseInt(el.getAttribute('data-target')); // valeur finale
  const duration = 2000; // durée en ms
  const step     = target / (duration / 16);                 // incrément par frame
  let   current  = 0;

  const timer = setInterval(() => {
    current += step;
    if (current >= target) {
      el.textContent = target.toLocaleString(); // formater avec séparateurs
      clearInterval(timer);
    } else {
      el.textContent = Math.floor(current).toLocaleString();
    }
  }, 16);
}

// Observer la section stats pour lancer les compteurs
const statsObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll('.stat-num').forEach(animateCounter);
      statsObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

const statsSection = document.querySelector('.stats-section');
if (statsSection) statsObserver.observe(statsSection);


/* ══════════════════════════════════════
   7. SYSTÈME DE FILTRE PAR HUMEUR
   Filtre les cartes selon l'humeur choisie
══════════════════════════════════════ */
function filterMood(btnEl, mood) {
  // Mettre à jour le bouton actif
  document.querySelectorAll('.mood-btn').forEach(b => b.classList.remove('active'));
  btnEl.classList.add('active');

  // Labels de destination (pour le message de résultat)
  const moodLabels = {
    all:       '🌍 Toutes les destinations',
    adventure: '🥾 Destinations Aventure',
    relax:     '🌿 Destinations Relaxation',
    culture:   '🏛 Destinations Culture',
    food:      '🍽 Destinations Gastronomie'
  };

  const cards = document.querySelectorAll('.dest-card');
  let count = 0;

  cards.forEach(card => {
    const cardMoods = card.getAttribute('data-mood') || '';

    if (mood === 'all' || cardMoods.includes(mood)) {
      // Afficher la carte avec animation
      card.classList.remove('hidden');
      card.style.animation = 'fadeUp .5s ease forwards';
      count++;
    } else {
      // Cacher la carte
      card.classList.add('hidden');
    }
  });

  // Afficher le message de résultat
  const resultEl = document.getElementById('moodResult');
  if (resultEl) {
    resultEl.textContent = `${moodLabels[mood]} — ${count} résultat(s) trouvé(s)`;
    resultEl.style.opacity = '0';
    setTimeout(() => { resultEl.style.opacity = '1'; }, 50);
  }

  // Scroller vers la section destinations
  setTimeout(() => {
    document.getElementById('destinations').scrollIntoView({ behavior:'smooth', block:'start' });
  }, 200);
}


/* ══════════════════════════════════════
   8. BARRE DE RECHERCHE LIVE
   Suggestions dynamiques pendant la saisie
══════════════════════════════════════ */
// Base de données de destinations
const PLACES_DB = [
  { name:'Marrakech',        icon:'🌸', cat:'Culture & Food'     },
  { name:'Sahara Desert',    icon:'🏜',  cat:'Adventure & Relax'  },
  { name:'Chefchaouen',      icon:'💙', cat:'Relax & Culture'    },
  { name:'Essaouira',        icon:'🌊', cat:'Côte Atlantique'    },
  { name:'Fès',              icon:'🕌', cat:'Culture millénaire'  },
  { name:'Atlas Mountains',  icon:'⛰', cat:'Trekking'           },
  { name:'Rabat',            icon:'🏰', cat:'Capitale'            },
  { name:'Agadir',           icon:'☀', cat:'Plage & Détente'    },
  { name:'Ouarzazate',       icon:'🎬', cat:'Kasbahs & Cinéma'   },
  { name:'Dades Valley',     icon:'🌿', cat:'Gorges & Nature'    },
];

function liveSearch() {
  const query  = document.getElementById('searchInput').value.toLowerCase().trim();
  const sugBox = document.getElementById('searchSuggestions');
  if (!sugBox) return;

  if (query.length < 2) {
    sugBox.classList.remove('open');
    sugBox.innerHTML = '';
    return;
  }

  // Filtrer les résultats
  const results = PLACES_DB.filter(p => p.name.toLowerCase().includes(query));

  if (results.length === 0) {
    sugBox.classList.remove('open');
    return;
  }

  // Construire le HTML des suggestions
  sugBox.innerHTML = results.map(p => `
    <div class="suggestion-item" onclick="selectSuggestion('${p.name}')">
      <span>${p.icon}</span>
      <div>
        <strong>${p.name}</strong>
        <small style="color:var(--text-light);display:block">${p.cat}</small>
      </div>
    </div>
  `).join('');

  sugBox.classList.add('open');
}

// Sélectionner une suggestion
function selectSuggestion(name) {
  document.getElementById('searchInput').value = name;
  document.getElementById('searchSuggestions').classList.remove('open');
  handleSearch();
}

// Lancer la recherche
function handleSearch() {
  const query = document.getElementById('searchInput').value.toLowerCase().trim();
  if (!query) return;

  const cards = document.querySelectorAll('.dest-card');
  let found = false;

  cards.forEach(card => {
    const title = card.querySelector('h3').textContent.toLowerCase();
    if (title.includes(query)) {
      card.classList.remove('hidden');
      found = true;
    } else {
      card.classList.add('hidden');
    }
  });

  // Scroller vers destinations
  document.getElementById('destinations').scrollIntoView({ behavior:'smooth' });

  // Si rien trouvé → réinitialiser
  if (!found) {
    setTimeout(() => {
      cards.forEach(c => c.classList.remove('hidden'));
      alert(`Aucune destination trouvée pour "${query}". Toutes les destinations sont affichées.`);
    }, 300);
  }
}

// Fermer les suggestions en cliquant ailleurs
document.addEventListener('click', (e) => {
  if (!e.target.closest('.search-wrapper')) {
    const s = document.getElementById('searchSuggestions');
    if (s) s.classList.remove('open');
  }
});


/* ══════════════════════════════════════
   9. CHATBOT AI – réponses prédéfinies
   Simule un assistant de voyage intelligent
══════════════════════════════════════ */

// Base de données de réponses (mot-clé → réponse)
const BOT_RESPONSES = {
  // Salutations
  'bonjour|salut|hello|hey|bonsoir': [
    'Bonjour et bienvenue chez MITA ! 👋 Où aimeriez-vous voyager au Maroc ?',
    'Salut ! Je suis votre guide virtuel 🇲🇦 Quelle destination vous intéresse ?',
  ],
  // Marrakech
  'marrakech|medina|djemaa|souk': [
    '🌸 <strong>Marrakech</strong> est incroyable ! Voici mes conseils :<br/>• Visitez la Djemaa el-Fna tôt le matin<br/>• Explorez les souks de tanneurs<br/>• Dormez dans un riad traditionnel<br/>• Goûtez le tajine et la pastilla !',
  ],
  // Sahara
  'sahara|désert|desert|dunes|chameau': [
    '🏜 <strong>Sahara Desert</strong> : une expérience unique !<br/>• Merzouga est la porte d\'entrée idéale<br/>• Balade à chameau au coucher du soleil<br/>• Nuit dans un campement sous les étoiles<br/>• Meilleure période : oct–avril',
  ],
  // Chefchaouen
  'chefchaouen|bleue|blue|rif': [
    '💙 <strong>Chefchaouen</strong>, la ville bleue !<br/>• Chaque ruelle est un tableau<br/>• Montez à la Kasbah pour la vue panoramique<br/>• Essayez le fromage de chèvre local<br/>• Parfait pour la photographie !',
  ],
  // Essaouira
  'essaouira|côte|ocean|surf|vent': [
    '🌊 <strong>Essaouira</strong> est magnifique !<br/>• Paradis des surfeurs et kitesurfers<br/>• Médina classée UNESCO<br/>• Marché de poissons frais<br/>• Ambiance bohème et artiste',
  ],
  // Nourriture
  'food|nourriture|cuisine|manger|restaurant|tajine|couscous': [
    '🍽 La <strong>cuisine marocaine</strong> est divine !<br/>• Tajine : plat mijoté aux épices<br/>• Couscous du vendredi<br/>• Bastilla : feuilleté poulet/amandes<br/>• Harira : soupe traditionnelle<br/>• Msemen : crêpes marocaines',
  ],
  // Sécurité
  'sécurité|securite|safe|danger|police': [
    '🛡 Le Maroc est <strong>très sûr</strong> pour les touristes !<br/>• Police : 19<br/>• SAMU : 150<br/>• Pompiers : 15<br/>• Gendarmerie : 177<br/>• Évitez les faux guides dans les médinas',
  ],
  // Voyage 3 jours
  '3 jours|trois jours|week.end|weekend': [
    '📅 <strong>Itinéraire 3 jours parfait :</strong><br/>🔴 Jour 1 : Marrakech — Djemaa el-Fna & souks<br/>🟡 Jour 2 : Route des kasbahs & Aït Ben Haddou<br/>🟢 Jour 3 : Retour via les gorges du Dadès',
  ],
  // Budget
  'budget|prix|coût|cout|argent|dépense': [
    '💰 <strong>Budget voyage Maroc :</strong><br/>• Hôtel économique : 15–30€/nuit<br/>• Riad mid-range : 50–100€/nuit<br/>• Repas au restaurant : 5–15€<br/>• Transport (train) : 10–25€/trajet<br/>• Guide officiel : 30–50€/jour',
  ],
  // Météo
  'météo|meteo|temps|température|saison|quand': [
    '🌤 <strong>Climat au Maroc :</strong><br/>• Printemps (mars–mai) : ⭐⭐⭐⭐⭐ Idéal<br/>• Été (juin–août) : ☀ Chaud (35–42°C)<br/>• Automne (sept–nov) : ⭐⭐⭐⭐⭐ Parfait<br/>• Hiver (déc–fév) : ❄ Froid en montagne',
  ],
  // Transport
  'transport|train|bus|taxi|avion|vol': [
    '🚂 <strong>Se déplacer au Maroc :</strong><br/>• Train ONCF : confortable & ponctuel<br/>• CTM/Supratours : bus inter-villes<br/>• Petit taxi (ville) : négociez le prix<br/>• Grand taxi (inter-villes) : économique<br/>• Vols internes : Royal Air Maroc',
  ],
};

// Trouver la meilleure réponse
function getBotResponse(input) {
  const lower = input.toLowerCase();
  for (const [pattern, responses] of Object.entries(BOT_RESPONSES)) {
    const regex = new RegExp(pattern, 'i');
    if (regex.test(lower)) {
      // Retourner une réponse aléatoire parmi les disponibles
      return responses[Math.floor(Math.random() * responses.length)];
    }
  }
  // Réponse par défaut
  return `Je ne suis pas sûr de comprendre votre question sur "<em>${input}</em>".<br/>
    Essayez de me demander : destinations, nourriture, sécurité, budget, météo ou transport 😊`;
}

// Ajouter un message dans le chat
function addMessage(text, role) {
  const chatMessages = document.getElementById('chatMessages');
  const now = new Date().toLocaleTimeString('fr', { hour:'2-digit', minute:'2-digit' });

  const msgEl = document.createElement('div');
  msgEl.className = `msg ${role}`;
  msgEl.innerHTML = `
    <div class="msg-bubble">${text}</div>
    <span class="msg-time">${now}</span>
  `;

  chatMessages.appendChild(msgEl);
  chatMessages.scrollTop = chatMessages.scrollHeight; // scroller vers le bas
}

// Afficher l'indicateur de frappe du bot
function showTyping() {
  const chatMessages = document.getElementById('chatMessages');
  const typingEl = document.createElement('div');
  typingEl.className = 'msg bot typing';
  typingEl.id = 'typingIndicator';
  typingEl.innerHTML = `
    <div class="msg-bubble">
      <div class="typing-dots">
        <span></span><span></span><span></span>
      </div>
    </div>
  `;
  chatMessages.appendChild(typingEl);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Supprimer l'indicateur de frappe
function removeTyping() {
  const t = document.getElementById('typingIndicator');
  if (t) t.remove();
}

// Envoyer un message
function sendMessage() {
  const input = document.getElementById('chatInput');
  const text  = input.value.trim();
  if (!text) return;

  // Afficher le message de l'utilisateur
  addMessage(text, 'user');
  input.value = '';

  // Simuler la frappe du bot (délai réaliste)
  showTyping();
  setTimeout(() => {
    removeTyping();
    addMessage(getBotResponse(text), 'bot');
  }, 900 + Math.random() * 700);
}

// Appuyer sur Entrée pour envoyer
function handleKey(e) {
  if (e.key === 'Enter') sendMessage();
}

// Suggestions rapides
function quickChat(text) {
  document.getElementById('chatInput').value = text;
  sendMessage();
}


/* ══════════════════════════════════════
  10. MODAL – Détail destination
      Affiche les infos détaillées d'une ville
══════════════════════════════════════ */

// Données complètes par destination
const MODAL_DATA = {
  marrakech: {
    title:  'Marrakech',
    img:    'https://images.unsplash.com/photo-1489493887464-892be6d1daae?w=1200&q=80',
    tags:   ['Culture', 'Food', 'Adventure', 'Médina UNESCO'],
    desc:   'Marrakech, surnommée la "Ville Rouge", est un kaléidoscope de couleurs, d\'odeurs et de saveurs. Son cœur battant, la Djemaa el-Fna, s\'anime chaque soir avec conteurs, musiciens et marchands de nourriture.',
    highlights: [
      'Djemaa el-Fna — place emblématique classée UNESCO',
      'Souks colorés aux mille trésors artisanaux',
      'Palais Bahia & tombeaux Saadiens',
      'Jardins de la Ménara et Majorelle',
      'Hammam traditionnel pour se ressourcer',
      'Médina labyrinthique à explorer à pied',
    ],
  },
  sahara: {
    title:  'Sahara Desert',
    img:    'https://images.unsplash.com/photo-1548013146-72479768bada?w=1200&q=80',
    tags:   ['Adventure', 'Relax', 'Nature', 'Camping'],
    desc:   'Le Sahara marocain, porte des dunes de Merzouga, est l\'une des expériences les plus inoubliables de la planète. Les Erg Chebbi offrent des dunes qui culminent à 150 mètres sous un ciel étoilé exceptionnel.',
    highlights: [
      'Dunes d\'Erg Chebbi – jusqu\'à 150m de hauteur',
      'Balade à chameau au coucher du soleil',
      'Nuit en camp de luxe sous les étoiles',
      'Lever de soleil sur les dunes – moment magique',
      'Village de Merzouga & culture berbère',
      'Quad et sandboard pour les aventuriers',
    ],
  },
  chefchaouen: {
    title:  'Chefchaouen',
    img:    'https://images.unsplash.com/photo-1553603227-2358aabe821e?w=1200&q=80',
    tags:   ['Relax', 'Culture', 'Photo', 'Montagne'],
    desc:   'Chefchaouen, perchée dans les montagnes du Rif, est connue dans le monde entier pour ses ruelles et bâtiments peints en nuances de bleu. Un décor féerique entre le ciel et la montagne.',
    highlights: [
      'Médina entièrement peinte en bleu — unique au monde',
      'Kasbah du XVe siècle et son musée',
      'Vue panoramique depuis l\'Espagnol',
      'Marché local : artisanat berbère & fromages',
      'Randonnée dans les montagnes du Rif',
      'Cascades d\'Akchour à 14km de la ville',
    ],
  },
  essaouira: {
    title:  'Essaouira',
    img:    'https://images.unsplash.com/photo-1569383746724-6f1b882b8f46?w=1200&q=80',
    tags:   ['Relax', 'Adventure', 'Surf', 'UNESCO'],
    desc:   'Essaouira, l\'ancienne Mogador, est une cité portuaire fortifiée au charme envoûtant. Ses remparts ocre face à l\'Atlantique, son medina blanche et bleue et son festival Gnaoua en font un joyau unique.',
    highlights: [
      'Remparts classés UNESCO face à l\'océan',
      'Port de pêche authentique & poissons frais',
      'Paradis du surf et du kitesurf (alizés)',
      'Festival Gnaoua – musique du monde en juin',
      'Galeries d\'art et artisans du bois de thuya',
      'Plage de Diabat & paysages de dunes',
    ],
  },
  fes: {
    title:  'Fès',
    img:    'https://images.unsplash.com/photo-1548017095-4553cd5f9c5d?w=1200&q=80',
    tags:   ['Culture', 'Food', 'Spirituel', 'Millénaire'],
    desc:   'Fès el-Bali, la plus ancienne médina du monde encore habitée, est un voyage dans le temps. Ses 9 400 ruelles labyrinthiques abritent la plus ancienne université du monde (859 ap. J.C.) et les célèbres tanneries Chouara.',
    highlights: [
      'Médina de Fès el-Bali – Patrimoine UNESCO',
      'Université Al-Qarawiyyin – la plus ancienne du monde (859)',
      'Tanneries Chouara – spectacle de couleurs',
      'Madrassa Bou Inania – chef-d\'œuvre de zellij',
      'Souk des épices et des parfums',
      'Festival de musiques sacrées du monde',
    ],
  },
  atlas: {
    title:  'Atlas Mountains',
    img:    'https://images.unsplash.com/photo-1473615695634-8f1ff5c22e9f?w=1200&q=80',
    tags:   ['Adventure', 'Trekking', 'Nature', 'Berbère'],
    desc:   'Le Haut Atlas, avec son sommet le Jbel Toubkal (4 167 m), est le paradis des trekkeurs. Des vallées verdoyantes aux sommets enneigés, en passant par les villages berbères suspendus, chaque paysage est à couper le souffle.',
    highlights: [
      'Jbel Toubkal – plus haut sommet d\'Afrique du Nord',
      'Vallée de l\'Ourika – cascades et villages berbères',
      'Villages d\'Imlil et Aït Ben Haddou',
      'Trekking de 2 à 14 jours selon le niveau',
      'Rencontre avec les communautés Amazigh',
      'Ski à Oukaïmeden (2 600m) en hiver',
    ],
  },
};

// Ouvrir le modal
function openModal(key) {
  const data = MODAL_DATA[key];
  if (!data) return;

  const content = document.getElementById('modalContent');
  content.innerHTML = `
    <div class="modal-img">
      <img src="${data.img}" alt="${data.title}"/>
    </div>
    <div class="modal-body">
      <h2>${data.title}</h2>
      <div class="modal-tags">
        ${data.tags.map(t => `<span>${t}</span>`).join('')}
      </div>
      <p>${data.desc}</p>
      <h4 style="font-family:var(--font-display);font-size:1.1rem;margin-bottom:.8rem;color:var(--night)">Incontournables :</h4>
      <ul class="modal-highlights">
        ${data.highlights.map(h => `<li>${h}</li>`).join('')}
      </ul>
      <a href="#chatbot" class="modal-cta" onclick="closeModal(); quickChat('Parle-moi de ${data.title}')">
        🤖 Planifier avec l'IA →
      </a>
    </div>
  `;

  document.getElementById('modalOverlay').classList.add('open');
  document.body.style.overflow = 'hidden'; // empêcher le scroll
}

// Fermer le modal
function closeModal() {
  document.getElementById('modalOverlay').classList.remove('open');
  document.body.style.overflow = '';
}

// Fermer le modal avec Échap
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeModal();
});


/* ══════════════════════════════════════
  11. FAVORIS
      Bascule l'état favori d'une carte
══════════════════════════════════════ */
function toggleFav(btn) {
  btn.classList.toggle('active');
  // Animer le cœur
  btn.textContent = btn.classList.contains('active') ? '♥' : '♡';
  btn.style.transform = 'scale(1.4)';
  setTimeout(() => { btn.style.transform = ''; }, 300);
}


/* ══════════════════════════════════════
  12. NEWSLETTER
══════════════════════════════════════ */
function subscribeNewsletter() {
  const email  = document.getElementById('newsletterEmail').value.trim();
  const msgEl  = document.getElementById('nlMsg');

  // Validation simple de l'email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!email) {
    msgEl.textContent  = '⚠ Veuillez entrer votre adresse email.';
    return;
  }
  if (!emailRegex.test(email)) {
    msgEl.textContent  = '⚠ Adresse email invalide.';
    return;
  }

  // Succès (simulation — en production : appel API)
  msgEl.innerHTML = `✅ Merci ! <strong>${email}</strong> est inscrit. Bienvenue dans la famille MITA 🇲🇦`;
  document.getElementById('newsletterEmail').value = '';
}


/* ══════════════════════════════════════
   ACTIVE NAV LINK au scroll
   Met en surbrillance le lien actif
══════════════════════════════════════ */
const sections  = document.querySelectorAll('section[id]');
const navLinks  = document.querySelectorAll('.nav-link');

window.addEventListener('scroll', () => {
  const scrollY = window.scrollY + 100;
  sections.forEach(section => {
    const top    = section.offsetTop;
    const height = section.offsetHeight;
    const id     = section.getAttribute('id');
    if (scrollY >= top && scrollY < top + height) {
      navLinks.forEach(link => {
        link.classList.toggle('active-link', link.getAttribute('href') === '#' + id);
      });
    }
  });
});

// Style pour le lien actif
const style = document.createElement('style');
style.textContent = `.nav-link.active-link { color: var(--gold) !important; }
  .nav-link.active-link::after { width:100% !important; }`;
document.head.appendChild(style);

/* ══════════════════════════════════════════════════════════
   FLOATING SIDEBAR + PANELS
   Sidebar flottante à gauche + panneaux latéraux coulissants
══════════════════════════════════════════════════════════ */

// Variable pour tracker le panel ouvert
let currentPanel = null;

/** Ouvre/ferme le menu sidebar */
function toggleSidebar() {
  const menu = document.getElementById('sidebarMenu');
  menu.classList.toggle('open');
}

/** Ouvre un panel latéral */
function openPanel(id) {
  // Fermer le panel actuel si ouvert
  if (currentPanel) {
    document.getElementById('panel-' + currentPanel).classList.remove('open');
  }

  // Ouvrir le nouveau panel
  currentPanel = id;
  document.getElementById('panel-' + id).classList.add('open');
  document.getElementById('panelBackdrop').classList.add('open');
  document.body.style.overflow = 'hidden';

  // Mettre à jour l'item actif dans la sidebar
  document.querySelectorAll('.sidebar-item').forEach(b => b.classList.remove('active-item'));

  // Initialiser le contenu selon le panel
  if (id === 'booking')  initCalendar();
  if (id === 'weather')  initWeather('marrakech');
  if (id === 'tips')     initTips('essentiels');

  // Fermer le menu sidebar
  document.getElementById('sidebarMenu').classList.remove('open');
}

/** Ferme tous les panels */
function closePanel() {
  if (currentPanel) {
    document.getElementById('panel-' + currentPanel).classList.remove('open');
    currentPanel = null;
  }
  document.getElementById('panelBackdrop').classList.remove('open');
  document.body.style.overflow = '';
}

// Fermer avec Echap
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && currentPanel) closePanel();
});


/* ══════════════════════════════════════════════════════════
   MINI CHATBOT (panel AI Concierge)
══════════════════════════════════════════════════════════ */
function miniSend() {
  const input = document.getElementById('miniChatInput');
  const text = input.value.trim();
  if (!text) return;

  // Message utilisateur
  const container = document.getElementById('miniChatMessages');
  const userEl = document.createElement('div');
  userEl.className = 'mc-msg user';
  userEl.innerHTML = `<div class="mc-bubble">${text}</div>`;
  container.appendChild(userEl);
  input.value = '';
  container.scrollTop = container.scrollHeight;

  // Réponse bot (réutilise getBotResponse du chatbot principal)
  setTimeout(() => {
    const botEl = document.createElement('div');
    botEl.className = 'mc-msg bot';
    botEl.innerHTML = `<div class="mc-bubble">${getBotResponse(text)}</div>`;
    container.appendChild(botEl);
    container.scrollTop = container.scrollHeight;
  }, 700);
}

function miniQuick(text) {
  document.getElementById('miniChatInput').value = text;
  miniSend();
}


/* ══════════════════════════════════════════════════════════
   CALENDRIER DE RÉSERVATION
══════════════════════════════════════════════════════════ */
let calYear, calMonth;
let dateFrom = null, dateTo = null;
let selectedTourType = 'Découverte';
let peopleCount = 2;

function initCalendar() {
  const now = new Date();
  calYear  = now.getFullYear();
  calMonth = now.getMonth();
  dateFrom = null;
  dateTo   = null;
  renderCalendar();
}

function renderCalendar() {
  const monthNames = ['Janvier','Février','Mars','Avril','Mai','Juin',
                      'Juillet','Août','Septembre','Octobre','Novembre','Décembre'];
  document.getElementById('calMonthYear').textContent =
    monthNames[calMonth] + ' ' + calYear;

  const grid   = document.getElementById('calGrid');
  const today  = new Date();
  today.setHours(0,0,0,0);

  // Premier jour du mois
  const firstDay = new Date(calYear, calMonth, 1).getDay();
  const offset   = firstDay === 0 ? 6 : firstDay - 1; // Lu=0
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();

  grid.innerHTML = '';

  // Cases vides avant le 1er
  for (let i = 0; i < offset; i++) {
    const empty = document.createElement('div');
    empty.className = 'cal-day empty';
    grid.appendChild(empty);
  }

  // Jours du mois
  for (let d = 1; d <= daysInMonth; d++) {
    const dayEl  = document.createElement('div');
    const date   = new Date(calYear, calMonth, d);
    date.setHours(0,0,0,0);
    let classes  = 'cal-day';

    if (date < today)  classes += ' past';
    if (date.toDateString() === today.toDateString()) classes += ' today';
    if (dateFrom && date.toDateString() === dateFrom.toDateString()) classes += ' selected-start';
    if (dateTo   && date.toDateString() === dateTo.toDateString())   classes += ' selected-end';
    if (dateFrom && dateTo && date > dateFrom && date < dateTo)      classes += ' in-range';

    dayEl.className   = classes;
    dayEl.textContent = d;
    dayEl.addEventListener('click', () => selectDay(date));
    grid.appendChild(dayEl);
  }
}

function selectDay(date) {
  const today = new Date(); today.setHours(0,0,0,0);
  if (date < today) return;

  if (!dateFrom || (dateFrom && dateTo)) {
    dateFrom = date;
    dateTo   = null;
  } else if (date > dateFrom) {
    dateTo = date;
  } else {
    dateFrom = date;
    dateTo   = null;
  }

  // Mettre à jour l'affichage des dates
  const fmtDate = (d) => d ? d.toLocaleDateString('fr-FR', { day:'2-digit', month:'short', year:'numeric' }) : '--';
  document.getElementById('dateFrom').textContent = '📅 Départ : ' + fmtDate(dateFrom);
  document.getElementById('dateTo').textContent   = '🔚 Retour : ' + fmtDate(dateTo);

  renderCalendar();
}

function calPrev() {
  calMonth--;
  if (calMonth < 0) { calMonth = 11; calYear--; }
  renderCalendar();
}
function calNext() {
  calMonth++;
  if (calMonth > 11) { calMonth = 0; calYear++; }
  renderCalendar();
}

function selectTourType(btn, type) {
  selectedTourType = type;
  document.querySelectorAll('.tour-type-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}

function changePeople(delta) {
  peopleCount = Math.max(1, Math.min(20, peopleCount + delta));
  document.getElementById('peopleCount').textContent = peopleCount;
}

function confirmBooking() {
  const dest = document.getElementById('bookDest').value;
  const msg  = document.getElementById('bookingMsg');

  if (!dest) {
    msg.textContent = '⚠ Veuillez choisir une destination.';
    msg.style.color = '#E65100';
    return;
  }
  if (!dateFrom) {
    msg.textContent = '⚠ Veuillez choisir une date de départ.';
    msg.style.color = '#E65100';
    return;
  }
  if (!dateTo) {
    msg.textContent = '⚠ Veuillez choisir une date de retour.';
    msg.style.color = '#E65100';
    return;
  }

  const nights   = Math.round((dateTo - dateFrom) / (1000*60*60*24));
  const fromStr  = dateFrom.toISOString().slice(0,10);
  const toStr    = dateTo.toISOString().slice(0,10);

  // Sauvegarder la réservation en base de données
  fetch('/bookings', {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      destination: dest,
      tour_type:   selectedTourType,
      people:      peopleCount,
      date_from:   fromStr,
      date_to:     toStr,
    }),
  }).catch(() => {}); // silencieux si erreur réseau

  msg.innerHTML = `✅ Réservation confirmée !<br/><strong>${dest}</strong> · ${nights} nuit(s) · ${peopleCount} pers.<br/>Type : ${selectedTourType} 🎉`;
  msg.style.color = '#388E3C';

  // Confetti effect via CSS
  msg.style.animation = 'pulse 0.5s ease 3';
}


/* ══════════════════════════════════════════════════════════
   WEATHER INFO
══════════════════════════════════════════════════════════ */
const WEATHER_DATA = {
  marrakech: {
    city: 'Marrakech', temp: 28, icon: '☀', desc: 'Ensoleillé et chaud',
    humidity: '35%', wind: '12 km/h', uv: 'UV : 8 (Élevé)',
    forecast: [
      { day:'Lun', icon:'☀', max:29, min:18 },
      { day:'Mar', icon:'⛅', max:26, min:16 },
      { day:'Mer', icon:'🌤', max:27, min:17 },
      { day:'Jeu', icon:'☀', max:31, min:19 },
      { day:'Ven', icon:'🌥', max:24, min:15 },
    ],
    tip: '☀ Portez un chapeau et crème solaire SPF 50+. Hydratez-vous bien — la chaleur est sèche.',
  },
  sahara: {
    city: 'Merzouga (Sahara)', temp: 38, icon: '🔆', desc: 'Très chaud et sec',
    humidity: '10%', wind: '8 km/h', uv: 'UV : 11 (Extrême)',
    forecast: [
      { day:'Lun', icon:'🔆', max:40, min:22 },
      { day:'Mar', icon:'☀', max:38, min:20 },
      { day:'Mer', icon:'☀', max:39, min:21 },
      { day:'Jeu', icon:'🌪', max:36, min:19 },
      { day:'Ven', icon:'☀', max:41, min:23 },
    ],
    tip: '🏜 Évitez de sortir entre 11h-16h. Emportez 3L d\'eau minimum par personne. Nuits fraîches à 15°C.',
  },
  chefchaouen: {
    city: 'Chefchaouen', temp: 18, icon: '🌤', desc: 'Agréable avec légère brise',
    humidity: '62%', wind: '18 km/h', uv: 'UV : 4 (Modéré)',
    forecast: [
      { day:'Lun', icon:'🌤', max:19, min:11 },
      { day:'Mar', icon:'⛅', max:17, min:10 },
      { day:'Mer', icon:'🌧', max:14, min: 9 },
      { day:'Jeu', icon:'🌤', max:18, min:11 },
      { day:'Ven', icon:'☀', max:21, min:12 },
    ],
    tip: '🌿 Temps idéal pour explorer la médina bleue. Prenez un léger pull pour les soirées en montagne.',
  },
  essaouira: {
    city: 'Essaouira', temp: 22, icon: '🌬', desc: 'Venteux et ensoleillé',
    humidity: '72%', wind: '35 km/h', uv: 'UV : 5 (Modéré)',
    forecast: [
      { day:'Lun', icon:'🌬', max:22, min:15 },
      { day:'Mar', icon:'🌊', max:20, min:14 },
      { day:'Mer', icon:'⛅', max:21, min:15 },
      { day:'Jeu', icon:'🌤', max:23, min:16 },
      { day:'Ven', icon:'🌬', max:21, min:14 },
    ],
    tip: '🏄 Vent constant (alizés) — parfait pour le kitesurf. Portez un coupe-vent pour la plage.',
  },
  fes: {
    city: 'Fès', temp: 20, icon: '⛅', desc: 'Partiellement nuageux',
    humidity: '55%', wind: '10 km/h', uv: 'UV : 5 (Modéré)',
    forecast: [
      { day:'Lun', icon:'⛅', max:21, min:12 },
      { day:'Mar', icon:'🌤', max:22, min:13 },
      { day:'Mer', icon:'☀', max:24, min:14 },
      { day:'Jeu', icon:'⛅', max:20, min:12 },
      { day:'Ven', icon:'🌧', max:17, min:10 },
    ],
    tip: '🕌 Bonne météo pour visiter les souks. Humidité agréable — idéal pour marcher dans la médina.',
  },
};

function initWeather(city) { showWeather(null, city); }

function showWeather(btn, city) {
  // Mettre à jour les tabs
  if (btn) {
    document.querySelectorAll('.wc-tab').forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
  }

  const data = WEATHER_DATA[city];
  if (!data) return;

  // Carte principale
  document.getElementById('weatherCard').innerHTML = `
    <div class="wc-city">${data.city}</div>
    <div class="wc-icon">${data.icon}</div>
    <div class="wc-temp">${data.temp}°C</div>
    <div class="wc-desc">${data.desc}</div>
    <div class="wc-details">
      <span>💧 ${data.humidity}</span>
      <span>💨 ${data.wind}</span>
      <span>🌞 ${data.uv}</span>
    </div>
  `;

  // Prévisions 5 jours
  document.getElementById('forecastGrid').innerHTML = data.forecast.map(f => `
    <div class="forecast-day">
      <div class="fd-day">${f.day}</div>
      <div class="fd-icon">${f.icon}</div>
      <div class="fd-temp">${f.max}°</div>
      <div class="fd-min">${f.min}°</div>
    </div>
  `).join('');

  // Conseils météo
  document.getElementById('weatherTips').textContent = data.tip;
}


/* ══════════════════════════════════════════════════════════
   TRAVEL TIPS
══════════════════════════════════════════════════════════ */
const TIPS_DATA = {
  essentiels: [
    { icon: '✈', text: 'Vérifiez la validité de votre passeport — 6 mois minimum au-delà du séjour.' },
    { icon: '💊', text: 'Emportez un kit pharmacie : antidiarrhéiques, antihistaminiques, crème solaire.' },
    { icon: '💳', text: 'Les Dirhams marocains (MAD) ne peuvent pas être échangés à l\'étranger. Retirez sur place.' },
    { icon: '📱', text: 'Téléchargez Google Maps offline pour les zones sans connexion (désert, montagne).' },
    { icon: '🔌', text: 'Adaptateur prise type C et E nécessaire. Tension : 220V.' },
    { icon: '🚰', text: 'Ne buvez jamais l\'eau du robinet. Préférez l\'eau en bouteille scellée.' },
  ],
  culture: [
    { icon: '👗', text: 'Couvrez épaules et genoux dans les médinas, mosquées et villages ruraux.' },
    { icon: '🕌', text: 'Les mosquées sont interdites aux non-musulmans sauf la Mosquée Hassan II à Casablanca.' },
    { icon: '🤝', text: 'La poignée de main est courante. Attendez que la femme tende la main en premier.' },
    { icon: '📸', text: 'Demandez toujours la permission avant de photographier des personnes.' },
    { icon: '🍽', text: 'On mange souvent avec les mains droites. Ne refusez jamais un verre de thé à la menthe.' },
    { icon: '🌙', text: 'Durant le Ramadan, évitez de manger, boire ou fumer en public en journée.' },
  ],
  budget: [
    { icon: '💰', text: 'Budget quotidien : 30-50€ (éco) · 80-150€ (confort) · 200€+ (luxe).' },
    { icon: '🛏', text: 'Riads authentiques : 40-120€/nuit. Hostels : 8-20€/nuit. Hôtels 4★ : 80-200€.' },
    { icon: '🍴', text: 'Repas au restaurant local : 4-8€. Snack de rue (sandwich, harira) : 1-2€.' },
    { icon: '🚕', text: 'Petit taxi (intra-ville) : 2-5€. Négociez toujours le prix avant de monter.' },
    { icon: '🛍', text: 'Au souk, commencez à négocier à 40% du prix affiché. C\'est la règle du jeu !' },
    { icon: '🎟', text: 'Musées : 5-10€. Hammam public : 2-5€. Hammam touristique : 20-50€.' },
  ],
  securite: [
    { icon: '🛡', text: 'Le Maroc est l\'un des pays les plus sûrs d\'Afrique. Restez vigilant en zone touristique.' },
    { icon: '👜', text: 'Portez un sac banane sous les vêtements dans les médinas. Évitez de montrer bijoux/appareils photo.' },
    { icon: '🚨', text: 'Police Touriste : 19 · SAMU : 150 · Pompiers : 15 · Gendarmerie : 177.' },
    { icon: '🧭', text: 'Méfiez-vous des "faux guides" à l\'entrée des médinas. Utilisez des guides officiels.' },
    { icon: '📋', text: 'Gardez une photocopie de votre passeport dans votre logement et en format numérique.' },
    { icon: '🏥', text: 'Assurance voyage fortement recommandée. Cliniques privées de bonne qualité dans les grandes villes.' },
  ],
};

function showTips(btn, cat) {
  document.querySelectorAll('.tip-cat').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  initTips(cat);
}

function initTips(cat) {
  const tips = TIPS_DATA[cat] || TIPS_DATA.essentiels;
  const list = document.getElementById('tipsList');
  list.innerHTML = tips.map((t, i) => `
    <div class="tip-item" style="animation-delay:${i * 0.07}s">
      <span class="tip-icon">${t.icon}</span>
      <span class="tip-text">${t.text}</span>
    </div>
  `).join('');
}


/* ══════════════════════════════════════════════════════════
   LIVE LOCAL GUIDE – Connexion guide
══════════════════════════════════════════════════════════ */
function connectGuide(name) {
  const msg = document.getElementById('guideMsg');
  msg.innerHTML = `✅ Demande envoyée à <strong>${name}</strong> ! Vous serez contacté dans quelques minutes. 🎉`;

  // Simuler une notification après 2s
  setTimeout(() => {
    msg.innerHTML = `📱 <strong>${name}</strong> a accepté votre demande ! Chat en cours d'ouverture…`;
    setTimeout(() => { closePanel(); openPanel('concierge'); }, 1500);
  }, 2000);
}
// =========================
// GPS LOCATION SYSTEM
// =========================

// Button
const locationBtn =
document.getElementById("locationBtn");

// Result div
const locationResult =
document.getElementById("locationResult");


// Click Event
locationBtn.addEventListener("click", () => {

    // Check support
    if(navigator.geolocation){

        // Ask user location
        navigator.geolocation.getCurrentPosition(

            // SUCCESS
            (position) => {

                const latitude =
                position.coords.latitude;

                const longitude =
                position.coords.longitude;

                // Google Maps Link
                const mapsLink =
                `https://www.google.com/maps?q=${latitude},${longitude}`;

                // Display result
                locationResult.innerHTML = `

                    <h3>Your Location 📍</h3>

                    <p>
                        Latitude:
                        ${latitude.toFixed(4)}
                    </p>

                    <p>
                        Longitude:
                        ${longitude.toFixed(4)}
                    </p>

                    <br>

                    <a href="${mapsLink}"
                       target="_blank">

                       Open in Google Maps
                    </a>

                `;

            },

            // ERROR
            () => {

                locationResult.innerHTML = `
                    <p>
                        Location access denied ❌
                    </p>
                `;

            }

        );

    }

    else{

        locationResult.innerHTML = `
            <p>
                Geolocation not supported
            </p>
        `;

    }

});






// =========================
// USER LOCATION SYSTEM
// =========================

const detectBtn =
document.getElementById(
    "detectLocation"
);

const userLocation =
document.getElementById(
    "userLocation"
);


// Click Event

detectBtn.addEventListener(
    "click",

    () => {

        // Check support

        if(navigator.geolocation){

            navigator.geolocation
            .getCurrentPosition(

                // SUCCESS

                (position) => {

                    const lat =
                    position.coords.latitude;

                    const lng =
                    position.coords.longitude;

                    // Google Maps link

                    const mapsLink =
                    `https://www.google.com/maps?q=${lat},${lng}`;

                    // Display

                    userLocation.innerHTML = `

                        Latitude:
                        ${lat.toFixed(4)}

                        <br><br>

                        Longitude:
                        ${lng.toFixed(4)}

                        <br><br>

                        <a href="${mapsLink}"
                           target="_blank">

                           Open in Google Maps

                        </a>

                    `;

                },

                // ERROR

                () => {

                    userLocation.innerHTML =
                    "Location access denied ❌";

                }

            );

        }

        else{

            userLocation.innerHTML =
            "GPS not supported";

        }

    }

);
/* ══════════════════════════════════════════════════════
   CONTACT FORM — Envoie les données vers /contacts (SQLite)
   Remplace l'ancienne logique statique
══════════════════════════════════════════════════════ */
async function submitContactForm(event) {
  event.preventDefault();

  const btn    = document.getElementById('submitBtn');
  const loader = document.getElementById('submitLoader');
  btn.disabled = true;
  if (loader) loader.style.display = 'inline-block';

  // Récupérer les services cochés
  const services = [...document.querySelectorAll('input[name="services"]:checked')]
    .map(el => el.value);

  const payload = {
    first_name:     document.getElementById('firstName')?.value      || '',
    last_name:      document.getElementById('lastName')?.value       || '',
    email:          document.getElementById('email')?.value          || '',
    phone:          document.getElementById('phone')?.value          || '',
    location:       document.getElementById('location')?.value       || '',
    nationality:    document.getElementById('nationality')?.value    || '',
    destination:    document.getElementById('destChoice')?.value     || '',
    group_size:     document.getElementById('groupSize')?.value      || '',
    arrival_date:   document.getElementById('arrivalDate')?.value    || '',
    departure_date: document.getElementById('departureDate')?.value  || '',
    budget:         document.querySelector('input[name="budget"]:checked')?.value || '',
    services,
    subject:        document.getElementById('subject')?.value        || '',
    message:        document.getElementById('message')?.value        || '',
    source:         document.getElementById('source')?.value         || '',
  };

  try {
    const res  = await fetch('/contacts', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(payload),
    });
    const data = await res.json();

    if (!res.ok) throw new Error(data.error || 'Erreur serveur');

    // Afficher le message de succès
    document.getElementById('contactForm').style.display  = 'none';
    document.getElementById('formSuccess').style.display  = 'block';
    const nameEl = document.getElementById('successName');
    if (nameEl) nameEl.textContent = payload.first_name;

  } catch (err) {
    alert('Erreur lors de l\'envoi : ' + err.message);
  } finally {
    btn.disabled = false;
    if (loader) loader.style.display = 'none';
  }
}

function resetForm() {
  document.getElementById('contactForm').style.display  = '';
  document.getElementById('formSuccess').style.display  = 'none';
  document.getElementById('contactForm').reset();
}

// Tableau de bord : chronologie filtrable, schéma du secteur 7 cliquable, compteur.
// Les textes viennent uniquement des transmissions officielles de l'Odyssey IV.
// Thèmes possibles : "science", "technique", "equipage", "medias".

const EVENEMENTS = [
  { date: "2026-12-03T09:45", theme: "science", titre: "Premier survol de la zone Alpha",
    texte: "Premières images de la vallée d'Aurelia, avec des formations rocheuses stratifiées.", source: "Lt. A. Laurent" },
  { date: "2026-12-03T11:01", theme: "technique", titre: "Incident technique mineur",
    texte: "Capteur thermique du module 3 en panne. Capteur redondant, impact négligeable, réparation estimée à 4 h.", source: "Odyssey IV" },
  { date: "2026-12-03T13:01", theme: "equipage", titre: "Un message personnel fait le tour du monde",
    texte: "Le message d'un membre de l'équipage à ses parents fuite sur les réseaux sociaux. Réaction du public très positive.", source: "Odyssey IV" },
  { date: "2026-12-03T15:01", theme: "technique", titre: "Tempête solaire de classe M4",
    texte: "Débit des communications réduit à 10 % pendant 6 à 8 h. Protocole COM-DEGRAD activé.", source: "Alerte CCA" },
  { date: "2026-12-03T16:31", theme: "equipage", titre: "Rapport de fin de journée",
    texte: "La tempête décroît, le capteur est réparé. « L'équipage va bien. »", source: "Odyssey IV" },
  { date: "2026-12-03T18:31", theme: "science", titre: "Signal anormal dans le secteur 7",
    texte: "Signal électromagnétique de 3 min 42 s, fréquence non répertoriée, venant de la vallée d'Aurelia.", source: "Log automatique" },
  { date: "2026-12-03T19:46", theme: "science", titre: "Demande d'EVA d'investigation",
    texte: "Le Dr Patel demande une sortie d'urgence. La commandante Ripley évalue les risques.", source: "Odyssey IV" },
  { date: "2026-12-03T22:01", theme: "science", titre: "EVA dans le secteur 7",
    texte: "Laurent et Wong repèrent à 200 m une formation cristalline translucide d'environ 3 m, qui pulse régulièrement.", source: "Équipe EVA" },
  { date: "2026-12-04T00:01", theme: "science", majeur: true, titre: "Découverte confirmée, protocole NOVA",
    texte: "Structure cristalline bioluminescente de 3,2 m, cycle lumineux de 47 s, champ électromagnétique faible mais mesurable. Le signal venait d'elle.", source: "Odyssey IV" },
  { date: "2026-12-04T02:01", theme: "medias", titre: "Une rumeur devient virale",
    texte: "Un compte complotiste affirme que le CCA cache la vérité. Ripley dément : « Nous avons trouvé une structure cristalline, pas des petits hommes verts. »", source: "Cdt. E. Ripley" },
  { date: "2026-12-04T03:30", theme: "medias", titre: "Une vidéo truquée circule",
    texte: "Un deepfake présenté comme tourné à bord. Démenti officiel du CCA publié à 03:40.", source: "Alerte CCA" },
  { date: "2026-12-04", theme: "equipage", titre: "Les familles rassurées",
    texte: "« Ma mère m'a envoyé un message, elle va bien. Merci pour votre réactivité. »", source: "Dr E. Silva" }
];

const POINTS = {
  approche: {
    titre: "Point d'approche de l'EVA",
    texte: "Le 3 décembre à 22:01, Laurent et Wong aperçoivent un reflet à environ 200 mètres. Visibilité correcte, sol stable."
  },
  structure: {
    titre: "Structure cristalline",
    texte: "Bioluminescente, 3,2 m de haut. Elle émet de la lumière toutes les 47 secondes et génère un champ électromagnétique faible mais mesurable. C'est la source du signal. Confirmée le 4 décembre à 00:01."
  }
};

const DEBUT = new Date("2026-12-03T09:45"); // première transmission reçue en orbite

// Affiche une date courte : "3 déc. · 09:45" (ou seulement le jour si l'heure n'est pas connue)
function dateCourte(iso) {
  const d = new Date(iso);
  const jour = d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
  if (iso.length <= 10) return jour;
  return jour + " · " + d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
}

// Chronologie
const liste = document.getElementById("tdb-chrono");
const compte = document.getElementById("tdb-compte");

function afficheChrono(filtre) {
  liste.innerHTML = "";
  let n = 0;
  for (const e of EVENEMENTS) {
    if (filtre !== "tout" && e.theme !== filtre) continue;
    n++;
    const li = document.createElement("li");
    li.className = e.theme + (e.majeur ? " majeur" : "");
    li.innerHTML = `
      <time datetime="${e.date}">${dateCourte(e.date)}</time>
      <h3>${e.titre}</h3>
      <p>${e.texte}</p>
      <span class="tdb-source">${e.source}</span>`;
    liste.append(li);
  }
  compte.textContent = n + (n > 1 ? " événements affichés" : " événement affiché");
}

document.querySelectorAll("[data-filtre]").forEach(bouton => {
  bouton.addEventListener("click", () => {
    document.querySelectorAll("[data-filtre]").forEach(b => b.setAttribute("aria-pressed", "false"));
    bouton.setAttribute("aria-pressed", "true");
    afficheChrono(bouton.dataset.filtre);
  });
});

afficheChrono("tout");
document.getElementById("tdb-nb-transmissions").textContent = EVENEMENTS.length;

// Schéma du secteur 7
const info = document.getElementById("tdb-info");

function affichePoint(id) {
  document.querySelectorAll("[data-point]").forEach(p => p.setAttribute("aria-pressed", p.dataset.point === id));
  info.innerHTML = `<h3>${POINTS[id].titre}</h3><p>${POINTS[id].texte}</p>`;
}

document.querySelectorAll("[data-point]").forEach(p => {
  p.addEventListener("click", () => affichePoint(p.dataset.point));
});

affichePoint("structure");

// Compteur : temps écoulé depuis la première transmission
const ecoule = document.getElementById("tdb-ecoule");

function compteur() {
  const minutes = Math.floor((Date.now() - DEBUT) / 60000);
  if (minutes < 0) { ecoule.textContent = "le 3 décembre à 09:45"; return; }
  const h = Math.floor(minutes / 60);
  const m = String(minutes % 60).padStart(2, "0");
  ecoule.textContent = `${h} h ${m} min`;
}

compteur();
setInterval(compteur, 30000);

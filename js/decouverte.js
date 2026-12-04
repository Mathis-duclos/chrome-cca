// Section découverte : chronologie et données, d'après les transmissions de l'Odyssey IV.
// Nouvelle transmission : ajouter une entrée à la fin de CHRONOLOGIE.

const CHRONOLOGIE = [
  {
    quand: "3 déc. · 18:31",
    titre: "Un signal électromagnétique anormal",
    texte: "Les systèmes de l'Odyssey IV détectent un signal venant de la vallée d'Aurelia, secteur 7. Durée : 3 min 42 s. Fréquence non répertoriée dans les bases de données connues. L'équipage est informé."
  },
  {
    quand: "3 déc. · 19:46",
    titre: "Une EVA d'investigation demandée",
    texte: "Aucune correspondance dans les bases de données. La fréquence est trop régulière pour être du bruit. Le Dr Patel demande une sortie d'investigation d'urgence, la commandante Ripley évalue les risques."
  },
  {
    quand: "3 déc. · 22:01",
    titre: "Laurent et Wong dans le secteur 7",
    texte: "Visibilité correcte, sol stable. À 200 mètres, quelque chose reflète la lumière, ce n'est pas rocheux. C'est une formation cristalline, translucide, haute d'environ 3 mètres. Elle pulse, faiblement mais de manière régulière.",
    citation: "C'est une formation cristalline. Jamais vu ça.",
    auteur: "Équipe EVA"
  },
  {
    quand: "4 déc. · 00:01",
    titre: "Découverte confirmée",
    texte: "Ce que Laurent et Wong ont trouvé est une structure cristalline bioluminescente de 3,2 mètres de haut. Elle émet de la lumière selon un cycle de 47 secondes et génère un champ électromagnétique faible mais mesurable. Le signal capté à 18:31 venait d'elle. Le CCA active le protocole NOVA (Notification d'Observation Vérifiée Anomale).",
    citation: "Ce n'est pas un artefact. Ce n'est pas un bug. C'est quelque chose de fondamentalement nouveau.",
    auteur: "Odyssey IV",
    majeur: true
  },
  {
    quand: "4 déc. · 02:01",
    titre: "L'équipage rétablit les faits",
    texte: "Face aux rumeurs qui circulent sur les réseaux sociaux, la commandante Ripley appelle à rester factuel.",
    citation: "Nous avons trouvé une structure cristalline, pas des petits hommes verts.",
    auteur: "Cdt. E. Ripley"
  }
];

const DONNEES = [
  ["Objet", "Structure cristalline d'origine inconnue"],
  ["Hauteur", "3,2 m"],
  ["Aspect", "Translucide, bioluminescente"],
  ["Lumière", "Émission selon un cycle de 47 s"],
  ["Champ électromagnétique", "Faible mais mesurable"],
  ["Signal détecté", "3 déc. à 18:31, provient de la structure"],
  ["Durée du signal", "3 min 42 s"],
  ["Fréquence du signal", "Non répertoriée dans les bases connues"],
  ["Lieu", "Vallée d'Aurelia, secteur 7"],
  ["Distance au premier repérage", "≈ 200 m"],
  ["Conditions", "Visibilité correcte · sol stable"],
  ["Découvreurs", "Lt. A. Laurent et Spc. T. Wong"]
];

const chrono = document.getElementById("dec-chrono");
CHRONOLOGIE.forEach(e => {
  const li = document.createElement("li");
  if (e.majeur) li.className = "is-decouverte";
  li.innerHTML = `
    <span class="dec-num">${e.quand.split(" · ")[1]}</span>
    <div>
      <p class="dec-date">${e.quand.split(" · ")[0]}</p>
      <h3>${e.titre}</h3>
      <p>${e.texte}</p>
      ${e.citation ? `<blockquote>« ${e.citation} »<cite>${e.auteur}</cite></blockquote>` : ""}
    </div>`;
  chrono.append(li);
});

const donnees = document.getElementById("dec-donnees");
DONNEES.forEach(([label, valeur]) => {
  const ligne = document.createElement("div");
  ligne.innerHTML = `<dt>${label}</dt><dd>${valeur}</dd>`;
  donnees.append(ligne);
});

// ---------------------------------------------------------------
// Animations
// ---------------------------------------------------------------
const bouge = !matchMedia("(prefers-reduced-motion: reduce)").matches;

// Cycle de 47 s, même point de départ que le visualiseur du signal (EVA.signal.depuis)
const PERIODE = 47;
const DEPART = new Date("2026-12-03T23:24").getTime();
const phase = () => ((Date.now() - DEPART) / 1000) % PERIODE;

// Les animations CSS de 47 s démarrent au bon moment du cycle
document.documentElement.style.setProperty("--decalage", `-${phase().toFixed(2)}s`);

const compte = document.getElementById("dec-compte");
const tic = () => { compte.textContent = `${Math.ceil(PERIODE - phase())} s`; };
tic();
setInterval(tic, 250);

if (bouge) {
  document.documentElement.classList.add("dec-anime");

  // Apparition au défilement : tout ce qui est passé au-dessus du bas de l'écran
  // s'affiche (même après un saut direct vers le bas de la page)
  const aMontrer = [...document.querySelectorAll(".dec-section h2, .dec-chrono li, .dec-images figure, .dec-donnees dl div, .dec-faq details, .dec-chiffres li")];
  aMontrer.forEach((el, i) => el.style.setProperty("--k", i % 4));
  const revele = () => aMontrer.forEach(el => {
    if (el.classList.contains("vu") || el.getBoundingClientRect().top > innerHeight * 0.9) return;
    el.classList.add("vu");
    if (el.matches(".dec-chiffres li")) compteur(el.querySelector("b"));
  });
  addEventListener("scroll", revele, { passive: true });
  addEventListener("resize", revele);
  revele();

  // Chiffres clés : les nombres montent de 0 à leur valeur
  function compteur(b) {
    const texte = b.textContent;
    const debut = performance.now();
    const etape = t => {
      const p = Math.min(1, (t - debut) / 1200);
      const ease = 1 - Math.pow(1 - p, 3);
      b.textContent = texte.replace(/\d+(,\d+)?/g, n => {
        const dec = n.includes(",") ? n.split(",")[1].length : 0;
        return (parseFloat(n.replace(",", ".")) * ease).toFixed(dec).replace(".", ",");
      });
      if (p < 1) requestAnimationFrame(etape);
    };
    requestAnimationFrame(etape);
  }

  // Fil de la chronologie : se remplit avec le défilement
  const fil = document.getElementById("dec-chrono");
  const avance = () => {
    const r = fil.getBoundingClientRect();
    const p = (innerHeight * 0.6 - r.top) / r.height;
    fil.style.setProperty("--avance", Math.max(0, Math.min(1, p)).toFixed(3));
  };
  addEventListener("scroll", avance, { passive: true });
  avance();
}

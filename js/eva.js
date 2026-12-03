// Page de suivi EVA en direct — secteur 7
// ---------------------------------------------------------------
// Uniquement les informations transmises par l'équipe EVA.
// Rien n'est déduit ni complété : un champ inconnu reste à null
// et n'est pas affiché.
//
// Publier une mise à jour : ajouter une entrée à la fin de
// `EVA.updates` avec `publie` = date et heure de publication sur
// le site (« AAAA-MM-JJTHH:MM »). Fin de sortie : statut "terminee".
// ---------------------------------------------------------------

const EVA = {
  statut: "en-cours",            // "en-cours" | "terminee"
  equipe: "Laurent et Wong",
  zone: "Secteur 7",

  updates: [
    {
      publie: "2026-12-03T23:24",
      titre: "En approche du secteur 7",
      texte: "Laurent et Wong approchent du secteur 7. Visibilité correcte, sol stable.",
      citation: "CCA, Laurent et Wong en approche du secteur 7. Visibilité correcte. Sol stable.",
      carte: [90, 380]
    },
    {
      publie: "2026-12-03T23:24",
      titre: "Un reflet à 200 mètres",
      texte: "L'équipe aperçoit, à environ 200 mètres, quelque chose qui reflète la lumière. Ce n'est pas rocheux. L'équipe continue.",
      citation: "Il y a quelque chose qui reflète la lumière à 200 mètres. Ce n'est pas rocheux. On continue.",
      type: "signal",
      carte: [320, 330]
    },
    {
      publie: "2026-12-03T23:24",
      titre: "Une formation cristalline",
      texte: "L'objet est une formation cristalline, translucide, haute d'environ 3 mètres. Elle pulse, faiblement mais de manière régulière. L'équipe n'a jamais rien vu de tel.",
      citation: "C'est une formation cristalline. Jamais vu ça. Elle est translucide, haute d'environ 3 mètres, et elle… elle pulse. Faiblement, mais de manière régulière.",
      type: "decouverte",
      poi: "cristal"
    }
  ],

  // Carte du secteur 7 (js/carte-eva.js). Unités du SVG : 300 = 200 m,
  // la seule distance communiquée (repérage → formation). Le reste du
  // placement est schématique.
  // Étape : `carte: [x, y]` = position de l'équipe ; `poi: "id"` = étape
  // rattachée à un point d'intérêt. La position actuelle est la dernière
  // étape qui a une position.
  pois: [
    {
      id: "cristal",
      type: "Observation",
      nom: "Formation cristalline",
      pos: [560, 150],
      infos: ["Structure cristalline d'origine inconnue", "3,2 m de haut", "Émet de la lumière selon un cycle de 47 secondes", "Champ électromagnétique faible mais mesurable"]
    }
  ],

  donnees: [
    { label: "Objet", valeur: "Structure cristalline d'origine inconnue" },
    { label: "Hauteur", valeur: "3,2 m" },
    { label: "Aspect", valeur: "Translucide" },
    { label: "Lumière", valeur: "Émission selon un cycle de 47 s" },
    { label: "Champ électromagnétique", valeur: "Faible mais mesurable" },
    { label: "Signal détecté", valeur: "Provient de la structure" },
    { label: "Distance au repérage", valeur: "≈ 200 m" },
    { label: "Lieu", valeur: "Secteur 7" },
    { label: "Conditions", valeur: "Visibilité correcte · sol stable" }
  ],

  // Signal de la structure (js/signal.js). Seule la période de 47 s a été
  // mesurée. `depuis` = publication de la découverte sur le site : point de
  // départ du compteur de cycles.
  signal: {
    periode: 47,
    depuis: "2026-12-03T23:24"
  },

  // Ajouter ici les images reçues : { src, titre, legende }.
  // Un point d'intérêt de type "Image" ou "Prélèvement" s'ajoute dans `pois`.
  medias: []
};

// ---------------------------------------------------------------

const $ = id => document.getElementById(id);
const updates = EVA.updates;
const enCours = EVA.statut !== "terminee";
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; };

// Statut
const badge = $("eva-badge");
badge.dataset.statut = enCours ? "en-cours" : "terminee";
badge.textContent = enCours ? "En direct" : "Terminé";
const statut = $("eva-statut");
statut.dataset.statut = enCours ? "en-cours" : "terminee";
statut.textContent = enCours ? "En cours" : "Terminée";
$("eva-equipe").textContent = EVA.equipe;

// Fil horodaté (plus récent en haut)
const fmt = iso => {
  const d = new Date(iso);
  return {
    heure: d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }),
    complet: d.toLocaleString("fr-FR", { dateStyle: "long", timeStyle: "short" })
  };
};
const feed = $("eva-feed");
[...updates].reverse().forEach((u, k) => {
  const li = el("li", "post" + (u.type ? ` is-${u.type}` : "") + (k === 0 && enCours ? " is-latest" : ""));
  const t = fmt(u.publie);
  const time = el("time", "post-time", t.heure);
  time.dateTime = u.publie;
  time.title = `Publié le ${t.complet}`;
  li.append(time);
  const body = el("div", "post-body");
  if (k === 0 && enCours) body.append(el("p", "post-flash", "Dernière minute"));
  body.append(el("h3", "", u.titre), el("p", "", u.texte));
  if (u.citation) {
    const q = el("blockquote", "", `« ${u.citation} »`);
    q.append(el("cite", "", "Équipe EVA, secteur 7"));
    body.append(q);
  }
  li.append(body);
  feed.append(li);
});

// Données
const data = $("eva-data");
EVA.donnees.forEach(d => {
  const row = el("div", "data-row");
  row.append(el("dt", "", d.label), el("dd", "", d.valeur));
  data.append(row);
});

// Images
const media = $("eva-media");
$("eva-media-vide").hidden = EVA.medias.length > 0;
EVA.medias.forEach(m => {
  const li = el("li");
  const fig = el("figure");
  const img = el("img");
  img.src = m.src; img.alt = m.alt || m.titre; img.loading = "lazy";
  const cap = el("figcaption", "", m.titre);
  if (m.legende) cap.append(el("span", "", m.legende));
  fig.append(img, cap);
  li.append(fig);
  media.append(li);
});

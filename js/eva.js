// Page de suivi EVA en direct — secteur 7
// ---------------------------------------------------------------
// Uniquement les informations transmises par l'équipe EVA.
// Rien n'est déduit ni complété : un champ inconnu reste à null
// et la page l'affiche comme « non communiqué ».
//
// Publier une mise à jour : ajouter une entrée à la fin de
// `EVA.updates`. Renseigner `heure` (« 14:31 ») uniquement si
// elle a été communiquée. Fin de sortie : statut "terminee".
// ---------------------------------------------------------------

const EVA = {
  statut: "en-cours",            // "en-cours" | "terminee"
  equipe: "Laurent et Wong",
  zone: "Secteur 7",

  updates: [
    {
      heure: null,
      titre: "En approche du secteur 7",
      texte: "Laurent et Wong approchent du secteur 7. Visibilité correcte, sol stable.",
      citation: "CCA, Laurent et Wong en approche du secteur 7. Visibilité correcte. Sol stable.",
      carte: "approche"
    },
    {
      heure: null,
      titre: "Un reflet à 200 mètres",
      texte: "L'équipe aperçoit, à environ 200 mètres, quelque chose qui reflète la lumière. Ce n'est pas rocheux. L'équipe continue.",
      citation: "Il y a quelque chose qui reflète la lumière à 200 mètres. Ce n'est pas rocheux. On continue.",
      carte: "reperage",
      type: "signal"
    },
    {
      heure: null,
      titre: "Une formation cristalline",
      texte: "L'objet est une formation cristalline, translucide, haute d'environ 3 mètres. Elle pulse, faiblement mais de manière régulière. L'équipe n'a jamais rien vu de tel.",
      citation: "C'est une formation cristalline. Jamais vu ça. Elle est translucide, haute d'environ 3 mètres, et elle… elle pulse. Faiblement, mais de manière régulière.",
      carte: "formation",
      type: "decouverte"
    }
  ],

  donnees: [
    { label: "Objet", valeur: "Formation cristalline" },
    { label: "Hauteur", valeur: "≈ 3 m" },
    { label: "Aspect", valeur: "Translucide" },
    { label: "Lumière", valeur: "Pulse", note: "faiblement, de manière régulière", pulse: true },
    { label: "Distance au repérage", valeur: "≈ 200 m" },
    { label: "Conditions", valeur: "Visibilité correcte · sol stable" }
  ],

  // Ajouter ici les images reçues : { src, titre, legende }
  medias: []
};

// ---------------------------------------------------------------

const $ = id => document.getElementById(id);
const updates = EVA.updates;
const last = updates[updates.length - 1];
const enCours = EVA.statut !== "terminee";
const heure = h => h ? `${h} UTC` : "Heure non communiquée";

// Bandeau de statut
const statut = $("eva-statut");
statut.dataset.statut = enCours ? "en-cours" : "terminee";
statut.textContent = enCours ? "EVA en cours" : "EVA terminée";
$("eva-live-dot").hidden = !enCours;
$("eva-equipe").textContent = EVA.equipe;
$("eva-zone").textContent = EVA.zone;
$("eva-derniere").textContent = last.titre;

// Schéma : met en avant l'étape de la transmission choisie
const schema = $("eva-map");
const feed = $("eva-feed");
function select(i) {
  feed.querySelectorAll(".eva-item").forEach(li => li.classList.toggle("is-active", +li.dataset.i === i));
  schema.dataset.etape = updates[i].carte;
}

// Fil (plus récent en haut)
[...updates].reverse().forEach((u, k) => {
  const i = updates.length - 1 - k;
  const li = document.createElement("li");
  li.className = "eva-item" + (u.type ? ` is-${u.type}` : "");
  li.dataset.i = i;
  if (i === updates.length - 1 && enCours) li.classList.add("is-latest");

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "eva-item-btn";
  btn.setAttribute("aria-label", `${u.titre} : situer sur le schéma`);
  const time = document.createElement("time");
  time.className = "eva-time mono" + (u.heure ? "" : " is-unknown");
  time.textContent = u.heure || "--:--";
  time.title = heure(u.heure);
  const h = document.createElement("h3");
  h.textContent = u.titre;
  btn.append(time, h);
  li.append(btn);

  if (u.citation) {
    const q = document.createElement("blockquote");
    q.textContent = `« ${u.citation} »`;
    const cite = document.createElement("cite");
    cite.textContent = `Équipe EVA · ${heure(u.heure)}`;
    q.append(cite);
    li.append(q);
  }
  const p = document.createElement("p");
  p.textContent = u.texte;
  li.append(p);

  btn.addEventListener("click", () => select(i));
  feed.append(li);
});
select(updates.length - 1);

// Données
const data = $("eva-data");
EVA.donnees.forEach(d => {
  const card = document.createElement("article");
  card.className = "card eva-datum";
  const lab = document.createElement("p");
  lab.className = "hud-label";
  lab.textContent = d.label;
  const val = document.createElement("p");
  val.className = "eva-datum-val";
  val.textContent = d.valeur;
  if (d.pulse) {
    const s = document.createElement("span");
    s.className = "pulse-dot";
    s.setAttribute("aria-hidden", "true");
    val.prepend(s);
  }
  card.append(lab, val);
  if (d.note) {
    const note = document.createElement("p");
    note.className = "eva-datum-note";
    note.textContent = d.note;
    card.append(note);
  }
  data.append(card);
});

// Images
const media = $("eva-media");
$("eva-media-vide").hidden = EVA.medias.length > 0;
EVA.medias.forEach(m => {
  const li = document.createElement("li");
  const fig = document.createElement("figure");
  const img = document.createElement("img");
  img.src = m.src; img.alt = m.alt || m.titre; img.loading = "lazy";
  const cap = document.createElement("figcaption");
  const strong = document.createElement("strong");
  strong.textContent = m.titre;
  cap.append(strong);
  if (m.legende) {
    const meta = document.createElement("span");
    meta.textContent = m.legende;
    cap.append(meta);
  }
  fig.append(img, cap);
  li.append(fig);
  media.append(li);
});

// Carte interactive du secteur 7 (Leaflet) : parcours, étapes, points
// d'intérêt et position actuelle. Données : objet EVA de js/eva.js.

const LARGEUR = 800;
const HAUTEUR = 460;

// Les positions de js/eva.js sont en [x, y] avec y vers le bas (comme le SVG du plan).
// Leaflet attend [y, x] avec y vers le haut.
const versCarte = ([x, y]) => [HAUTEUR - y, x];

const heureDe = iso => new Date(iso).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });

const carte = L.map("carte", {
  crs: L.CRS.Simple,
  minZoom: -2,
  maxZoom: 2,
  zoomSnap: 0.25,
  attributionControl: false,
  scrollWheelZoom: false   // évite de zoomer en faisant défiler la page
});

const limites = [[0, 0], [HAUTEUR, LARGEUR]];
L.imageOverlay("assets/img/secteur7-plan.svg", limites).addTo(carte);
carte.setMaxBounds(L.latLngBounds(limites).pad(0.2));

const etapes = EVA.updates.map((u, i) => ({ ...u, num: i + 1 }));
const pois = Object.fromEntries(EVA.pois.map(p => [p.id, p]));
const placees = etapes.filter(e => e.carte);
const actuelle = placees[placees.length - 1];

// Vue de départ : cadrée sur le parcours et les points d'intérêt
const tousLesPoints = placees.map(e => versCarte(e.carte)).concat(EVA.pois.map(p => versCarte(p.pos)));
carte.fitBounds(L.latLngBounds(tousLesPoints), { padding: [40, 90] });

// Parcours effectué, puis progression annoncée vers les points d'intérêt suivants
L.polyline(placees.map(e => versCarte(e.carte)), { className: "parcours", interactive: false }).addTo(carte);
etapes.filter(e => e.poi && e.num > actuelle.num).forEach(e => {
  L.polyline([versCarte(actuelle.carte), versCarte(pois[e.poi].pos)], { className: "parcours-suite", interactive: false }).addTo(carte);
});

function popupEtape(e) {
  const ici = e === actuelle ? `<p class="popup-type popup-ici">Position actuelle de ${EVA.equipe}</p>` : "";
  return `${ici}<p class="popup-type">Étape ${e.num} · publiée à ${heureDe(e.publie)}</p>
          <h3>${e.titre}</h3>
          <p>${e.texte}</p>`;
}

// Un marqueur par élément cliquable ; on garde le lien étape → marqueur pour la liste
const marqueurDe = new Map();

placees.forEach(e => {
  const m = L.marker(versCarte(e.carte), {
    icon: L.divIcon({ className: "", html: `<span class="m-etape">${e.num}</span>`, iconSize: [26, 26] }),
    title: `Étape ${e.num} : ${e.titre}`
  }).bindPopup(popupEtape(e)).addTo(carte);
  marqueurDe.set(e, m);
});

EVA.pois.forEach(p => {
  const etape = etapes.find(e => e.poi === p.id);
  const html = `<p class="popup-type">${p.type}${etape ? ` · étape ${etape.num}, publiée à ${heureDe(etape.publie)}` : ""}</p>
                <h3>${p.nom}</h3>
                <ul>${p.infos.map(i => `<li>${i}</li>`).join("")}</ul>
                ${etape ? `<p>${etape.texte}</p>` : ""}`;
  const m = L.marker(versCarte(p.pos), {
    icon: L.divIcon({ className: "", html: `<span class="m-poi"></span><span class="m-label m-label-poi">${p.nom}</span>`, iconSize: [22, 22] }),
    title: `${p.type} : ${p.nom}`
  }).bindPopup(html).addTo(carte);
  if (etape) marqueurDe.set(etape, m);
});

// Position actuelle des astronautes : anneau autour de la dernière étape placée.
// Non cliquable, pour laisser accès au marqueur de l'étape en dessous.
const equipe = L.marker(versCarte(actuelle.carte), {
  icon: L.divIcon({ className: "", html: `<span class="m-equipe"></span><span class="m-label m-label-equipe">${EVA.equipe}</span>`, iconSize: [44, 44] }),
  interactive: false,
  keyboard: false,
  zIndexOffset: -100
}).addTo(carte);

// Bouton « Position actuelle »
const BoutonEquipe = L.Control.extend({
  onAdd() {
    const b = L.DomUtil.create("button", "carte-btn");
    b.type = "button";
    b.textContent = "Position actuelle";
    L.DomEvent.disableClickPropagation(b);
    b.addEventListener("click", () => { carte.flyTo(equipe.getLatLng(), 1); marqueurDe.get(actuelle).openPopup(); });
    return b;
  }
});
new BoutonEquipe({ position: "topright" }).addTo(carte);

// Liste horodatée : un clic centre la carte sur l'étape et ouvre sa fiche
const liste = document.getElementById("carte-etapes");
const boutons = [];
etapes.forEach(e => {
  const li = document.createElement("li");
  const b = document.createElement("button");
  b.type = "button";
  b.innerHTML = `<time datetime="${e.publie}">${heureDe(e.publie)}</time><span>${e.num}. ${e.titre}</span>`;
  b.addEventListener("click", () => {
    const m = marqueurDe.get(e);
    carte.flyTo(m.getLatLng(), 1);
    m.openPopup();
  });
  li.append(b);
  liste.append(li);
  boutons.push([e, li]);
});

// Surligne dans la liste l'étape dont la fiche est ouverte
const surligne = etape => boutons.forEach(([e, li]) => li.classList.toggle("actif", e === etape));
marqueurDe.forEach((m, e) => {
  m.on("popupopen", () => surligne(e));
  m.on("popupclose", () => surligne(null));
});

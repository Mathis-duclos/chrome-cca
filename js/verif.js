// Page « Vrai ou faux » : rumeurs vérifiées à partir des transmissions officielles reçues par le CCA.
// Nouvelle rumeur : ajouter une entrée à RUMEURS (verdict : "vrai" | "faux" | "trompeur").

const RUMEURS = [
  {
    id: "video-a-bord",
    rumeur: "Une vidéo montre une présence inconnue à bord de l'Odyssey IV.",
    contexte: "Vidéo en circulation sur les réseaux sociaux.",
    verdict: "faux",
    explication: "Cette vidéo est un deepfake, c'est-à-dire un montage truqué. Elle ne provient ni de l'équipage ni du CCA. La seule découverte de la mission est une structure cristalline d'origine inconnue, dans le secteur 7 de Kepler-452c.",
    source: "Alerte CCA du 4 décembre, 03:30, et démenti officiel du CCA, 03:40",
    lien: "crise.html#dementi"
  },
  {
    id: "le-cca-cache-la-verite",
    rumeur: "Le CCA cache ce qui a vraiment été trouvé dans le secteur 7.",
    contexte: "Affirmation d'un compte complotiste, devenue virale sur les réseaux sociaux et reprise par plusieurs médias.",
    verdict: "faux",
    explication: "Ce qui a été trouvé est une structure cristalline de 3,2 mètres, qui émet de la lumière selon un cycle de 47 secondes et génère un champ électromagnétique faible mais mesurable. Ces informations sont publiées sur ce site. Son origine reste inconnue : aucune conclusion n'est tirée à ce stade.",
    citation: "Nous avons trouvé une structure cristalline, pas des petits hommes verts.",
    auteur: "Cdt. E. Ripley",
    source: "Transmissions Odyssey IV du 4 décembre, 00:01 et 02:01",
    lien: "decouverte.html"
  },
  {
    id: "classement-manipule",
    rumeur: "Le classement des cellules de communication a été truqué.",
    verdict: "vrai",
    explication: "Une cellule de communication a manipulé les systèmes de scoring du Centre de Contrôle : plus de 3 600 CM frauduleux ont été injectés dans le classement. La cellule a été identifiée.",
    citation: "Restez factuel, restez intègre. On compte sur vous.",
    auteur: "Cdt. E. Ripley",
    source: "Alerte sécurité CCA du 4 décembre, 02:01"
  },
  {
    id: "signal-message",
    rumeur: "Le signal capté sur Kepler-452c est un message.",
    verdict: "trompeur",
    explication: "Un signal électromagnétique anormal a bien été capté le 3 décembre à 18:31 : 3 min 42 s, sur une fréquence absente des bases de données connues. Mais rien ne permet de parler de message. Il provient d'une structure cristalline qui génère un champ électromagnétique faible mais mesurable.",
    source: "Transmissions Odyssey IV du 3 décembre, 18:31, et du 4 décembre, 00:01",
    lien: "eva.html#signal"
  },
  {
    id: "vaisseau-en-panne",
    rumeur: "L'Odyssey IV est tombé en panne.",
    verdict: "trompeur",
    explication: "Un capteur thermique du module 3 a connu une défaillance le 3 décembre. C'est un capteur redondant, l'impact sur la mission est négligeable, et il a été réparé le jour même.",
    citation: "Rien de grave, c'est un capteur redondant.",
    auteur: "Équipage de l'Odyssey IV",
    source: "Transmissions Odyssey IV du 3 décembre, 11:01 et 16:31"
  },
  {
    id: "communications-coupees",
    rumeur: "Le CCA a coupé les communications pour cacher quelque chose.",
    verdict: "faux",
    explication: "La baisse des communications venait d'une tempête solaire de classe M4. Le débit a été réduit à 10 % et le protocole COM-DEGRAD activé. À 16:31, la tempête était en décroissance et le signal se stabilisait.",
    source: "Transmissions Odyssey IV du 3 décembre, 15:01 et 16:31"
  }
];

const LIBELLES = { vrai: "Vrai", faux: "Faux", trompeur: "Trompeur" };

const liste = document.getElementById("verif-liste");
let score = 0;
let repondues = 0;

RUMEURS.forEach((r, i) => {
  const carte = document.createElement("article");
  carte.className = "carte " + r.verdict;
  carte.id = r.id;

  let html = `<p class="carte-haut">Rumeur ${i + 1}<span class="tag">${LIBELLES[r.verdict]}</span></p>
    <h2>« ${r.rumeur} »</h2>`;
  if (r.contexte) html += `<p class="petit">${r.contexte}</p>`;
  html += `<p class="petit">Votre avis :</p>
    <p class="boutons">
      <button data-choix="vrai">Vrai</button>
      <button data-choix="faux">Faux</button>
      <button data-choix="trompeur">Trompeur</button>
    </p>
    <div class="reponse" hidden>
      <p class="resultat"></p>
      <p>${r.explication}</p>`;
  if (r.citation) html += `<p class="citation">« ${r.citation} »<br><span class="petit">${r.auteur}</span></p>`;
  html += `<p class="petit">Source CCA : ${r.source}`;
  if (r.lien) html += ` · <a href="${r.lien}">en savoir plus</a>`;
  html += `</p>
      <button class="partager">Copier le lien</button>
    </div>`;
  carte.innerHTML = html;

  // Clic sur un avis : on affiche la réponse
  for (const bouton of carte.querySelectorAll("[data-choix]")) {
    bouton.addEventListener("click", () => {
      const bon = bouton.dataset.choix === r.verdict;
      carte.querySelector(".resultat").textContent = bon ? "Bonne réponse !" : "Mauvaise réponse.";
      carte.querySelector(".reponse").hidden = false;
      carte.classList.add("ouverte");
      carte.querySelectorAll("[data-choix]").forEach(b => b.disabled = true);
      bouton.classList.add("choisi");
      repondues++;
      if (bon) score++;
      document.getElementById("verif-score").textContent = score;
    });
  }

  // Partage : copie le lien direct vers la carte
  const partager = carte.querySelector(".partager");
  partager.addEventListener("click", () => {
    const lien = location.origin + location.pathname + "#" + r.id;
    if (navigator.share) {
      navigator.share({ title: "Vrai ou faux · AURORA", text: r.rumeur + " → " + LIBELLES[r.verdict], url: lien }).catch(() => {});
    } else {
      navigator.clipboard.writeText(lien);
      partager.textContent = "Lien copié !";
    }
  });

  liste.append(carte);
});

document.getElementById("verif-total").textContent = RUMEURS.length;

// Si on arrive avec un lien partagé (#id), la réponse de la carte est déjà affichée
const cible = location.hash ? document.getElementById(location.hash.slice(1)) : null;
if (cible && cible.classList.contains("carte")) {
  cible.querySelector(".reponse").hidden = false;
  cible.classList.add("ouverte");
  cible.querySelectorAll("[data-choix]").forEach(b => b.disabled = true);
}

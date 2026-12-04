// Statut de l'équipage : les données sont dans data/equipage.json.
// Pour mettre à jour, il suffit de modifier ce fichier (bilan, statut, dernierContact, detail).
// Statuts possibles : "a-bord", "repos", "mission", "eva".

const STATUTS = {
  "a-bord": "À bord de l'Odyssey IV",
  "repos": "Au repos",
  "mission": "En mission",
  "eva": "En sortie (EVA)"
};

const quand = iso => new Date(iso).toLocaleString("fr-FR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });

async function afficheEquipage() {
  const zone = document.getElementById("equipage-statut");

  try {
    const reponse = await fetch("data/equipage.json", { cache: "no-store" });
    const donnees = await reponse.json();
    const membres = donnees.membres;

    // Bilan en haut du module
    const b = donnees.bilan;
    document.getElementById("equipage-bilan-texte").innerHTML =
      `« ${b.texte} » <span>${b.source}, ${quand(b.date)}</span>`;
    document.getElementById("equipage-contacts").textContent =
      `${membres.length} membres d'équipage sur ${membres.length} ont un contact enregistré.`;

    // Le contact le plus récent
    let dernier = membres[0];
    for (const m of membres) {
      if (m.dernierContact > dernier.dernierContact) dernier = m;
    }
    document.getElementById("equipage-dernier").textContent =
      `Dernier message reçu : ${quand(dernier.dernierContact)}, ${dernier.nom}.`;

    document.getElementById("equipage-maj").textContent = quand(donnees.miseAJour);
    document.getElementById("equipage-bilan").hidden = false;

    // Une carte par astronaute
    zone.innerHTML = "";
    for (const m of membres) {
      const carte = document.createElement("article");
      carte.className = "card crew-card";
      carte.innerHTML = `
        <img class="crew-photo" src="${m.photo}" alt="Portrait de ${m.nom}" width="360" height="360" loading="lazy">
        <p class="crew-role">${m.role}</p>
        <h3>${m.nom}</h3>
        <p>${m.presentation}</p>
        <p class="crew-statut" data-statut="${m.statut}">${STATUTS[m.statut] || m.statut}</p>
        <p class="crew-signe">
          Dernier contact : <time datetime="${m.dernierContact}">${quand(m.dernierContact)}</time><br>
          ${m.detail}
        </p>`;
      zone.append(carte);
    }
  } catch (erreur) {
    zone.innerHTML = "<p>Le statut de l'équipage n'a pas pu être chargé. Réessayez dans un instant.</p>";
  }
}

afficheEquipage();

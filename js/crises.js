function remplirTableauCrises(tbody, crises) {
    tbody.replaceChildren();
    const labels = ["Date", "Incident", "Gravité", "Statut", "Résolution"];

    crises.forEach(crise => {
        const ligne = tbody.insertRow();
        const valeurs = [
            new Date(crise.date_heure).toLocaleString("fr-FR"),
            crise.nature,
            crise.gravite,
            crise.statut,
            !crise.resolution || crise.resolution === "NULL" ? "—" : crise.resolution
        ];

        valeurs.forEach((valeur, index) => {
            const cellule = ligne.insertCell();
            cellule.textContent = valeur;
            cellule.dataset.label = labels[index];
            if (index === 2) cellule.dataset.gravite = crise.gravite;
            if (index === 3) cellule.dataset.statut = crise.statut;
        });
    });
}

async function afficherCrises() {
    const message = document.getElementById("crises-message");
    const messageHistorique = document.getElementById("historique-crises-message");
    const { data, error } = await supabaseClient
        .from("crises")
        .select("date_heure, nature, gravite, statut, resolution")
        .order("date_heure", { ascending: false });

    if (error) {
        console.error(error);
        message.textContent = "Impossible de charger les crises.";
        messageHistorique.textContent = "Impossible de charger l’historique des crises.";
        return;
    }

    remplirTableauCrises(document.getElementById("crises-list"), data);
    message.textContent = data.length ? "Source : Centre de Contrôle Aurora" : "Aucune crise signalée.";

    const crisesResolues = data.filter(crise => crise.statut?.trim().toLowerCase() === "résolu");
    remplirTableauCrises(document.getElementById("historique-crises-list"), crisesResolues);
    document.getElementById("historique-crises-tableau").hidden = !crisesResolues.length;
    messageHistorique.textContent = crisesResolues.length ? "" : "Aucune crise résolue pour le moment.";
}

afficherCrises();

async function afficherCrises() {
    const tbody = document.getElementById("crises-list");
    const message = document.getElementById("crises-message");
    const { data, error } = await supabaseClient
        .from("crises")
        .select("date_heure, nature, gravite, statut, resolution")
        .order("date_heure", { ascending: false });

    if (error) {
        console.error(error);
        message.textContent = "Impossible de charger les crises.";
        return;
    }

    tbody.replaceChildren();
    message.textContent = data.length ? "Source : Centre de Contrôle Aurora" : "Aucune crise signalée.";

    const labels = ["Date", "Incident", "Gravité", "Statut", "Résolution"];

    data.forEach(crise => {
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

afficherCrises();

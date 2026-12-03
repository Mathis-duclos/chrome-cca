const loginForm = document.getElementById("login-form");
const dashboard = document.getElementById("dashboard");
const alerteVisiteur = document.getElementById("admin-alerte-visiteur");
const criseForm = document.getElementById("crise-form");
const alerteForm = document.getElementById("alerte-form");
const alerteChamps = document.getElementById("alerte-champs");
const alerteTitre = document.getElementById("alerte-titre");
const alerteMessage = document.getElementById("alerte-message");
const alerteRetour = document.getElementById("alerte-retour");
const alerteVisibilite = document.getElementById("alerte-visibilite");
let alerteActive;

loginForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    const { error } = await supabaseClient.auth
        .signInWithPassword({ email, password });

    if (error) {
        alert(error.message);
        return;
    }

    verifierConnexion();
});

async function verifierConnexion() {

    const { data: { session } } =
        await supabaseClient.auth.getSession();

    const admin = session?.user.id === adminUserId;

    loginForm.hidden = admin;
    dashboard.inert = !admin;
    alerteVisiteur.hidden = true;

    if (admin) {
        afficherCrisesAdmin();
        chargerAlerteAdmin();
    } else {
        criseForm.reset();
        document.getElementById("admin-list").replaceChildren();
        alerteForm.reset();
        alerteChamps.disabled = true;
        alerteVisibilite.hidden = true;
        alerteRetour.textContent = "";

        const { data } = await lireAlerteSite();
        if (dashboard.inert && data && data.active !== false) {
            alerteVisiteur.hidden = false;
        }
    }
}

async function chargerAlerteAdmin() {
    alerteChamps.disabled = true;
    alerteRetour.textContent = "Chargement de l’alerte…";
    const { data, error } = await lireAlerteSite();

    if (dashboard.inert) return;
    if (error || !data) {
        alerteRetour.textContent = "Impossible de charger l’alerte.";
        return;
    }

    alerteTitre.value = data.titre;
    alerteMessage.value = data.message;
    afficherVisibiliteAlerte(data.active);
    alerteRetour.textContent = "";
    alerteChamps.disabled = false;
}

function afficherVisibiliteAlerte(active) {
    alerteActive = active;
    alerteVisibilite.hidden = typeof active !== "boolean";
    alerteVisibilite.textContent = active ? "Retirer l’alerte du site" : "Réafficher l’alerte";
}

alerteVisibilite.addEventListener("click", async () => {
    if (dashboard.inert || alerteChamps.disabled || alerteVisibilite.hidden) return;

    alerteChamps.disabled = true;
    alerteRetour.textContent = "Enregistrement…";
    const { data, error } = await supabaseClient
        .from("alerte_site")
        .update({ active: !alerteActive })
        .eq("id", 1)
        .select("active")
        .single();

    if (dashboard.inert) return;
    alerteChamps.disabled = false;
    if (error || !data) {
        alerteRetour.textContent = "Impossible de changer l’affichage de l’alerte.";
        return;
    }

    afficherVisibiliteAlerte(data.active);
    alerteRetour.textContent = data.active ? "L’alerte est de nouveau visible sur le site." : "L’alerte a été retirée du site.";
    alerteVisibilite.focus();
});

alerteForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (alerteChamps.disabled || dashboard.inert) return;

    const titre = alerteTitre.value.trim();
    const message = alerteMessage.value.trim();
    if (!titre || !message) {
        alerteRetour.textContent = "Renseigne le titre et le message de l’alerte.";
        return;
    }

    alerteChamps.disabled = true;
    alerteRetour.textContent = "Enregistrement…";
    const { error } = await supabaseClient
        .from("alerte_site")
        .update({ titre, message })
        .eq("id", 1)
        .select("id")
        .single();

    if (dashboard.inert) return;
    alerteChamps.disabled = false;
    alerteRetour.textContent = error ? "Impossible d’enregistrer l’alerte. Réessaie." : "Alerte enregistrée.";
});

document.getElementById("logout")
    .addEventListener("click", async () => {

        const { error } =
            await supabaseClient.auth.signOut();

        if (error) {
            alert(error.message);
            return;
        }

        verifierConnexion();
    });

    async function afficherCrisesAdmin() {

    const { data, error } = await supabaseClient
        .from("crises")
        .select("*")
        .order("date_heure", { ascending: false });

    if (dashboard.inert) return;
    if (error) {
        alert(error.message);
        return;
    }

    const tbody = document.getElementById("admin-list");

    tbody.innerHTML = "";

    data.forEach(crise => {

        const ligne = tbody.insertRow();

        const valeurs = [
            new Date(crise.date_heure)
                .toLocaleString("fr-FR"),
            crise.nature,
            crise.gravite,
            crise.statut,
            crise.resolution || "—"
        ];

        valeurs.forEach(valeur => {
            ligne.insertCell().textContent = valeur;
        });

        const actions = ligne.insertCell();

        const modifier = document.createElement("button");
        modifier.textContent = "Modifier";

        modifier.onclick = () => modifierCrise(crise);

        const supprimer = document.createElement("button");
        supprimer.textContent = "Supprimer";

        supprimer.onclick = () => supprimerCrise(crise.id);

        actions.append(modifier, supprimer);
    });
}

criseForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const id = document.getElementById("crise-id").value;

    const crise = {
        date_heure: new Date(
            document.getElementById("date_heure").value
        ).toISOString(),

        nature: document.getElementById("nature").value,
        gravite: document.getElementById("gravite").value,
        statut: document.getElementById("statut").value,

        resolution:
            document.getElementById("resolution").value.trim()
            || null
    };

    let resultat;

    if (id) {

        resultat = await supabaseClient
            .from("crises")
            .update(crise)
            .eq("id", id)
            .select()
            .single();

    } else {

        resultat = await supabaseClient
            .from("crises")
            .insert(crise)
            .select()
            .single();
    }

    if (resultat.error) {
        alert(resultat.error.message);
        return;
    }

    criseForm.reset();

    document.getElementById("crise-id").value = "";

    afficherCrisesAdmin();
});

function modifierCrise(crise) {

    document.getElementById("crise-id").value = crise.id;

    const date = new Date(crise.date_heure);

    date.setMinutes(
        date.getMinutes() - date.getTimezoneOffset()
    );

    document.getElementById("date_heure").value =
        date.toISOString().slice(0, 16);

    document.getElementById("nature").value = crise.nature;

    document.getElementById("gravite").value = crise.gravite;

    document.getElementById("statut").value = crise.statut;

    document.getElementById("resolution").value =
        crise.resolution || "";

    criseForm.scrollIntoView({ behavior: "smooth" });
}

criseForm.addEventListener("reset", () => {
    document.getElementById("crise-id").value = "";
});

async function supprimerCrise(id) {

    if (!confirm("Supprimer cette crise ?")) {
        return;
    }

    const { error } = await supabaseClient
        .from("crises")
        .delete()
        .eq("id", id)
        .select()
        .single();

    if (error) {
        alert(error.message);
        return;
    }

    afficherCrisesAdmin();
}

verifierConnexion();

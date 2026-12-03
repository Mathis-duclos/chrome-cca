const loginForm = document.getElementById("login-form");
const dashboard = document.getElementById("dashboard");
const criseForm = document.getElementById("crise-form");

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

    async function verifierConnexion() {

    const { data: { session } } =
        await supabaseClient.auth.getSession();

    const admin = session?.user.id === "c1efb660-f798-4273-9304-c72e9321aa92";

    loginForm.hidden = admin;
    dashboard.hidden = !admin;

    if (admin) {
        afficherCrisesAdmin();
    }
}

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
});

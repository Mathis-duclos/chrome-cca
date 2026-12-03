// Ajouter uniquement des informations dont la publication est autorisée.
const alerte = {
    publication: "confidentiel", // Statut initial, avant le premier changement depuis l’accueil.
    bulletins: [
        // { date: "2079-12-03", texte: "Texte du bulletin autorisé." },
    ]
};

const etiquette = document.getElementById("signal-publication");
const boutonPublication = document.getElementById("signal-publication-toggle");
const retourPublication = document.getElementById("signal-publication-retour");
const bulletinsSignal = document.getElementById("signal-bulletins");
const attenteBulletin = bulletinsSignal.firstElementChild;
let publication = alerte.publication;

function afficherPublication() {
    const estPublique = publication === "public";
    const statut = estPublique ? "Public" : "Confidentiel";
    etiquette.textContent = statut;
    boutonPublication.textContent = statut;
    boutonPublication.setAttribute("aria-label", estPublique
        ? "Public. Passer en mode confidentiel"
        : "Confidentiel. Passer en mode public");

    if (!estPublique || !alerte.bulletins.length) {
        bulletinsSignal.replaceChildren(attenteBulletin);
        return;
    }

    const liste = document.createElement("ol");
    liste.className = "signal-alert-bulletins";
    const formatDate = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "UTC" });

    [...alerte.bulletins].sort((a, b) => b.date.localeCompare(a.date)).forEach(bulletin => {
        const ligne = document.createElement("li");
        const date = document.createElement("time");
        date.dateTime = bulletin.date;
        date.textContent = formatDate.format(new Date(bulletin.date));
        ligne.append(date, " · ", bulletin.texte);
        liste.append(ligne);
    });

    bulletinsSignal.replaceChildren(liste);
}

async function chargerSignal() {
    const resultat = await supabaseClient
        .from("alerte_site")
        .select("titre, message, publication")
        .eq("id", 1)
        .single();

    // Continuer à afficher le signal si seule la première migration est installée.
    const { data, error } = resultat.error ? await supabaseClient
        .from("alerte_site")
        .select("titre, message")
        .eq("id", 1)
        .single() : resultat;

    if (error || !data) return;
    document.getElementById("signal-titre").textContent = data.titre;
    document.getElementById("signal-message").textContent = data.message;
    if (resultat.error) return;

    publication = data.publication ?? alerte.publication;
    afficherPublication();

    const { data: { session } } = await supabaseClient.auth.getSession();
    if (session?.user.id === adminUserId) {
        etiquette.hidden = true;
        boutonPublication.hidden = false;
    }
}

boutonPublication.addEventListener("click", async () => {
    if (boutonPublication.hidden || boutonPublication.disabled) return;
    const prochainePublication = publication === "public" ? "confidentiel" : "public";

    boutonPublication.disabled = true;
    retourPublication.hidden = false;
    retourPublication.textContent = "Enregistrement…";
    try {
        const { data, error } = await supabaseClient
            .from("alerte_site")
            .update({ publication: prochainePublication })
            .eq("id", 1)
            .select("publication")
            .single();
        if (error || !data) throw error ?? new Error("Alerte introuvable");

        publication = data.publication;
        afficherPublication();
        retourPublication.textContent = "Statut enregistré.";
    } catch {
        retourPublication.textContent = "Impossible de changer le statut. Réessaie.";
    } finally {
        boutonPublication.disabled = false;
        boutonPublication.focus();
    }
});

afficherPublication();

if (typeof supabaseClient !== "undefined" && window.supabase) {
    chargerSignal();
}

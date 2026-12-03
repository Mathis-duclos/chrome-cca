// Ajouter uniquement des informations dont la publication est autorisée.
const alerte = {
    publication: "confidentiel", // Statut initial, avant le premier changement depuis l’accueil.
    bulletins: [
        // { date: "2079-12-03", texte: "Texte du bulletin autorisé." },
    ]
};

const bandeauSignal = document.getElementById("signal-alert");
const etiquette = document.getElementById("signal-publication");
const boutonPublication = document.getElementById("signal-publication-toggle");
const retourPublication = document.getElementById("signal-publication-retour");
const bulletinsSignal = document.getElementById("signal-bulletins");
const attenteBulletin = bulletinsSignal.firstElementChild;
const messageConfidentiel = document.getElementById("signal-message-confidentiel");
const titreSignal = document.getElementById("signal-titre");
const messageSignal = document.getElementById("signal-message");
const titreConfidentiel = titreSignal.textContent;
let titrePublic = titreConfidentiel;
let publication = alerte.publication;

function afficherPublication() {
    const estPublique = publication === "public";
    const statut = estPublique ? "Public" : "Confidentiel";
    titreSignal.textContent = estPublique ? titrePublic : titreConfidentiel;
    messageConfidentiel.hidden = estPublique;
    messageSignal.hidden = !estPublique;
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
    const { data, error } = await lireAlerteSite();
    if (error || !data || data.active === false) return;

    titrePublic = data.titre;
    messageSignal.textContent = data.message;
    publication = data.publication ?? alerte.publication;
    afficherPublication();
    bandeauSignal.hidden = false;
    if (!Object.hasOwn(data, "publication")) return;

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

const toggleCommunication = document.getElementById("toggle-communication");
const communicationStatus = document.getElementById("communication-status");

function updateCommunication() {
    const degrade = document.body.classList.contains("mode-degrade");

    communicationStatus.textContent = degrade
        ? "⚠ TEMPÊTE SOLAIRE — S1GNAL PERTURBÉ // ERR_503"
        : "● Communications opérationnelles";

    toggleCommunication.textContent = degrade
        ? "Rétablir les communications"
        : "Activer le mode dégradé";
}

toggleCommunication.addEventListener("click", () => {
    document.body.classList.toggle("mode-degrade");
    updateCommunication();
});

updateCommunication();

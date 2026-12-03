// Visualiseur du signal de la structure cristalline du secteur 7.
// Donnée mesurée : une émission lumineuse toutes les 47 secondes (EVA.signal).
// La forme de la courbe et l'intensité relative sont une représentation :
// aucune valeur absolue n'a été communiquée.

const PERIODE = EVA.signal.periode;                  // secondes
const DEPUIS = new Date(EVA.signal.depuis).getTime(); // ms
const FENETRE = PERIODE * 2;                          // secondes visibles sur le graphique

const toile = document.getElementById("signal-trace");
const ctx = toile.getContext("2d");
const champ = id => document.getElementById(id);

// Intensité relative (0 à 1) à l'instant t, en secondes :
// un niveau de base faible et un pic au début de chaque cycle.
function intensite(t) {
  const phase = ((t % PERIODE) + PERIODE) % PERIODE;
  const ecart = Math.min(phase, PERIODE - phase);   // distance au pic le plus proche
  return 0.12 + 0.88 * Math.exp(-(ecart * ecart) / 8);
}

// Temps affiché : suit l'horloge, sauf en pause ou en vitesse accélérée.
let vitesse = 1;
let enPause = false;
let tAffiche = (Date.now() - DEPUIS) / 1000;
let dernier = performance.now();

function dessine() {
  const l = toile.clientWidth;
  const h = toile.clientHeight;
  const r = window.devicePixelRatio || 1;
  if (toile.width !== l * r || toile.height !== h * r) { toile.width = l * r; toile.height = h * r; }
  ctx.setTransform(r, 0, 0, r, 0, 0);
  ctx.clearRect(0, 0, l, h);

  // Zone du graphique, avec de la place pour les graduations
  const g = { x: 34, y: 10, l: l - 44, h: h - 36 };
  const x = ecart => g.x + g.l - (ecart / FENETRE) * g.l;   // ecart = secondes avant maintenant
  const y = v => g.y + g.h - v * g.h;

  ctx.font = "11px ui-monospace, Consolas, monospace";
  ctx.lineWidth = 1;

  // Axe vertical : 0 – 0,5 – 1
  ctx.fillStyle = "#8b9499";
  ctx.textAlign = "right";
  [0, 0.5, 1].forEach(v => {
    ctx.strokeStyle = v === 0 ? "#5c6468" : "#262b2e";
    ctx.beginPath(); ctx.moveTo(g.x, y(v)); ctx.lineTo(g.x + g.l, y(v)); ctx.stroke();
    ctx.fillText(String(v).replace(".", ","), g.x - 6, y(v) + 4);
  });

  // Axe horizontal : une graduation toutes les 10 s, de −90 s à 0 s
  ctx.textAlign = "center";
  for (let s = 0; s <= 90; s += 10) {
    ctx.strokeStyle = "#5c6468";
    ctx.beginPath(); ctx.moveTo(x(s), y(0)); ctx.lineTo(x(s), y(0) + 4); ctx.stroke();
    ctx.fillText(s === 0 ? "0 s" : `−${s}`, x(s), y(0) + 17);
  }

  // Début de chaque cycle : trait pointillé
  ctx.strokeStyle = "#3a4246";
  ctx.setLineDash([2, 4]);
  const debut = Math.ceil((tAffiche - FENETRE) / PERIODE) * PERIODE;
  for (let t = debut; t <= tAffiche; t += PERIODE) {
    ctx.beginPath(); ctx.moveTo(x(tAffiche - t), g.y); ctx.lineTo(x(tAffiche - t), y(0)); ctx.stroke();
  }
  ctx.setLineDash([]);

  // Courbe
  ctx.strokeStyle = "#E8FAFF";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let px = 0; px <= g.l; px += 2) {
    const ecart = FENETRE - (px / g.l) * FENETRE;
    const py = y(intensite(tAffiche - ecart));
    px === 0 ? ctx.moveTo(g.x + px, py) : ctx.lineTo(g.x + px, py);
  }
  ctx.stroke();

  // Valeur à l'instant affiché
  ctx.fillStyle = "#E8FAFF";
  ctx.fillRect(x(0) - 3, y(intensite(tAffiche)) - 3, 6, 6);
}

function metAJour(maintenant) {
  const dt = (maintenant - dernier) / 1000;
  dernier = maintenant;
  if (!enPause) tAffiche += dt * vitesse;

  const i = intensite(tAffiche);
  const phase = ((tAffiche % PERIODE) + PERIODE) % PERIODE;
  const reel = (Date.now() - DEPUIS) / 1000;

  champ("signal-voyant").style.opacity = (0.15 + i * 0.85).toFixed(2);
  champ("signal-intensite").textContent = `${Math.round(i * 100)} %`;
  champ("signal-prochaine").textContent = `${Math.ceil(PERIODE - phase)} s`;

  const synchro = !enPause && vitesse === 1 && Math.abs(tAffiche - reel) < 1;
  const mode = champ("signal-mode");
  mode.textContent = synchro ? "temps réel" : enPause ? "en pause" : `accéléré ${vitesse}×`;
  mode.dataset.synchro = synchro;

  dessine();
  requestAnimationFrame(metAJour);
}

// Interactions
const boutonPause = champ("signal-pause");
const boutonsVitesse = document.querySelectorAll("[data-vitesse]");

function choisitVitesse(v) {
  vitesse = v;
  boutonsVitesse.forEach(b => b.setAttribute("aria-pressed", Number(b.dataset.vitesse) === v));
}

function metEnPause(oui) {
  enPause = oui;
  boutonPause.textContent = oui ? "Reprendre" : "Pause";
  boutonPause.setAttribute("aria-pressed", oui);
}

boutonPause.addEventListener("click", () => metEnPause(!enPause));
boutonsVitesse.forEach(b => b.addEventListener("click", () => choisitVitesse(Number(b.dataset.vitesse))));
champ("signal-reel").addEventListener("click", () => {
  metEnPause(false);
  choisitVitesse(1);
  tAffiche = (Date.now() - DEPUIS) / 1000;
});

// « Réduire les animations » activé : on démarre en pause
if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) metEnPause(true);

requestAnimationFrame(metAJour);

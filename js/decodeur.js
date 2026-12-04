// Décodeur du message du secteur 7 (EVT13-C).
// Faits transmis : cycle passé de 47 s à 4,7 s, champ électromagnétique × 10,
// séquence structurée qui se répète. Le découpage en temps ci-dessous est
// une représentation pédagogique de l'analyse (protocole NOVA : hypothèse).

const GROUPES = [2, 3, 5, 7, 11, 13];   // impulsions par groupe
const TEMPS = 4.7;                       // secondes par temps

// Motif de 47 temps : chaque groupe d'impulsions est suivi d'un silence.
const MOTIF = GROUPES.flatMap(n => [...Array(n).fill(1), 0]);   // 41 + 6 = 47

const calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = id => document.getElementById(id);

// Prépare un canvas à la bonne résolution et renvoie son contexte et sa taille
function prepare(toile) {
  const l = toile.clientWidth, h = toile.clientHeight, r = window.devicePixelRatio || 1;
  if (toile.width !== Math.round(l * r) || toile.height !== Math.round(h * r)) {
    toile.width = Math.round(l * r); toile.height = Math.round(h * r);
  }
  const ctx = toile.getContext("2d");
  ctx.setTransform(r, 0, 0, r, 0, 0);
  ctx.clearRect(0, 0, l, h);
  return { ctx, l, h };
}

/* ---------- Ouverture : la courbe du signal (maquette Figma) ---------- */
const onde = $("dco-onde");
let phase = 0;

function dessineOnde() {
  const { ctx, l, h } = prepare(onde);
  const bascule = l * 0.82;                 // moment du changement de cycle
  const lent = Math.max(l / 13, 60);        // longueur d'onde avant
  const rapide = lent / 6;                  // après : bien plus serré
  const milieu = h * 0.5;

  const trace = () => {
    ctx.beginPath();
    let angle = 0;
    for (let x = 0; x <= l; x += 1.5) {
      const apres = Math.min(Math.max((x - bascule) / 40, 0), 1);   // transition douce
      const periode = lent + (rapide - lent) * apres;
      angle += (2 * Math.PI * 1.5) / periode;
      const amp = h * (0.26 + 0.12 * apres);
      const y = milieu + Math.sin(angle - phase * (1 + 5 * apres)) * amp;
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
  };

  ctx.lineJoin = "round";
  ctx.strokeStyle = "rgba(232,250,255,.22)"; ctx.lineWidth = 12; trace(); ctx.stroke();
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 4; trace(); ctx.stroke();

  ctx.strokeStyle = "rgba(248,248,248,.6)";
  ctx.lineWidth = 1.5;
  ctx.setLineDash([6, 6]);
  ctx.beginPath(); ctx.moveTo(bascule, 0); ctx.lineTo(bascule, h); ctx.stroke();
  ctx.setLineDash([]);
}

/* ---------- Étape 1 : comparer les deux rythmes ---------- */
const FENETRE = 94;   // secondes
let tLecture = 0;     // tête de lecture, en secondes dans la fenêtre

function dessineRythme(toile, impulsions) {
  const { ctx, l, h } = prepare(toile);
  const x = s => (s / FENETRE) * l;
  const base = h - 14;

  // Graduations toutes les 4,7 s
  ctx.strokeStyle = "#1d2022"; ctx.lineWidth = 1;
  for (let s = 0; s <= FENETRE; s += TEMPS) { ctx.beginPath(); ctx.moveTo(x(s), 6); ctx.lineTo(x(s), base); ctx.stroke(); }
  ctx.strokeStyle = "#5c6468"; ctx.beginPath(); ctx.moveTo(0, base); ctx.lineTo(l, base); ctx.stroke();

  // Impulsions : pics étroits, plus lumineux une fois passés par la tête de lecture
  impulsions.forEach(s => {
    const passe = calme || s <= tLecture;
    ctx.strokeStyle = passe ? "#E8FAFF" : "#3a4246";
    ctx.lineWidth = passe ? 3 : 2;
    if (passe) { ctx.shadowColor = "rgba(232,250,255,.8)"; ctx.shadowBlur = 10; }
    ctx.beginPath(); ctx.moveTo(x(s), base); ctx.lineTo(x(s), 10); ctx.stroke();
    ctx.shadowBlur = 0;
  });

  ctx.fillStyle = "#8b9499";
  ctx.font = "11px ui-monospace, Consolas, monospace";
  ctx.textAlign = "left"; ctx.fillText("0 s", 0, h - 1);
  ctx.textAlign = "right"; ctx.fillText("94 s", l, h - 1);

  if (!calme) {
    ctx.strokeStyle = "rgba(248,248,248,.5)"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x(tLecture), 0); ctx.lineTo(x(tLecture), base); ctx.stroke();
  }
}

const IMPULSIONS_AVANT = [2, 49];
const IMPULSIONS_APRES = MOTIF.slice(0, 20).map((b, i) => b ? 2 + i * TEMPS : null).filter(v => v !== null);

function dessineEtape1() {
  dessineRythme($("dco-avant"), IMPULSIONS_AVANT);
  dessineRythme($("dco-apres"), IMPULSIONS_APRES);
}

/* ---------- Animation partagée ---------- */
let dernier = performance.now();
function boucle(maintenant) {
  const dt = (maintenant - dernier) / 1000;
  dernier = maintenant;
  phase += dt * 1.2;
  tLecture = (tLecture + dt * 10) % FENETRE;   // lecture accélérée × 10
  dessineOnde();
  if (etape === 1) dessineEtape1();
  requestAnimationFrame(boucle);
}

/* ---------- Navigation entre les étapes ---------- */
let etape = 1;
function allerA(n) {
  etape = n;
  document.querySelectorAll(".dco-panneau").forEach(p => { p.hidden = Number(p.dataset.panneau) !== n; });
  document.querySelectorAll(".dco-etapes li").forEach(li => {
    const k = Number(li.dataset.etape);
    li.classList.toggle("is-active", k === n);
    li.classList.toggle("is-fait", k < n);
    if (k === n) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current");
  });
  $("dco-jauge").style.width = `${n * 25}%`;
  const panneau = document.querySelector(`[data-panneau="${n}"]`);
  panneau.querySelector("h3").setAttribute("tabindex", "-1");
  panneau.querySelector("h3").focus({ preventScroll: true });
  document.querySelector(".dco-etapes").scrollIntoView({ behavior: calme ? "auto" : "smooth", block: "start" });
  if (n === 1) dessineEtape1();
}
document.querySelectorAll("[data-suivant]").forEach(b => b.addEventListener("click", () => allerA(Number(b.dataset.suivant))));

/* ---------- Étape 2 : chercher la répétition ---------- */
const bande = $("dco-bande");
const ENREGISTREMENT = [...MOTIF, ...MOTIF, ...MOTIF];   // trois répétitions captées

function construitBande() {
  bande.innerHTML = "";
  const ligne2 = document.createElement("div");
  ligne2.className = "dco-bande";
  ligne2.id = "dco-bande-decalee";
  ligne2.setAttribute("aria-hidden", "true");
  for (let i = 0; i < 47; i++) {
    const a = document.createElement("i");
    a.className = "dco-temps" + (ENREGISTREMENT[i] ? " is-on" : "");
    bande.appendChild(a);
    const b = document.createElement("i");
    b.className = "dco-temps";
    ligne2.appendChild(b);
  }
  bande.after(ligne2);
}

function afficheDecalage(k) {
  const cases = $("dco-bande-decalee").children;
  let accords = 0;
  for (let i = 0; i < 47; i++) {
    const v = ENREGISTREMENT[i + k];
    cases[i].className = "dco-temps" + (v ? " is-on" : "");
    if (v === ENREGISTREMENT[i]) accords++;
  }
  const pct = Math.round((accords / 47) * 100);
  $("dco-scan-texte").innerHTML = `Décalage testé : <b>${k}</b> temps · concordance : <b>${pct} %</b>`;
  return pct;
}

$("dco-scanner").addEventListener("click", () => {
  const bouton = $("dco-scanner");
  bouton.disabled = true;
  let k = 1;
  const fin = () => {
    afficheDecalage(47);
    document.querySelectorAll(".dco-bande .dco-temps").forEach(c => c.classList.add("is-motif"));
    $("dco-scan-texte").innerHTML = `Concordance parfaite à <b>47 temps</b> · le motif dure 47 × 4,7 s = <b>220,9 s</b>, soit environ 3 min 41 s`;
    bouton.hidden = true;
    $("dco-vers-3").hidden = false;
    $("dco-vers-3").focus();
  };
  if (calme) { fin(); return; }
  const pas = () => {
    afficheDecalage(k);
    if (k >= 47) { fin(); return; }
    k++;
    setTimeout(pas, k > 40 ? 160 : 55);
  };
  pas();
});

/* ---------- Étape 3 : compter les groupes ---------- */
let comptes = 0;
function construitGroupes() {
  const zone = $("dco-groupes");
  zone.innerHTML = "";
  comptes = 0;
  $("dco-nb-comptes").textContent = "0";
  GROUPES.forEach((n, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "dco-groupe";
    b.setAttribute("aria-label", `Groupe ${i + 1} : compter ses impulsions`);
    b.innerHTML = `<span class="dco-points">${"<i></i>".repeat(n)}</span><b></b><span>groupe ${i + 1}</span>`;
    b.addEventListener("click", () => compte(b, n, i));
    zone.appendChild(b);
  });
}

function compte(b, n, i) {
  if (b.classList.contains("is-compte")) return;
  b.classList.add("is-compte");
  b.querySelector("b").textContent = n;
  b.setAttribute("aria-label", `Groupe ${i + 1} : ${n} impulsions`);
  comptes++;
  $("dco-nb-comptes").textContent = comptes;
  if (comptes === GROUPES.length) {
    $("dco-tout-compter").hidden = true;
    $("dco-vers-4").hidden = false;
  }
}

$("dco-tout-compter").addEventListener("click", () => {
  document.querySelectorAll(".dco-groupe").forEach((b, i) => setTimeout(() => compte(b, GROUPES[i], i), calme ? 0 : i * 180));
});

/* ---------- Étape 4 : interpréter ---------- */
const RETOURS = {
  hasard: "Peu probable : les écarts entre les valeurs ne varient pas au hasard, et le motif se répète à l'identique depuis 10:31 UTC.",
  fibonacci: "Bonne intuition, mais non : dans ce type de suite, 5 + 7 donnerait 12, or le groupe suivant compte 11 impulsions.",
  premiers: "C'est l'hypothèse retenue par l'équipe scientifique : chaque valeur ne se divise que par 1 et par elle-même."
};

document.querySelectorAll(".dco-choix button").forEach(b => b.addEventListener("click", () => {
  document.querySelectorAll(".dco-choix button").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
  $("dco-retour").textContent = RETOURS[b.dataset.reponse];
  if (b.dataset.reponse === "premiers") {
    b.classList.add("is-juste");
    $("dco-revelation").hidden = false;
    $("dco-revelation").scrollIntoView({ behavior: calme ? "auto" : "smooth", block: "start" });
  }
}));

$("dco-recommencer").addEventListener("click", () => {
  $("dco-revelation").hidden = true;
  $("dco-retour").textContent = "";
  document.querySelectorAll(".dco-choix button").forEach(x => { x.setAttribute("aria-pressed", "false"); x.classList.remove("is-juste"); });
  $("dco-bande-decalee").remove();
  construitBande();
  $("dco-scan-texte").textContent = "Décalage testé : 0 temps";
  $("dco-scanner").hidden = false; $("dco-scanner").disabled = false;
  $("dco-vers-3").hidden = true;
  construitGroupes();
  $("dco-tout-compter").hidden = false;
  $("dco-vers-4").hidden = true;
  allerA(1);
});

/* ---------- Démarrage ---------- */
construitBande();
construitGroupes();
dessineOnde();
dessineEtape1();
if (calme) {
  window.addEventListener("resize", () => { dessineOnde(); if (etape === 1) dessineEtape1(); });
} else {
  requestAnimationFrame(boucle);
}

// Section « Décoder le signal » de la page d'accueil (EVT13-C).
// Faits transmis : cycle passé de 47 s à 4,7 s, champ électromagnétique × 10,
// séquence structurée qui se répète. Le découpage en temps, la lecture du
// préambule et la traduction sont présentés comme des hypothèses (protocole NOVA).

(() => {
  const console_ = document.getElementById("dcd-console");
  if (!console_) return;

  const CIBLE = 4.7;                         // période réelle, en secondes
  const GROUPES = [2, 3, 5, 7, 11, 13];
  const MOTIF = GROUPES.flatMap(n => [...Array(n).fill(1), 0]);   // 41 impulsions + 6 silences = 47 temps

  // Traduction provisoire, ligne par ligne, avec l'indice de confiance de l'équipe
  const MESSAGE = [
    ["Nous sommes ceux qui veillent sur la vallée.", 94],
    ["Notre peuple est né ici, quand la rivière coulait encore.", 88],
    ["Quand l'eau s'est retirée, nous avons choisi la pierre et la lumière pour durer.", 71],
    ["Nous comptons le temps en battements. À chaque battement, nous sommes moins nombreux.", 66],
    ["Vous êtes venus à deux. Vous avez marché jusqu'à nous. Nous vous avons entendus.", 91],
    ["Nous ne voulons pas être les derniers à nous souvenir. Dites-nous qui vous êtes.", 83]
  ];
  const GLYPHES = "▖▗▘▙▚▛▜▝▞▟◆◇○●◐◑◒◓░▒▓";

  const calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = id => document.getElementById(id);
  const toile = $("dcd-trace");
  const ctx = toile.getContext("2d");
  const curseur = $("dcd-periode");

  let etape = 1;
  let periode = Number(curseur.value);
  let nettete = 0;
  let verrouille = false;

  const brouille = n => Array.from({ length: n }, () => (Math.random() < .18 ? " " : GLYPHES[Math.floor(Math.random() * GLYPHES.length)])).join("");

  /* ---------- Étapes ---------- */
  const ETATS = { 1: "En attente d'accord", 2: "Signal verrouillé · 4,7 s", 3: "Préambule identifié", 4: "Message décodé" };
  function allerA(n) {
    etape = n;
    console_.dataset.etape = n;
    $("dcd-etat").textContent = ETATS[n];
    console_.querySelectorAll(".dcd-etapes li").forEach((li, i) => {
      li.classList.toggle("is-active", i + 1 === n);
      li.classList.toggle("is-fait", i + 1 < n);
      if (i + 1 === n) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current");
    });
    console_.querySelectorAll("[data-commande]").forEach(c => {
      const k = Number(c.dataset.commande);
      c.hidden = !(k === n || (k === 3 && n === 4));
    });
  }

  /* ---------- Étape 1 : accorder ---------- */
  function lisCurseur() {
    const avant = periode;
    periode = Number(curseur.value);
    // Un glissé rapide peut sauter la zone de 4,7 s : on verrouille aussi si on la traverse
    const traverse = (avant - CIBLE) * (periode - CIBLE) < 0;
    // Netteté : maximale à 4,7 s, décroît vite en échelle logarithmique
    const ecart = Math.abs(Math.log(periode / CIBLE));
    nettete = Math.max(0, Math.exp(-ecart * ecart * 9));
    const pct = Math.round(nettete * 100);
    $("dcd-valeur").textContent = periode.toFixed(1).replace(".", ",") + " s";
    $("dcd-nettete").textContent = pct + " %";
    $("dcd-jauge").style.width = pct + "%";
    curseur.style.setProperty("--p", ((periode - 1) / 46) * 100 + "%");
    if (!verrouille && (Math.abs(periode - CIBLE) <= 0.25 || traverse)) verrouille_();
  }

  function verrouille_() {
    verrouille = true;
    curseur.value = CIBLE;
    periode = CIBLE; nettete = 1;
    $("dcd-valeur").textContent = "4,7 s";
    $("dcd-nettete").textContent = "100 %";
    $("dcd-jauge").style.width = "100%";
    curseur.style.setProperty("--p", ((CIBLE - 1) / 46) * 100 + "%");
    curseur.disabled = true;
    setTimeout(() => allerA(2), calme ? 0 : 700);
  }
  curseur.addEventListener("input", lisCurseur);

  /* ---------- Étape 2 : isoler ---------- */
  const bande = $("dcd-bande");
  const nombres = $("dcd-nombres");
  function prepareBande() {
    bande.innerHTML = MOTIF.map(b => `<i class="${b ? "is-on" : ""}"></i>`).join("");
    nombres.innerHTML = GROUPES.map(n => `<li>${n}</li>`).join("");
  }

  $("dcd-isoler").addEventListener("click", () => {
    $("dcd-isoler").disabled = true;
    const cases = bande.children;
    let i = 0, groupe = 0;
    const pas = () => {
      if (i >= MOTIF.length) { $("dcd-isoler").hidden = true; $("dcd-vers-3").hidden = false; $("dcd-vers-3").focus(); return; }
      if (MOTIF[i]) cases[i].classList.add("is-lu");
      else { nombres.children[groupe].classList.add("is-lu"); groupe++; }
      i++;
      calme ? pas() : setTimeout(pas, MOTIF[i - 1] ? 45 : 260);
    };
    pas();
  });
  $("dcd-vers-3").addEventListener("click", () => { allerA(3); $("dcd-decoder").focus(); });

  /* ---------- Étapes 3 et 4 : décoder, lire ---------- */
  const liste = $("dcd-message");
  function prepareMessage() {
    liste.innerHTML = MESSAGE.map(([t]) => `<li><span class="dcd-texte" aria-hidden="true">${brouille(t.length)}</span><span class="dcd-confiance"></span></li>`).join("");
    $("dcd-progression").textContent = "0 / 6 lignes";
  }

  // Les lignes encore brouillées scintillent doucement
  let scintille = setInterval(() => {
    if (calme) return;
    liste.querySelectorAll("li:not(.is-lu):not(.is-en-cours) .dcd-texte").forEach(el => { el.textContent = brouille(el.textContent.length); });
  }, 900);

  function decodeLigne(k) {
    return new Promise(fin => {
      const li = liste.children[k];
      const [texte, confiance] = MESSAGE[k];
      const zone = li.querySelector(".dcd-texte");
      li.classList.add("is-en-cours");
      const termine = () => {
        li.classList.remove("is-en-cours");
        li.classList.add("is-lu");
        zone.textContent = `« ${texte} »`;
        zone.removeAttribute("aria-hidden");
        li.querySelector(".dcd-confiance").innerHTML = `Confiance de la traduction : <b>${confiance} %</b>`;
        $("dcd-progression").textContent = `${k + 1} / 6 lignes`;
        fin();
      };
      if (calme) { termine(); return; }
      let fixes = 0;
      const t = setInterval(() => {
        fixes += Math.ceil(texte.length / 22);
        zone.textContent = texte.slice(0, fixes) + brouille(Math.max(0, texte.length - fixes));
        if (fixes >= texte.length) { clearInterval(t); setTimeout(termine, 120); }
      }, 45);
    });
  }

  $("dcd-decoder").addEventListener("click", async () => {
    $("dcd-decoder").disabled = true;
    $("dcd-titre-3").textContent = "Décodage en cours…";
    // Sur mobile, le journal est sous les commandes : on l'amène à l'écran
    if (window.innerWidth <= 900) document.querySelector(".dcd-droite").scrollIntoView({ behavior: calme ? "auto" : "smooth", block: "start" });
    for (let k = 0; k < MESSAGE.length; k++) await decodeLigne(k);
    clearInterval(scintille);
    allerA(4);
    $("dcd-titre-3").textContent = "Le message parle de leur peuple";
    $("dcd-texte-3").textContent = "Une fois le préambule passé, la séquence a pu être lue ligne par ligne. Voici la traduction provisoire de l'équipe scientifique. Elle sera affinée à chaque nouveau cycle de 4,7 s.";
    $("dcd-decoder").hidden = true;
    $("dcd-rejouer").hidden = false;
    $("dcd-final").hidden = false;
  });

  $("dcd-rejouer").addEventListener("click", () => {
    verrouille = false;
    curseur.disabled = false;
    curseur.value = 30;
    $("dcd-isoler").disabled = false; $("dcd-isoler").hidden = false; $("dcd-vers-3").hidden = true;
    $("dcd-decoder").disabled = false; $("dcd-decoder").hidden = false; $("dcd-rejouer").hidden = true;
    $("dcd-final").hidden = true;
    $("dcd-titre-3").textContent = "Le préambule : des nombres premiers";
    $("dcd-texte-3").textContent = "2, 3, 5, 7, 11, 13. Ces nombres ne se divisent que par 1 et par eux-mêmes : une façon de dire « ceci n'est pas du bruit ». L'équipe du Dr Patel s'en sert comme clé pour lire la partie suivante du signal.";
    clearInterval(scintille);
    scintille = setInterval(() => {
      if (calme) return;
      liste.querySelectorAll("li:not(.is-lu):not(.is-en-cours) .dcd-texte").forEach(el => { el.textContent = brouille(el.textContent.length); });
    }, 900);
    prepareBande(); prepareMessage(); lisCurseur(); allerA(1);
    curseur.focus();
  });

  /* ---------- Oscilloscope ---------- */
  const FENETRE = 30;   // secondes visibles
  let t0 = performance.now();

  // Signal réel : une impulsion au début de chaque temps allumé du motif
  function vrai(t) {
    const k = Math.floor(t / CIBLE);
    if (!MOTIF[((k % 47) + 47) % 47]) return 0;
    const ph = t - k * CIBLE;
    return Math.exp(-(ph * ph) / 0.05);
  }
  // Ce qu'on entend avec une mauvaise période : le signal se mélange au bruit
  function bruit(t) {
    return 0.35 * Math.sin(t * 7.1) * Math.sin(t * 2.3 + 1) + 0.25 * Math.sin(t * 13.7 + 2) + 0.2 * Math.sin(t * 31 + Math.sin(t));
  }

  function dessine(maintenant) {
    const l = toile.clientWidth, h = toile.clientHeight, r = window.devicePixelRatio || 1;
    if (toile.width !== Math.round(l * r) || toile.height !== Math.round(h * r)) { toile.width = Math.round(l * r); toile.height = Math.round(h * r); }
    ctx.setTransform(r, 0, 0, r, 0, 0);
    ctx.clearRect(0, 0, l, h);

    // Quadrillage
    ctx.strokeStyle = "#1b1e20"; ctx.lineWidth = 1;
    for (let x = 0; x <= l; x += l / 10) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y <= h; y += h / 5) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(l, y); ctx.stroke(); }

    const temps = calme ? 0 : (maintenant - t0) / 1000;
    const base = h * 0.78, amp = h * 0.56;
    const n = nettete;
    // Avec une période d'écoute fausse, les impulsions sont étalées et décalées
    const etire = CIBLE / periode;

    const trace = () => {
      ctx.beginPath();
      for (let px = 0; px <= l; px += 2) {
        const t = temps + (px / l) * FENETRE - FENETRE;
        const v = n * vrai(t) + (1 - n) * (0.45 * vrai(t * etire) + bruit(t) * 0.8);
        const y = base - v * amp;
        px === 0 ? ctx.moveTo(px, y) : ctx.lineTo(px, y);
      }
    };
    ctx.lineJoin = "round";
    ctx.strokeStyle = `rgba(232,250,255,${0.08 + 0.2 * n})`; ctx.lineWidth = 8; trace(); ctx.stroke();
    ctx.strokeStyle = n > .95 ? "#ffffff" : "#b9c2c6"; ctx.lineWidth = 2; trace(); ctx.stroke();

    if (!calme) requestAnimationFrame(dessine);
  }

  /* ---------- Démarrage ---------- */
  prepareBande();
  prepareMessage();
  lisCurseur();
  allerA(1);
  requestAnimationFrame(dessine);
  if (calme) window.addEventListener("resize", () => requestAnimationFrame(dessine));
  curseur.addEventListener("input", () => { if (calme) requestAnimationFrame(dessine); });
})();

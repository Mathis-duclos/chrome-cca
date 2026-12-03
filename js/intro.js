// Intro radar animée au scroll : l'Odyssey IV est un point sur le radar.
// Étapes : approche de Kepler-452c → équipage → dézoom distance (en direct) → dézoom 18 mois.
(() => {
  const intro = document.querySelector('.intro');
  if (!intro) return;
  const sticky = intro.querySelector('.intro-sticky');
  const svg = document.getElementById('world');
  const cam = document.getElementById('cam');
  const radar = document.getElementById('radar');
  const rings = [...radar.querySelectorAll('.ring')];
  const ringLabel = document.getElementById('ring-label');
  const crewDots = [...radar.querySelectorAll('.crew-dots i')];
  const panels = [...intro.querySelectorAll('.panel')];
  const steps = [...intro.querySelectorAll('.intro-steps li')];
  const labKepler = document.getElementById('lab-kepler');
  const labEarth = document.getElementById('lab-earth');
  const distEl = document.getElementById('dist-km');
  const monthEl = document.getElementById('month-count');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --- Monde (unités arbitraires) : Kepler-452c en (0,0), la Terre loin à gauche
  const EARTH = [-2200, 300], CTRL = [-1100, -600], END = [-70, -12];
  const bez = t => {
    const u = 1 - t;
    return [u * u * EARTH[0] + 2 * u * t * CTRL[0] + t * t * END[0], u * u * EARTH[1] + 2 * u * t * CTRL[1] + t * t * END[1]];
  };
  const trajD = `M${EARTH[0]} ${EARTH[1]}Q${CTRL[0]} ${CTRL[1]} ${END[0]} ${END[1]}`;
  document.getElementById('traj').setAttribute('d', trajD);

  // 18 points = 18 mois, répartis sur la trajectoire
  const monthPts = Array.from({ length: 18 }, (_, i) => bez((i + 1) / 18));
  const dots = pts => pts.map(p => `M${p[0].toFixed(1)} ${p[1].toFixed(1)}h0`).join('');
  document.getElementById('months').setAttribute('d', dots(monthPts));
  const monthsOn = document.getElementById('months-on');
  const trail = document.getElementById('trail');

  // Étoiles : répartition log-radiale pour qu'il y en ait à toutes les échelles
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const star = () => {
    const r = Math.exp(Math.log(30) + rnd() * (Math.log(14000) - Math.log(30)));
    const a = rnd() * Math.PI * 2;
    return [END[0] + Math.cos(a) * r, END[1] + Math.sin(a) * r];
  };
  document.getElementById('stars-a').setAttribute('d', dots(Array.from({ length: 900 }, star)));
  document.getElementById('stars-b').setAttribute('d', dots(Array.from({ length: 220 }, star)));

  // --- Caméra : largeur de monde visible (bw) selon la progression p
  const KEYS = [ // [p, bw, t sur la trajectoire]
    [0, 620, 0.9], [0.19, 300, 0.985], [0.25, 150, 1], [0.39, 150, 1],
    [0.46, 5000, 1], [0.63, 5000, 1], [0.7, 7200, 1], [0.9, 7200, 1], [1, 9000, 1]
  ];
  const ease = x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  function cameraAt(p) {
    let i = 0;
    while (i < KEYS.length - 2 && p > KEYS[i + 1][0]) i++;
    const [p0, b0, t0] = KEYS[i], [p1, b1, t1] = KEYS[i + 1];
    const k = ease(clamp((p - p0) / (p1 - p0)));
    return { bw: Math.exp(Math.log(b0) + (Math.log(b1) - Math.log(b0)) * k), t: t0 + (t1 - t0) * k };
  }

  // --- Mise en page
  let W, H, CX, CY, R;
  function layout() {
    W = sticky.clientWidth; H = sticky.clientHeight;
    const mobile = W < 760;
    CX = mobile ? W / 2 : W * 0.64;
    CY = mobile ? 64 + (H - 64) * 0.24 : H / 2;
    R = mobile ? Math.min(W * 0.36, (H - 64) * 0.19) : Math.min(W * 0.3, H * 0.42);
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    radar.style.setProperty('--cx', CX + 'px');
    radar.style.setProperty('--cy', CY + 'px');
    radar.style.setProperty('--R', R + 'px');
    sticky.style.setProperty('--rx', (CX / W * 100) + '%');
    sticky.style.setProperty('--ry', (CY / H * 100) + '%');
    rings.forEach((el, i) => { const d = R * 2 * (i + 1) / 4; el.style.width = el.style.height = d + 'px'; });
    radar.style.setProperty('--cr', Math.max(26, R * 0.16) + 'px');
  }

  // Échelle affichée sur le radar (rayon du cercle extérieur), du km aux années-lumière.
  // Le monde n'est pas à l'échelle : km par unité interpolé entre « planète » (zoom proche) et « 1 400 a.-l. Terre-Kepler ».
  const LY = 9.4607e12, EARTH_UNITS = Math.hypot(EARTH[0] - END[0], EARTH[1] - END[1]);
  const KPU_NEAR = 9000 / 40, KPU_FAR = 1400 * LY / EARTH_UNITS;
  function ringText(bw, s) {
    const n = clamp((Math.log(bw) - Math.log(150)) / (Math.log(5000) - Math.log(150)));
    const km = (R / s) * Math.exp(Math.log(KPU_NEAR) + (Math.log(KPU_FAR) - Math.log(KPU_NEAR)) * n);
    const f = x => x.toLocaleString('fr-FR', { maximumSignificantDigits: 3 });
    if (km < 1e9) return `rayon ${f(km)} km`;
    if (km < LY * 0.1) return `rayon ${f(km / 1.496e8)} UA`;
    return `rayon ${f(km / LY)} a.-l.`;
  }

  // Distance en direct : 1 400 a.-l. + dérive (vitesse orbitale de la Terre, ~29,8 km/s)
  const D0 = 13244980000000000n, EPOCH = Date.UTC(2026, 11, 3);
  const liveDistance = () => (D0 + BigInt(Math.floor((Date.now() - EPOCH) / 1000 * 29.78))).toLocaleString('fr-FR');

  // --- Boucle
  let target = 0, cur = 0, lastMonths = -1, lastRing = '';
  function progress() {
    const r = intro.getBoundingClientRect();
    return clamp(-r.top / (r.height - innerHeight));
  }
  function render(p) {
    const { bw, t } = cameraAt(p);
    const s = Math.min(W, H) / bw;
    const ship = bez(t);
    cam.setAttribute('transform', `translate(${CX} ${CY}) scale(${s}) translate(${-ship[0]} ${-ship[1]})`);
    const proj = q => [CX + (q[0] - ship[0]) * s, CY + (q[1] - ship[1]) * s];
    const k = proj([0, 0]), e = proj(EARTH);
    labKepler.style.transform = `translate(${k[0] + Math.max(10, 40 * s + 6)}px, ${k[1] - 10}px)`;
    labEarth.style.transform = `translate(${e[0] + 12}px, ${e[1] - 10}px)`;
    labEarth.style.opacity = clamp((p - 0.4) / 0.05);
    labKepler.style.opacity = clamp((s - 0.12) / 0.2);

    const rt = ringText(bw, s);
    if (rt !== lastRing) { ringLabel.textContent = rt; lastRing = rt; }

    // Équipage : 6 points s'allument autour du vaisseau
    const crewOn = Math.round(clamp((p - 0.22) / 0.12) * 6) * (p < 0.42 ? 1 : 0);
    crewDots.forEach((d, i) => d.classList.toggle('on', i < crewOn));

    // Mois : la trace du voyage se redessine de la Terre jusqu'ici
    const m = p < 0.44 ? 18 : Math.round(clamp((p - 0.68) / 0.18) * 18);
    if (m !== lastMonths) {
      lastMonths = m;
      monthEl.textContent = m;
      monthsOn.setAttribute('d', p < 0.64 ? '' : dots(monthPts.slice(0, m)));
      const n = Math.max(2, m * 4);
      const pts = Array.from({ length: n }, (_, i) => bez(m / 18 * i / (n - 1)));
      trail.setAttribute('d', m && p >= 0.64 ? 'M' + pts.map(q => q.map(v => v.toFixed(1)).join(' ')).join('L') : '');
    }

    // Panneaux de texte
    panels.forEach(el => {
      const a = +el.dataset.from, b = +el.dataset.to;
      const o = a === 0 ? clamp((b - p) / 0.04) : Math.min(clamp((p - a) / 0.04), clamp((b - p) / 0.04));
      el.style.opacity = o;
      el.classList.toggle('on', o > 0.02);
      el.style.pointerEvents = o > 0.5 ? 'auto' : 'none';
    });
    const stage = p < 0.21 ? 0 : p < 0.42 ? 1 : p < 0.65 ? 2 : 3;
    steps.forEach((li, i) => li.classList.toggle('on', i === stage));
    sticky.style.opacity = 1 - clamp((p - 0.93) / 0.07) * 0.6;
  }
  function frame() {
    target = progress();
    cur = reduced ? target : cur + (target - cur) * 0.12;
    if (Math.abs(target - cur) < 0.0005) cur = target;
    render(cur);
    if (distEl.closest('.panel').classList.contains('on')) distEl.textContent = liveDistance();
    requestAnimationFrame(frame);
  }
  // --- Snap par étape sur téléphone : un geste = une étape complète
  const SNAP = [0, 0.35, 0.545, 0.88];
  const touch = matchMedia('(pointer: coarse), (max-width: 760px)');
  let settled = 0, lastY = scrollY, dir = 0, snapping = false, idle;
  const span = () => intro.offsetHeight - innerHeight;
  const yOf = q => intro.offsetTop + q * span();
  function snapTo(y) {
    snapping = true;
    scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' });
  }
  function onSettle() {
    if (snapping) { snapping = false; settled = nearest(progress()); return; }
    if (!touch.matches) return;
    const p = progress(), y = scrollY;
    if (y > yOf(1) + 2 || y < 0) return; // hors de l'intro : défilement libre
    const i = nearest(p);
    if (Math.abs(p - SNAP[i]) < 0.004) { settled = i; return; }
    let next = dir > 0 ? settled + 1 : dir < 0 ? settled - 1 : i;
    if (next >= SNAP.length) { snapTo(document.getElementById('mission').offsetTop - 64); return; }
    next = clamp(next, 0, SNAP.length - 1);
    snapTo(yOf(SNAP[next]));
  }
  function nearest(p) { let b = 0; SNAP.forEach((q, i) => { if (Math.abs(q - p) < Math.abs(SNAP[b] - p)) b = i; }); return b; }
  addEventListener('scroll', () => {
    const y = scrollY;
    if (!snapping && y !== lastY) dir = Math.sign(y - lastY);
    lastY = y;
    clearTimeout(idle);
    idle = setTimeout(onSettle, 140);
  }, { passive: true });

  layout();
  addEventListener('resize', layout);
  cur = target = progress();
  requestAnimationFrame(frame);
})();

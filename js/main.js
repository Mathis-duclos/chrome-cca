// Menu mobile
const toggle = document.querySelector('.nav-toggle');
const nav = document.getElementById('nav');
toggle.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded', open);
});
nav.addEventListener('click', e => { if (e.target.tagName === 'A') { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', false); } });

// Lightbox galerie
const items = [...document.querySelectorAll('#gallery figure')];
const lb = document.getElementById('lightbox');
const lbImg = lb.querySelector('img');
const lbCap = lb.querySelector('figcaption');
let current = 0;

function show(i) {
  current = (i + items.length) % items.length;
  const fig = items[current];
  const img = fig.querySelector('img');
  lbImg.src = fig.querySelector('.thumb').dataset.full || img.src;
  lbImg.alt = img.alt;
  const cap = fig.querySelector('figcaption');
  lbCap.textContent = [...cap.children].map(el => el.textContent.trim()).join(' — ');
}
items.forEach((fig, i) => fig.querySelector('.thumb').addEventListener('click', () => { show(i); lb.showModal(); }));
lb.querySelector('.lb-close').addEventListener('click', () => lb.close());
lb.querySelector('.lb-prev').addEventListener('click', () => show(current - 1));
lb.querySelector('.lb-next').addEventListener('click', () => show(current + 1));
lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
document.addEventListener('keydown', e => {
  if (!lb.open) return;
  if (e.key === 'ArrowLeft') show(current - 1);
  if (e.key === 'ArrowRight') show(current + 1);
});

// Carrousel : boutons précédent / suivant
const track = document.getElementById('gallery');
const prev = document.querySelector('.car-prev');
const next = document.querySelector('.car-next');
const step = () => track.querySelector('.slide').offsetWidth + 20;
prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
function updateButtons() {
  prev.disabled = track.scrollLeft < 5;
  next.disabled = track.scrollLeft + track.clientWidth > track.scrollWidth - 5;
}
track.addEventListener('scroll', updateButtons, { passive: true });
window.addEventListener('resize', updateButtons);
updateButtons();

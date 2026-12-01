const $ = (id) => document.getElementById(id);
const root = document.documentElement;
const logos = [...document.querySelectorAll('.logo')];

/* ---------- Favicon : suit le thème du navigateur (onglets clairs ou sombres) ---------- */
const FAVICONS = { light: 'favicon-48.png', dark: 'favicon-dark-48.png' };
const osDark = matchMedia('(prefers-color-scheme: dark)');
const setFavicon = () => $('fav').setAttribute('href', osDark.matches ? FAVICONS.dark : FAVICONS.light);
setFavicon();
osDark.addEventListener('change', setFavicon);

/* ---------- Fond sombre ---------- */
let userChose = false;
try { userChose = !!localStorage.getItem('talco-theme'); } catch (e) {}
function applyTheme(t, save) {
  root.dataset.theme = t;
  $('theme-label').textContent = t === 'dark' ? 'Fond clair' : 'Fond sombre';
  $('tc').setAttribute('content', t === 'dark' ? '#0e111c' : '#eef3f8');
  if (save) { try { localStorage.setItem('talco-theme', t); } catch (e) {} }
}
applyTheme(root.dataset.theme || 'light', false);
$('theme').addEventListener('click', () => {
  userChose = true;
  applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', true);
});
osDark.addEventListener('change', (e) => { if (!userChose) applyTheme(e.matches ? 'dark' : 'light', false); });

/* ---------- Animation d'arrivée : chaque logo vient de son côté ---------- */
const FROM = {
  left:   { x: '-115vw', y: '0',      r: -16 },
  tl:     { x: '-90vw',  y: '-110vh', r: 14 },
  right:  { x: '115vw',  y: '0',      r: 16 },
  top:    { x: '0',      y: '-115vh', r: 10 },
  bottom: { x: '0',      y: '115vh',  r: -10 },
};
async function intro() {
  const box = $('logos');
  // On attend le décodage des images pour que l'animation ne démarre pas "dans le vide"
  await Promise.race([
    Promise.all(logos.map((el) => el.querySelector('img').decode().catch(() => {}))),
    new Promise((r) => setTimeout(r, 1500)),
  ]);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches; // plus court, sans rotation
  logos.forEach((el, i) => {
    const f = FROM[el.dataset.from];
    const anim = el.animate(
      [
        { transform: `translate(${f.x}, ${f.y}) rotate(${calm ? 0 : f.r}deg) scale(.8)` },
        { transform: 'none' },
      ],
      { duration: calm ? 650 : 1150, delay: 150 + i * 160, easing: 'cubic-bezier(.2, .9, .25, 1.1)', fill: 'backwards' }
    );
    anim.finished.then(() => el.classList.add('ready')).catch(() => el.classList.add('ready'));
  });
  box.style.visibility = 'visible'; // les logos sont déjà hors écran grâce au remplissage "backwards"
}
if (typeof Element.prototype.animate === 'function') {
  intro();
} else {
  $('logos').style.visibility = 'visible';
  logos.forEach((el) => el.classList.add('ready'));
}

/* ---------- Calques en grand : sites des réseaux et présentation, avec une simple croix ---------- */
const site = $('site'), frame = $('frame'), about = $('about');
let layer = null;                       // calque ouvert : 'site', 'about' ou null
const el = { site, about };
function openLayer(name) {
  layer = name;
  el[name].classList.add('open');
  el[name].setAttribute('aria-hidden', 'false');
  try { history.pushState({ layer: name }, ''); } catch (e) {}   // le bouton « retour » du téléphone ferme aussi
  el[name].querySelector('.x-close').focus({ preventScroll: true });
}
function closeLayer(fromPop) {
  if (!layer) return;
  const name = layer;
  layer = null;
  el[name].classList.remove('open');
  el[name].setAttribute('aria-hidden', 'true');
  if (name === 'site') setTimeout(() => { if (layer !== 'site') frame.src = 'about:blank'; }, 520);   // coupe le son
  if (!fromPop && history.state && history.state.layer) history.back();
}

function openSite(url) {
  if (layer === 'about') { about.classList.remove('open'); about.setAttribute('aria-hidden', 'true'); layer = null; history.replaceState({ layer: 'site' }, ''); }
  frame.src = url;
  site.classList.add('open'); site.setAttribute('aria-hidden', 'false');
  if (layer === null && !(history.state && history.state.layer)) { try { history.pushState({ layer: 'site' }, ''); } catch (e) {} }
  layer = 'site';
  $('site-close').focus({ preventScroll: true });
}
['site-close', 'about-close'].forEach((id) => $(id).addEventListener('click', () => closeLayer(false)));
addEventListener('popstate', () => closeLayer(true));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !document.querySelector('dialog[open]')) closeLayer(false); });

logos.forEach((card) => card.addEventListener('click', () => {
  if (card.dataset.url) return openSite(card.dataset.url);   // IDFM, Lignes d'Azur, TER ZOU, RFN : le site s'ouvre en grand
  openLayer('about');                                        // Talco Mobilités : la présentation
}));
document.querySelectorAll('.net').forEach((b) => b.addEventListener('click', () => openSite(b.dataset.url)));

/* ---------- Installation de l'application ---------- */
let deferredPrompt = null;
const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
if (installed) { $('install').hidden = true; $('install2').hidden = true; }

let installing = null;
function runInstall() {                   // fenêtre d'installation native, tout de suite
  if (installing) return installing;      // déjà en cours : on ne rouvre pas le mode d'emploi par-dessus
  if (!deferredPrompt) return Promise.resolve(false);
  const p = deferredPrompt;
  deferredPrompt = null;
  p.prompt();
  installing = p.userChoice
    .then((c) => { if (c.outcome === 'accepted') { $('install').hidden = true; $('install2').hidden = true; } return true; })
    .catch(() => true)
    .finally(() => { installing = null; });
  return installing;
}
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredPrompt = e; });
addEventListener('appinstalled', () => { deferredPrompt = null; $('install').hidden = true; $('install2').hidden = true; });

// Automatique : dès le premier geste (les navigateurs exigent un toucher), l'installation est proposée sans autre étape
let autoTried = false;
['click', 'keydown'].forEach((t) => addEventListener(t, (e) => {
  if (autoTried || installed || !deferredPrompt || e.target.closest?.('#install')) return;
  autoTried = true;
  runInstall();
}, true));

function platform() {
  const ua = navigator.userAgent;
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'ios';
  if (/Android/.test(ua)) return 'android';
  if (/Macintosh/.test(ua)) return 'mac';
  return 'desk'; // Windows, Linux, ChromeOS
}

$('install2').addEventListener('click', () => $('install').click());
$('install').addEventListener('click', async () => {
  if (await runInstall()) return;  // Chrome, Edge, Android : installation directe
  const me = platform();           // Safari (iOS) n'a pas d'installation directe : mode d'emploi
  document.querySelectorAll('#howto [data-p]').forEach((n) => n.classList.toggle('me', n.dataset.p === me));
  $('howto').showModal();
});

if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

/* ---------- Conditions d'utilisation ---------- */
const openTerms = () => { const d = $('terms'); d.showModal(); d.scrollTop = 0; };
$('terms-open').addEventListener('click', openTerms);
$('terms-open2').addEventListener('click', openTerms);



/* ===== mise à jour automatique : détecte une nouvelle version et propose de recharger ===== */
(() => {
  const BUILD = document.querySelector('meta[name="build"]').content;
  const bar = document.createElement('div');
  bar.id = 'updbar'; bar.hidden = true;
  bar.innerHTML = '<span>✨ Nouvelle version de TalcoWord disponible</span><button type="button" class="btn sm pri" id="updgo">Actualiser</button><button type="button" class="link" id="updx">Plus tard</button>';
  document.body.appendChild(bar);

  async function hardRefresh() {
    try { const regs = await navigator.serviceWorker.getRegistrations(); await Promise.all(regs.map(r => r.unregister())); } catch (_) {}
    try { const ks = await caches.keys(); await Promise.all(ks.map(k => caches.delete(k))); } catch (_) {}
    const u = new URL(location.href); u.searchParams.set('maj', Date.now().toString(36)); location.replace(u.toString());
  }
  window.twHardRefresh = hardRefresh;
  const ff=document.getElementById('fForce'); if(ff) ff.addEventListener('click', hardRefresh);
  document.getElementById('updgo').addEventListener('click', hardRefresh);
  document.getElementById('updx').addEventListener('click', () => { bar.hidden = true; });
  const offer = () => { bar.hidden = false; };

  // 1) compare la version de la page affichée avec celle du serveur (requête conditionnelle, légère)
  let checking = false;
  async function check() {
    if (checking || navigator.onLine === false || document.hidden) return;
    checking = true;
    try {
      const r = await fetch(location.pathname + '?v=' + Date.now(), { cache: 'no-store' });
      const m = (await r.text()).match(/<meta name="build" content="([^"]+)"/);
      if (m && m[1] !== BUILD) offer();
    } catch (_) {} finally { checking = false; }
  }
  setTimeout(check, 4000);
  setInterval(check, 5 * 60 * 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
  addEventListener('online', check);

  // 2) service worker : mise à jour forcée au chargement + rechargement quand le nouveau prend la main
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    navigator.serviceWorker.getRegistration().then(reg => {
      if (!reg) return;
      reg.update().catch(() => {});
      reg.addEventListener('updatefound', () => {
        const w = reg.installing;
        if (w) w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) offer(); });
      });
    });
    const had = !!navigator.serviceWorker.controller; let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (!had || reloaded) return; reloaded = true; location.reload(); });
  }
})();


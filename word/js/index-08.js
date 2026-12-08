
/* ===== ACCUEIL ===== */
(() => {
  const T = window.TW, $ = T.$;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CATN = { frappe: 'frappe clavier', phone: 'phonétique', ortho: 'orthographe', accent: 'accents', casse: 'casse', espace: 'espaces', extreme: 'extrême' };
  const COL = { frappe: '#8b5cf6', phone: '#ec4899', ortho: '#f59e0b', accent: '#22d3ee', casse: '#34d399', espace: '#60a5fa', extreme: '#f43f5e' };

  /* démo en direct */
  const cycle = ['bonjour', 'merci', 'orthographe', 'rendez-vous', 'beaucoup', 'maintenant'];
  let ci = 0, typed = false;
  function demo() {
    const v = $('dmo').value.trim();
    if (!v) { $('dcloud').innerHTML = ''; $('dcount').textContent = '0'; return; }
    const all = TWGen.generate(v, { max: 2000, levels: [1, 2, 3], layout: T.S.kb, seed: Date.now() % 997 });
    $('dcount').textContent = all.length.toLocaleString('fr-FR');
    const pick = all.slice().sort(() => Math.random() - .5).slice(0, 22);
    $('dcloud').innerHTML = pick.map((x, i) => `<span style="--d:${i * 28}ms;--c:${COL[x.c] || '#8b5cf6'}" title="${CATN[x.c] || ''}">${T.esc(x.t)}</span>`).join('');
    $('dcat').textContent = '50 000 max';
  }
  $('dmo').addEventListener('input', () => { typed = true; demo(); });
  $('dgo').addEventListener('click', () => { $('gin').value = $('dmo').value.trim() || 'bonjour'; T.showTab('generer'); setTimeout(() => $('gform').requestSubmit(), 250); });
  demo();
  setInterval(() => {
    if (typed || document.hidden || !$('p-accueil').classList.contains('on')) return;
    ci = (ci + 1) % cycle.length; $('dmo').value = cycle[ci]; demo();
  }, 4200);

  /* stats animées */
  const targets = { rules: TWGen.info.rules, common: TWFix.info.common, max: 50000 };
  function countUp(el, to) {
    if (reduce || document.documentElement.classList.contains('noanim')) { el.textContent = to.toLocaleString('fr-FR'); return; }
    const t0 = performance.now(), d = 1400;
    const f = t => { const p = Math.min((t - t0) / d, 1), e = 1 - Math.pow(1 - p, 4); el.textContent = Math.round(to * e).toLocaleString('fr-FR'); if (p < 1) requestAnimationFrame(f); };
    requestAnimationFrame(f);
  }
  const histN = () => { try { return T.H.load().length; } catch (e) { return 0; } };
  const statIO = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; statIO.unobserve(e.target);
    e.target.querySelectorAll('[data-stat]').forEach(b => countUp(b, b.dataset.stat === 'hist' ? histN() : targets[b.dataset.stat]));
  }), { threshold: .4 });
  document.querySelectorAll('.statrow').forEach(r => statIO.observe(r));

  /* révélation au défilement */
  const rvs = [...document.querySelectorAll('#p-accueil .rv')];
  rvs.forEach((el, i) => { if (!el.style.getPropertyValue('--rd')) el.style.setProperty('--rd', (i % 4) * 70 + 'ms'); });
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
    rvs.forEach(el => io.observe(el));
  } else rvs.forEach(el => el.classList.add('in'));

  /* tuile générateur : machine à écrire */
  const words = ['bonjour', 'bonojur', 'bnojour', 'bonjoure', 'bonjuor', 'BONjour', 'bon jour', 'bonjoir'];
  const ty = $('typer'); let wi = 0, ch = 0, del = false;
  (function step() {
    if (reduce) { ty.textContent = words[0]; return; }
    const w = words[wi];
    if (!del) { ch++; ty.textContent = w.slice(0, ch); if (ch === w.length) { del = true; return setTimeout(step, 1100); } }
    else { ch--; ty.textContent = w.slice(0, ch); if (ch === 0) { del = false; wi = (wi + 1) % words.length; } }
    setTimeout(step, del ? 45 : 95);
  })();

  /* avant / après */
  const BA = [['Bonojur', 'Bonjour'], [', je ', ', je '], ['voudrai', 'voudrais'], [' un ', ' un '], ['rensseignement', 'renseignement'], [' sur votre ', ' sur votre '], ['ofre', 'offre'], ['. Je vous ', '. Je vous '], ['remersie', 'remercie'], [' par ', ' par '], ['avence', 'avance'], [' pour votre ', ' pour votre '], ['répnse', 'réponse'], ['.', '.']];
  const fixIdx = BA.map((t, i) => t[0] !== t[1] ? i : -1).filter(i => i >= 0);
  function ba() {
    const p = +$('barange').value / 100, n = Math.round(p * fixIdx.length);
    const done = new Set(fixIdx.slice(0, n));
    $('batext').innerHTML = BA.map((t, i) => t[0] === t[1] ? T.esc(t[0]) : done.has(i) ? `<span class="ok">${T.esc(t[1])}</span>` : `<span class="bad">${T.esc(t[0])}</span>`).join('');
  }
  $('barange').addEventListener('input', ba); ba();

  /* installation */
  const inst = $('install'), hi = $('hinstall');
  const sync = () => { hi.hidden = inst.hidden; };
  new MutationObserver(sync).observe(inst, { attributes: true, attributeFilter: ['hidden'] }); sync();
  hi.addEventListener('click', () => inst.click());
  $('tilepwa').addEventListener('click', () => {
    if (!inst.hidden) inst.click();
    else T.toast(/iphone|ipad/i.test(navigator.userAgent) ? 'Partager puis « Sur l\'écran d\'accueil »' : 'Menu du navigateur → Installer l\'application');
  });
  $('tilepal').addEventListener('click', () => $('gear').click());
})();


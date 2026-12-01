
/* ===== TalcoWord — interface ===== */
(() => {
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---- stockage : tout passe par le consentement ---- */
  const raw = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} }
  };
  const consent = () => raw.get('tw.consent');
  const allowed = () => consent() === 'yes';
  const store = {
    get: k => (allowed() ? raw.get(k) : null),
    set: (k, v) => (allowed() ? raw.set(k, v) : false)
  };
  const DATA_KEYS = ['tw.hist', 'tw.histOn', 'tw.gin', 'tw.cin', 'tw.prefs'];

  /* ---- toast, copie, export ---- */
  let tt;
  function toast(msg) {
    const t = $('toast'); t.textContent = msg; t.classList.add('on');
    clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 1800);
  }
  async function copy(text, msg) {
    try { await navigator.clipboard.writeText(text); }
    catch (e) {
      const a = document.createElement('textarea'); a.value = text; a.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(a); a.select(); try { document.execCommand('copy'); } catch (_) {} a.remove();
    }
    toast(msg || 'Copié ✓');
  }
  function download(name, text, type, bom) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([(bom ? '﻿' : '') + text], { type: type + ';charset=utf-8' }));
    a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }

  /* ================= ONGLETS : barre du bas glissante (doigt, stylet, souris) ================= */
  const TABS = ['accueil', 'generer', 'corriger', 'transcrire', 'outils', 'historique'];
  const NB = 5; // onglets de la barre du bas (l'historique s'ouvre depuis l'en-tête)
  const S = { pal: 'aurore', anim: true, haptic: true, scroll: true, kb: 'azerty', live: false };
  const sysReduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let reduce = sysReduce;
  const tabsEl = $('tabs');
  let curTab = 0;
  function applyTab(i) {
    tabsEl.style.setProperty('--i', Math.min(i, NB - 1));
    tabsEl.classList.toggle('none', i >= NB);
    tabsEl.querySelectorAll('button').forEach((b, k) => b.setAttribute('aria-selected', k === i));
    TABS.forEach((n, k) => $('p-' + n).classList.toggle('on', k === i));
    if (TABS[i] === 'historique') renderHistory();
  }
  function showTab(t, push) {
    let i = typeof t === 'number' ? t : TABS.indexOf(t);
    if (i < 0) i = 0;
    const prev = curTab, changed = i !== prev;
    curTab = i;
    if (push) history.replaceState(null, '', '#' + TABS[i]);
    if (changed && S.haptic && navigator.vibrate) try { navigator.vibrate(8); } catch (_) {}
    document.documentElement.dataset.dir = i > prev ? '1' : '-1';
    applyTab(i);
    if (changed && !reduce) { const p = $('p-' + TABS[i]); p.classList.remove('slide'); void p.offsetWidth; p.classList.add('slide'); }
  }
  {
    const n = NB;
    let st = null;
    const frac = x => {
      const r = tabsEl.getBoundingClientRect(), w = (r.width - 10) / n;
      return Math.max(0, Math.min(n - 1, (x - r.left - 5) / w - 0.5));
    };
    tabsEl.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      st = { x: e.clientX, moved: false };
      try { tabsEl.setPointerCapture(e.pointerId); } catch (_) {}
      tabsEl.style.setProperty('--i', frac(e.clientX));
    });
    tabsEl.addEventListener('pointermove', e => {
      if (!st) return;
      if (!st.moved && Math.abs(e.clientX - st.x) > 4) { st.moved = true; tabsEl.classList.add('drag'); }
      if (st.moved) tabsEl.style.setProperty('--i', frac(e.clientX));
    });
    const release = (e, cancel) => {
      if (!st) return;
      const x = e.clientX; st = null;
      tabsEl.classList.remove('drag');
      showTab(cancel ? curTab : Math.round(frac(x)), true);
      if (cancel) applyTab(curTab);
    };
    tabsEl.addEventListener('pointerup', e => release(e, false));
    tabsEl.addEventListener('pointercancel', e => release(e, true));
    tabsEl.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') showTab(Math.min(n - 1, curTab + 1), true);
      else if (e.key === 'ArrowLeft') showTab(Math.max(0, curTab - 1), true);
    });
    tabsEl.addEventListener('click', e => { if (e.detail === 0) { const b = e.target.closest('button[data-t]'); if (b) showTab(b.dataset.t, true); } });

    /* balayage horizontal sur la page (tablette / mobile) */
    let sw = null;
    document.addEventListener('touchstart', e => {
      const tg = e.target && e.target.closest ? e.target : null;
      if (e.touches.length !== 1 || !tg || tg.closest('input,textarea,select,.seg,dialog,.log,.banner,[contenteditable]')) { sw = null; return; }
      sw = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now() };
    }, { passive: true });
    document.addEventListener('touchend', e => {
      if (!sw) return;
      const c = e.changedTouches[0], dx = c.clientX - sw.x, dy = c.clientY - sw.y, ok = Math.abs(dx) > 90 && Math.abs(dy) < 60 && Date.now() - sw.t < 700;
      sw = null;
      if (ok && curTab < n) showTab(Math.max(0, Math.min(n - 1, curTab + (dx < 0 ? 1 : -1))), true);
    }, { passive: true });
  }
  document.addEventListener('click', e => { const g = e.target.closest && e.target.closest('[data-go]'); if (g) { showTab(g.dataset.go, true); scrollTo({ top: 0, behavior: 'smooth' }); } });
  addEventListener('hashchange', () => { const h = location.hash.slice(1); if (TABS.includes(h)) showTab(h); });

  const hd = document.querySelector('header');
  addEventListener('scroll', () => hd.classList.toggle('scrolled', scrollY > 12), { passive: true });

  /* ---- réseau ---- */
  function net() {
    const on = navigator.onLine !== false;
    $('net').classList.toggle('off', !on);
    $('netTx').textContent = on ? 'En ligne' : 'Hors ligne';
  }
  addEventListener('online', net); addEventListener('offline', net); net();

  /* ---- curseurs : remplissage de la piste ---- */
  function paintRange(r) { r.style.setProperty('--p', ((r.value - r.min) / (r.max - r.min)) * 100 + '%'); }
  document.querySelectorAll('input[type=range]').forEach(r => { paintRange(r); r.addEventListener('input', () => paintRange(r)); });

  /* ---- réglages mémorisés (avec consentement) ---- */
  const prefs = () => { try { return JSON.parse(store.get('tw.prefs') || '{}'); } catch (e) { return {}; } };
  function savePref(k, v) { const p = prefs(); p[k] = v; store.set('tw.prefs', JSON.stringify(p)); }

  /* ================= HISTORIQUE ================= */
  const H = {
    load() { try { const a = JSON.parse(raw.get('tw.hist') || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } },
    save(a) {
      while (a.length && !raw.set('tw.hist', JSON.stringify(a))) a = a.slice(0, Math.floor(a.length / 2));
    },
    on() { return allowed() && $('oHist').checked; },
    add(e) {
      if (!H.on()) return;
      const a = H.load();
      if (a[0] && a[0].k === e.k && a[0].a === e.a && a[0].b === e.b) a.shift();
      a.unshift(Object.assign({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), ts: Date.now() }, e));
      H.save(a.slice(0, 80));
    }
  };
  let hFilter = '';
  function renderHistory() {
    const denied = !allowed();
    $('hdeny').hidden = !denied;
    $('hlist').hidden = $('hbar').hidden = $('hcats').hidden = $('hfilter').hidden = denied;
    if (denied) { $('hempty').hidden = true; return; }
    const q = $('hfilter').value.trim().toLowerCase();
    const list = H.load().filter(e => (!hFilter || e.k === hFilter) && (!q || (e.a + ' ' + (e.b || '')).toLowerCase().includes(q)));
    $('hempty').hidden = list.length > 0;
    $('hempty').textContent = H.load().length ? 'Aucun résultat.' : 'Rien pour l\'instant : vos générations et corrections apparaîtront ici.';
    $('hlist').innerHTML = list.map(e => {
      const when = new Date(e.ts).toLocaleString('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
      const body = e.k === 't'
        ? '<p>' + esc((e.b || '').slice(0, 220)) + '<small>🎙 ' + esc(e.a || 'Transcription') + '</small></p>'
        : e.k === 'g'
        ? '<p>' + esc(e.a) + '<small>' + (e.n || 0).toLocaleString('fr-FR') + ' variantes</small></p>'
        : '<p>' + esc(e.a.slice(0, 220)) + '<small>→ ' + esc((e.b || '').slice(0, 220)) + '</small></p>';
      const IC = e.k === 't'
        ? '<span class="ic t"><svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/></svg></span>'
        : e.k === 'g'
        ? '<span class="ic"><svg viewBox="0 0 24 24"><path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/></svg></span>'
        : '<span class="ic c"><svg viewBox="0 0 24 24"><path d="M5 5h10M5 9h7M5 13h5"/><path d="M13 17l2.5 2.5L21 13"/></svg></span>';
      return '<li class="hi" style="--d:' + (Math.min(list.indexOf(e), 12) * 45) + 'ms" data-id="' + e.id + '">' + IC + '<time>' + when + (e.k === 'c' ? ' · ' + (e.n || 0) + ' corr.' : '') + '</time>' + body +
        '<div class="acts"><button class="btn sm" data-a="open" type="button">Rouvrir</button><button class="btn sm" data-a="copy" type="button">Copier</button><button class="btn sm dng" data-a="del" type="button">Supprimer</button></div></li>';
    }).join('');
  }
  $('hcats').addEventListener('click', e => {
    const b = e.target.closest('.cat'); if (!b) return;
    hFilter = b.dataset.f; $('hcats').querySelectorAll('.cat').forEach(x => x.classList.toggle('on', x === b)); renderHistory();
  });
  $('hfilter').addEventListener('input', renderHistory);
  $('hlist').addEventListener('click', e => {
    const btn = e.target.closest('button[data-a]'); if (!btn) return;
    const id = btn.closest('.hi').dataset.id, all = H.load(), it = all.find(x => x.id === id); if (!it) return;
    if (btn.dataset.a === 'del') { H.save(all.filter(x => x.id !== id)); renderHistory(); toast('Supprimé'); }
    else if (btn.dataset.a === 'copy') copy(it.k === 'g' ? it.a : it.b, 'Copié ✓');
    else if (it.k === 't') { $('tout').value = it.b || ''; tr.chunks = []; $('tres').hidden = false; $('tbadge').textContent = 'Historique'; showTab('transcrire', true); }
    else if (it.k === 'g') { $('gin').value = it.a; showTab('generer', true); $('gform').requestSubmit(); }
    else { cin.value = it.a; showTab('corriger', true); showResult({ text: it.b, original: it.a, log: [], mode: 'saved', parts: TWFix.diff(it.a, it.b) }); }
  });
  $('hclear').addEventListener('click', () => { if (confirm('Effacer tout l\'historique ?')) { raw.del('tw.hist'); renderHistory(); toast('Historique effacé'); } });
  $('hexport').addEventListener('click', () => download('talcoword-historique.json', JSON.stringify(H.load(), null, 2), 'application/json'));
  $('oHist').addEventListener('change', () => { store.set('tw.histOn', $('oHist').checked ? '1' : '0'); toast($('oHist').checked ? 'Historique activé' : 'Historique en pause'); });
  $('hallow').addEventListener('click', () => setConsent('yes'));

  /* ================= GÉNÉRATEUR ================= */
  const MAXES = [500, 1000, 2000, 5000, 10000, 20000, 50000];
  const gmax = $('gmax');
  const showMax = () => { $('gmaxv').textContent = MAXES[+gmax.value].toLocaleString('fr-FR'); };
  gmax.addEventListener('input', showMax);
  gmax.addEventListener('change', () => savePref('max', +gmax.value));
  showMax();

  function countTo(el, n) {
    if (reduce) { el.textContent = n.toLocaleString('fr-FR'); return; }
    const t0 = performance.now(), dur = 1000;
    (function f(now) {
      const p = Math.min(1, (now - t0) / dur), e = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
      el.textContent = Math.round(n * e).toLocaleString('fr-FR');
      if (p < 1) requestAnimationFrame(f);
    })(t0);
  }
  const popIn = el => { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); };
  let seed = 0;
  const CATS = TWGen.CATS;
  let all = [], view = [], shown = 0, activeCat = null;
  const PAGE = 400, grid = $('ggrid');

  function buildChips() {
    const count = {}; all.forEach(x => count[x.c] = (count[x.c] || 0) + 1);
    const box = $('gcats'); box.innerHTML = '';
    const mk = (key, label, n) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'cat' + (activeCat === key ? ' on' : '');
      b.textContent = label + ' · ' + n; b.dataset.k = key || ''; box.appendChild(b);
    };
    mk(null, 'Tout', all.length);
    CATS.forEach(([k, l]) => { if (count[k]) mk(k, l, count[k]); });
  }
  $('gcats').addEventListener('click', e => { const b = e.target.closest('.cat'); if (!b) return; activeCat = b.dataset.k || null; buildChips(); applyFilter(); });
  function applyFilter() {
    const q = $('gfilter').value.trim().toLowerCase();
    view = all.filter(x => (!activeCat || x.c === activeCat) && (!q || x.t.toLowerCase().includes(q)));
    grid.innerHTML = ''; shown = 0; more(); $('gempty').hidden = view.length > 0;
  }
  function more() {
    const frag = document.createDocumentFragment(), end = Math.min(view.length, shown + PAGE);
    for (let i = shown; i < end; i++) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'it' + (i - shown < 60 ? ' a' : ''); b.style.setProperty('--d', Math.min(i - shown, 40) * 16 + 'ms'); b.dataset.c = view[i].c; b.textContent = view[i].t; b.title = view[i].t.replace(/ /g, '·');
      frag.appendChild(b);
    }
    grid.appendChild(frag); shown = end;
    $('gmore').hidden = shown >= view.length;
    $('gmore').textContent = 'Afficher plus (' + (view.length - shown).toLocaleString('fr-FR') + ')';
  }
  $('gmore').addEventListener('click', more);
  $('gfilter').addEventListener('input', applyFilter);
  grid.addEventListener('click', e => { const b = e.target.closest('.it'); if (b) copy(b.textContent, 'Copié : ' + b.textContent.slice(0, 30)); });
  $('gcopy').addEventListener('click', () => copy(view.map(x => x.t).join('\n'), view.length.toLocaleString('fr-FR') + ' variantes copiées'));
  $('gtxt').addEventListener('click', () => download('talcoword-fautes.txt', view.map(x => x.t).join('\n'), 'text/plain', true));
  $('gcsv').addEventListener('click', () => {
    const lab = Object.fromEntries(CATS);
    download('talcoword-fautes.csv', 'variante;categorie;niveau\n' + view.map(x => '"' + x.t.replace(/"/g, '""') + '";' + (lab[x.c] || x.c) + ';' + x.l).join('\n'), 'text/csv', true);
  });
  $('gform').addEventListener('submit', e => {
    e.preventDefault();
    const v = $('gin').value;
    if (!v.trim()) { toast('Entrez un mot ou une phrase'); $('gin').focus(); return; }
    const levels = [1, 2, 3].filter(n => $('l' + n).checked);
    if (!levels.length) { toast('Choisissez au moins un niveau'); return; }
    store.set('tw.gin', v);
    const t0 = performance.now();
    all = TWGen.generate(v, { max: MAXES[+gmax.value], levels, layout: S.kb, seed });
    const ms = Math.round(performance.now() - t0);
    activeCat = null; $('gfilter').value = '';
    const wasHidden = $('gres').hidden; $('gres').hidden = false; popIn($('gres'));
    countTo($('gcount'), all.length);
    $('gtime').textContent = ms + ' ms';
    buildChips(); applyFilter();
    H.add({ k: 'g', a: v.trim(), n: all.length });
    if (document.activeElement) document.activeElement.blur();
    if (S.scroll) $('gres').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  /* ================= CORRECTEUR ================= */
  const cin = $('cin');
  cin.addEventListener('input', () => store.set('tw.cin', cin.value));
  $('clang').addEventListener('change', () => { cin.lang = $('clang').value.slice(0, 2) === 'en' ? 'en' : 'fr'; });
  const cfs = $('cfs');
  function applyFs() { document.documentElement.style.setProperty('--fs', cfs.value + 'px'); $('cfsv').textContent = cfs.value + ' px'; }
  cfs.addEventListener('input', applyFs);
  cfs.addEventListener('change', () => savePref('fs', +cfs.value));
  $('cclear').addEventListener('click', () => { cin.value = ''; store.set('tw.cin', ''); $('cres').hidden = true; cin.focus(); });
  $('cpaste').addEventListener('click', async () => {
    try { const t = await navigator.clipboard.readText(); if (t) { cin.value = t; store.set('tw.cin', t); toast('Texte collé'); } }
    catch (e) { toast('Collez avec Ctrl/⌘+V dans la zone'); cin.focus(); }
  });

  let last = '';
  let lastR = null, view2 = 'fixed';
  function renderOut() {
    if (!lastR) return;
    const r = lastR;
    $('cout').innerHTML = view2 === 'diff'
      ? TWFix.diffFull(r.original, r.text).map(p => p.k === 'del' ? '<del>' + esc(p.t) + '</del>' : p.k === 'add' ? '<ins>' + esc(p.t) + '</ins>' : esc(p.t)).join('')
      : r.parts.map(p => p.c ? '<mark>' + esc(p.t) + '</mark>' : esc(p.t)).join('');
  }
  function showResult(r, o) {
    last = r.text; lastR = r;
    { const wasH = $('cres').hidden; $('cres').hidden = false; if (!(o && o.silent) || wasH) popIn($('cres')); }
    renderOut();
    { const a = TWFix.stats(r.original), c = TWFix.stats(r.text); $('cdelta').textContent = a.words + ' → ' + c.words + ' mots · ' + (c.chars - a.chars >= 0 ? '+' : '') + (c.chars - a.chars) + ' caractères · lecture ≈ ' + c.minutes + ' min'; }
    const b = $('cbadge');
    b.className = 'badge' + (r.mode === 'online' || r.mode === 'saved' ? '' : ' w');
    b.textContent = { online: 'LanguageTool', local: 'Règles locales', fallback: 'Hors ligne · règles de base', saved: 'Historique' }[r.mode];
    $('clogt').textContent = r.mode === 'saved' ? 'Version enregistrée' : r.log.length ? r.log.length + ' correction' + (r.log.length > 1 ? 's' : '') : 'Aucune correction nécessaire ✓';
    $('clog').innerHTML = r.log.slice(0, 300).map(l => '<li><s>' + esc(l.from) + '</s> → <b>' + esc(l.to) + '</b><em>' + esc(l.msg) + '</em></li>').join('');
    if (S.scroll && !(o && o.silent)) $('cres').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  $('cgo').addEventListener('click', async () => {
    const text = cin.value;
    if (!text.trim()) { toast('Écrivez ou collez un texte'); cin.focus(); return; }
    const btn = $('cgo'), label = btn.textContent;
    btn.disabled = true; btn.innerHTML = '<i class="spin"></i> Correction…';
    try {
      const r = await TWFix.correct(text, {
        lang: $('clang').value, style: $('oStyle').checked, apos: $('oApos').checked,
        nbsp: $('oNbsp').checked, caps: $('oCaps').checked, online: $('oOnline').checked
      }, s => { btn.innerHTML = '<i class="spin"></i> ' + s; });
      showResult(r);
      H.add({ k: 'c', a: text.slice(0, 20000), b: r.text.slice(0, 20000), n: r.log.length });
      if (r.mode === 'fallback') toast('Serveur injoignable : règles de base appliquées');
    } finally { btn.disabled = false; btn.textContent = label; }
  });
  $('ccopy').addEventListener('click', () => last && copy(last, 'Texte corrigé copié ✓'));
  $('creplace').addEventListener('click', () => { if (last) { cin.value = last; store.set('tw.cin', last); toast('Texte original remplacé'); } });

  /* ================= CONSENTEMENT & MENTIONS ================= */
  const banner = $('banner');
  function setConsent(v) {
    raw.set('tw.consent', v);
    banner.hidden = true;
    if (v === 'no') { DATA_KEYS.forEach(raw.del); toast('Stockage local désactivé · données supprimées'); }
    else { toast('Préférences enregistrées ✓'); persistNow(); }
    renderHistory();
  }
  function persistNow() { store.set('tw.histOn', $('oHist').checked ? '1' : '0'); if (cin.value) store.set('tw.cin', cin.value); if ($('gin').value) store.set('tw.gin', $('gin').value); }
  $('bYes').addEventListener('click', () => setConsent('yes'));
  $('bNo').addEventListener('click', () => setConsent('no'));
  $('prefs').addEventListener('click', () => { banner.hidden = false; });

  const legal = $('legal');
  function openLegal(sec) {
    if (!legal.open) { try { legal.showModal(); } catch (e) { legal.setAttribute('open', ''); } }
    const t = sec && $('sec-' + sec); if (t) setTimeout(() => t.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
    else legal.querySelector('.body').scrollTop = 0;
  }
  document.addEventListener('click', e => { const o = e.target.closest('[data-open=legal]'); if (o) openLegal(o.dataset.sec); });
  $('lclose').addEventListener('click', () => legal.close());
  legal.addEventListener('click', e => { if (e.target === legal) legal.close(); });
  if (location.hash === '#mentions') openLegal('legal');


  /* ================= FONCTIONNALITÉS AVANCÉES ================= */
  /* mini-segmentés glissants */
  function mseg(el, cb) {
    const btns = [...el.querySelectorAll('button')];
    const set = v => { btns.forEach((b, i) => { b.classList.toggle('on', b.dataset.v === v); if (b.dataset.v === v) el.style.setProperty('--i', i); }); };
    el.addEventListener('click', e => { const b = e.target.closest('button[data-v]'); if (b) { set(b.dataset.v); cb(b.dataset.v); } });
    return set;
  }
  const setKb = mseg($('gkb'), v => { S.kb = v; savePref('kb', v); if (!$('gres').hidden) $('gform').requestSubmit(); });
  const setView = mseg($('cview'), v => { view2 = v; renderOut(); });

  /* rebattre, JSON, regex */
  $('gshuf').addEventListener('click', () => { seed++; $('gform').requestSubmit(); toast('Variantes rebattues'); });
  $('gjson').addEventListener('click', () => download('talcoword-fautes.json', JSON.stringify({ source: $('gin').value, total: view.length, variantes: view.map(x => ({ texte: x.t, categorie: x.c, niveau: x.l })) }, null, 2), 'application/json'));
  $('grx').addEventListener('click', () => {
    const items = view.slice(0, 2000).map(x => x.t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    copy('^(?:' + items.join('|') + ')$', 'Regex copiée (' + items.length.toLocaleString('fr-FR') + ' variantes)');
  });

  /* statistiques en direct + correction en direct */
  const cstats = () => { const s = TWFix.stats(cin.value); $('cstats').textContent = s.words + ' mot' + (s.words > 1 ? 's' : '') + ' · ' + s.chars + ' car.'; };
  let liveT;
  const corrOpts = o => Object.assign({ lang: $('clang').value, style: $('oStyle').checked, apos: $('oApos').checked, nbsp: $('oNbsp').checked, caps: $('oCaps').checked, online: $('oOnline').checked }, o);
  cin.addEventListener('input', () => {
    cstats();
    if (!$('oLive').checked) return;
    clearTimeout(liveT);
    liveT = setTimeout(async () => { if (cin.value.trim()) showResult(await TWFix.correct(cin.value, corrOpts({ online: false })), { silent: true }); }, 700);
  });
  $('oLive').addEventListener('change', () => { S.live = $('oLive').checked; savePref('live', S.live); if (S.live) cin.dispatchEvent(new Event('input')); });

  /* import de fichier + glisser-déposer */
  function loadFile(f) {
    if (!f) return;
    if (f.size > 400000) { toast('Fichier trop volumineux (400 Ko max)'); return; }
    const rd = new FileReader();
    rd.onload = () => { cin.value = String(rd.result).slice(0, 200000); store.set('tw.cin', cin.value); cstats(); showTab('corriger', true); toast(f.name + ' importé'); };
    rd.readAsText(f);
  }
  $('cfile').addEventListener('change', e => { loadFile(e.target.files[0]); e.target.value = ''; });
  ['dragenter', 'dragover'].forEach(ev => cin.addEventListener(ev, e => { e.preventDefault(); cin.classList.add('drop'); }));
  ['dragleave', 'drop'].forEach(ev => cin.addEventListener(ev, e => { e.preventDefault(); cin.classList.remove('drop'); if (ev === 'drop') loadFile(e.dataTransfer.files[0]); }));

  /* dictée vocale */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null;
  $('cmic').addEventListener('click', () => {
    if (!SR) { toast('Dictée non prise en charge par ce navigateur'); return; }
    if (rec) { rec.stop(); return; }
    rec = new SR(); rec.lang = $('clang').value === 'en-US' ? 'en-US' : 'fr-FR'; rec.continuous = true; rec.interimResults = false;
    rec.onresult = e => { for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) cin.value += (cin.value && !/\s$/.test(cin.value) ? ' ' : '') + e.results[i][0].transcript.trim(); store.set('tw.cin', cin.value); cin.dispatchEvent(new Event('input')); };
    rec.onend = () => { rec = null; $('cmic').classList.remove('rec'); };
    rec.onerror = () => { toast('Micro indisponible ou refusé'); };
    rec.start(); $('cmic').classList.add('rec'); toast('Je vous écoute…');
  });

  /* lecture vocale, partage, export */
  $('cspeak').addEventListener('click', () => {
    if (!('speechSynthesis' in window)) { toast('Lecture vocale indisponible'); return; }
    if (speechSynthesis.speaking) { speechSynthesis.cancel(); return; }
    if (!last) return;
    const u = new SpeechSynthesisUtterance(last); u.lang = $('clang').value === 'en-US' ? 'en-US' : 'fr-FR'; speechSynthesis.speak(u);
  });
  $('cshare').addEventListener('click', async () => {
    if (!last) return;
    if (navigator.share) { try { await navigator.share({ title: 'Texte corrigé — TalcoWord', text: last }); } catch (_) {} }
    else copy(last, 'Partage indisponible : texte copié');
  });
  $('ctxt').addEventListener('click', () => last && download('texte-corrige.txt', last, 'text/plain', true));

  /* palette, réglages, raccourcis */
  function applyPal(p) { document.documentElement.dataset.pal = p; document.querySelectorAll('#pals button').forEach(b => b.classList.toggle('on', b.dataset.p === p)); }
  function applyAnim() { reduce = sysReduce || !S.anim; document.documentElement.classList.toggle('noanim', !S.anim); }
  $('pals').addEventListener('click', e => { const b = e.target.closest('button[data-p]'); if (!b) return; S.pal = b.dataset.p; applyPal(S.pal); savePref('pal', S.pal); });
  [['sAnim', 'anim', applyAnim], ['sHaptic', 'haptic'], ['sScroll', 'scroll']].forEach(([id, k, fn]) => $(id).addEventListener('change', () => { S[k] = $(id).checked; savePref(k, S[k]); if (fn) fn(); }));
  const settings = $('settings');
  const openSettings = () => { try { settings.showModal(); } catch (e) { settings.setAttribute('open', ''); } };
  $('gear').addEventListener('click', openSettings);
  $('sclose').addEventListener('click', () => settings.close());
  settings.addEventListener('click', e => { if (e.target === settings) settings.close(); });
  $('sForce').addEventListener('click', () => window.twHardRefresh && window.twHardRefresh());
  $('sReset').addEventListener('click', () => { if (confirm('Effacer historique, brouillons et réglages enregistrés ?')) { DATA_KEYS.forEach(raw.del); toast('Données locales effacées'); renderHistory(); } });
  addEventListener('keydown', e => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target.tagName || '')) ;
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); (TABS[curTab] === 'corriger' ? $('cgo') : TABS[curTab] === 'generer' ? $('gform').querySelector('[type=submit]') : TABS[curTab] === 'transcrire' ? $('tgo') : document.activeElement).click(); return; }
    if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key >= '1' && e.key <= '5') showTab(+e.key - 1, true);
    else if (e.key === 'h') showTab('historique', true);
    else if (e.key === '/') { e.preventDefault(); showTab('generer', true); $('gfilter').focus(); }
    else if (e.key === ',') openSettings();
  });

  /* ================= TRANSCRIPTION AUDIO ================= */
  const WORKER_SRC = `
import { pipeline, env } from 'https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2';
env.allowLocalModels = false;
let asr = null, cur = null;
self.onmessage = async (e) => {
  const { id, model, audio, language } = e.data;
  try {
    if (!asr || cur !== model) {
      asr = null;
      asr = await pipeline('automatic-speech-recognition', model, { progress_callback: p => self.postMessage({ id, type: 'progress', p }) });
      cur = model;
    }
    self.postMessage({ id, type: 'status' });
    const out = await asr(audio, { language: language || null, task: 'transcribe', chunk_length_s: 30, stride_length_s: 5, return_timestamps: true });
    self.postMessage({ id, type: 'done', out });
  } catch (err) { self.postMessage({ id, type: 'error', message: String((err && err.message) || err) }); }
};`;
  const tr = { src: 'mic', eng: SR ? 'instant' : 'whisper', blob: null, name: '', chunks: [], plain: '', worker: null, job: 0, busy: false, stream: null, mr: null, rec2: null, want: false, meter: 0, ac: null, t0: 0, timer: 0, reject: null, url: '' };
  const fmtT = s => { s = Math.max(0, Math.floor(s)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  const langCode = () => ({ fr: 'fr-FR', en: 'en-US' }[$('tlang').value] || navigator.language || 'fr-FR');
  const langName = () => ({ fr: 'french', en: 'english' }[$('tlang').value] || null);

  function prog(show, msg, pct, err) {
    $('tprog').hidden = !show; if (!show) return;
    const bar = $('tprog').querySelector('.bar');
    bar.classList.toggle('ind', pct == null); $('tbar').style.width = pct == null ? '' : Math.max(2, Math.min(100, pct)) + '%';
    const m = $('tmsg'); m.textContent = msg || ''; m.classList.toggle('err', !!err);
  }
  function refresh() {
    const mic = tr.src === 'mic', recording = !!(tr.mr || tr.rec2);
    $('tmicbox').hidden = !mic; $('tfilebox').hidden = mic; $('teng').hidden = !mic;
    $('tmodel').hidden = mic && tr.eng === 'instant';
    $('trec').disabled = tr.busy;
    $('tgo').hidden = !tr.blob || recording || (mic && tr.eng === 'instant'); $('tgo').disabled = tr.busy;
    $('tcancel').hidden = !tr.busy;
    $('tplayer').hidden = !tr.blob; $('tinfo').hidden = !tr.blob || mic;
  }
  const setTsrc = mseg($('tsrc'), v => { stopRec(); tr.src = v; refresh(); });
  const setTeng = mseg($('teng'), v => { stopRec(); tr.eng = v; refresh(); });

  function setBlob(blob, name) {
    tr.blob = blob; tr.name = name;
    if (tr.url) URL.revokeObjectURL(tr.url);
    tr.url = URL.createObjectURL(blob); $('tplayer').src = tr.url;
    $('tinfo').textContent = name + ' · ' + (blob.size / 1048576).toFixed(1) + ' Mo';
    $('tplayer').onloadedmetadata = () => { if (isFinite($('tplayer').duration)) $('tinfo').textContent = name + ' · ' + fmtT($('tplayer').duration) + ' · ' + (blob.size / 1048576).toFixed(1) + ' Mo'; };
    prog(false); refresh();
  }
  function loadAudio(f) {
    if (!f) return;
    if (f.size > 250 * 1048576) { toast('Fichier trop volumineux (250 Mo max)'); return; }
    setBlob(f, f.name);
    go(); // import = transcription immédiate
  }
  $('tfile').addEventListener('change', e => { loadAudio(e.target.files[0]); e.target.value = ''; });
  ['dragenter', 'dragover'].forEach(ev => $('tdrop').addEventListener(ev, e => { e.preventDefault(); $('tdrop').classList.add('over'); }));
  ['dragleave', 'drop'].forEach(ev => $('tdrop').addEventListener(ev, e => { e.preventDefault(); $('tdrop').classList.remove('over'); if (ev === 'drop') loadAudio(e.dataTransfer.files[0]); }));

  /* --- enregistrement / dictée --- */
  function setRecUi(on) {
    $('trec').classList.toggle('on', on);
    $('tstate').textContent = on ? (tr.eng === 'instant' ? 'Je vous écoute… touchez pour arrêter' : 'Enregistrement… touchez pour arrêter') : 'Appuyez pour enregistrer';
    clearInterval(tr.timer);
    if (on) { tr.t0 = Date.now(); $('ttime').textContent = '00:00'; tr.timer = setInterval(() => { $('ttime').textContent = fmtT((Date.now() - tr.t0) / 1000); }, 250); }
    refresh();
  }
  function startMeter(stream) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext; tr.ac = new AC();
      const an = tr.ac.createAnalyser(); an.fftSize = 512; tr.ac.createMediaStreamSource(stream).connect(an);
      const d = new Uint8Array(an.fftSize);
      (function loop() { an.getByteTimeDomainData(d); let s = 0; for (const v of d) { const x = (v - 128) / 128; s += x * x; } $('trec').style.setProperty('--lv', Math.min(1, Math.sqrt(s / d.length) * 5).toFixed(2)); tr.meter = requestAnimationFrame(loop); })();
    } catch (_) {}
  }
  function endMeter() { cancelAnimationFrame(tr.meter); $('trec').style.setProperty('--lv', 0); if (tr.ac) { try { tr.ac.close(); } catch (_) {} tr.ac = null; } }
  function stopRec() {
    tr.want = false;
    if (tr.mr && tr.mr.state !== 'inactive') tr.mr.stop();
    if (tr.rec2) { try { tr.rec2.stop(); } catch (_) {} }
  }
  function showResult2(badge) { $('tres').hidden = false; $('tbadge').textContent = badge || ''; }
  function startInstant() {
    if (!SR) { toast('Non pris en charge ici : choisissez « Précis »'); return; }
    const r = new SR(); r.lang = langCode(); r.continuous = true; r.interimResults = true;
    let fin = $('tout').value; tr.chunks = []; tr.want = true; showResult2('Instantané');
    r.onresult = e => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) fin += (fin && !/\s$/.test(fin) ? ' ' : '') + t.trim(); else interim += t;
      }
      $('tout').value = fin + (interim ? (fin ? ' ' : '') + interim : '');
    };
    r.onerror = e => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { tr.want = false; toast('Micro refusé ou indisponible'); } };
    r.onend = () => {
      if (tr.want) { try { r.start(); return; } catch (_) {} }
      tr.rec2 = null; $('tout').value = fin; setRecUi(false);
      if (fin.trim()) H.add({ k: 't', a: 'Dictée instantanée', b: fin.trim(), n: 0 });
    };
    tr.rec2 = r; try { r.start(); setRecUi(true); } catch (_) { tr.rec2 = null; toast('Micro indisponible'); }
  }
  async function startRec() {
    if (tr.eng === 'instant') return startInstant();
    if (!navigator.mediaDevices || !window.MediaRecorder) { toast('Enregistrement non pris en charge par ce navigateur'); return; }
    try { tr.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
    catch (e) { toast('Micro indisponible ou refusé'); return; }
    const mt = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'].find(t => MediaRecorder.isTypeSupported(t));
    const parts = [];
    const mr = new MediaRecorder(tr.stream, mt ? { mimeType: mt } : undefined); tr.mr = mr;
    mr.ondataavailable = e => { if (e.data && e.data.size) parts.push(e.data); };
    mr.onstop = () => {
      endMeter(); tr.stream.getTracks().forEach(t => t.stop()); tr.mr = null; setRecUi(false);
      if (parts.length) { setBlob(new Blob(parts, { type: mr.mimeType || mt || 'audio/webm' }), 'Enregistrement micro'); go(); }
    };
    mr.start(500); startMeter(tr.stream); setRecUi(true);
  }
  $('trec').addEventListener('click', () => { if (tr.busy) return; (tr.mr || tr.rec2) ? stopRec() : startRec(); });

  /* --- décodage audio -> mono 16 kHz --- */
  async function toMono16k(buf) {
    const AC = window.AudioContext || window.webkitAudioContext, ac = new AC();
    let dec; try { dec = await ac.decodeAudioData(buf.slice(0)); } finally { try { ac.close(); } catch (_) {} }
    const off = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, Math.max(1, Math.ceil(dec.duration * 16000)), 16000);
    const src = off.createBufferSource(); src.buffer = dec; src.connect(off.destination); src.start();
    return (await off.startRendering()).getChannelData(0).slice(); // copie : buffer transférable au worker
  }
  /* --- Whisper dans un worker --- */
  function getWorker() {
    if (tr.worker) return tr.worker;
    tr.worker = new Worker(URL.createObjectURL(new Blob([WORKER_SRC], { type: 'text/javascript' })), { type: 'module' });
    return tr.worker;
  }
  function runWhisper(model, audio, language) {
    return new Promise((res, rej) => {
      const w = getWorker(), id = ++tr.job, files = {};
      const done = () => { w.removeEventListener('message', onm); w.removeEventListener('error', one); tr.reject = null; };
      const onm = e => {
        const d = e.data; if (d.id !== id) return;
        if (d.type === 'progress') {
          const p = d.p || {};
          if (p.status === 'progress' && p.total) { files[p.file] = { l: p.loaded, t: p.total }; let l = 0, t = 0; for (const k in files) { l += files[k].l; t += files[k].t; } const pc = l / t * 100; prog(true, 'Téléchargement du modèle (une seule fois)… ' + Math.round(pc) + ' %', pc); }
          else if (p.status === 'ready') prog(true, 'Chargement du modèle…', null);
        } else if (d.type === 'status') prog(true, 'Transcription en cours… (selon la durée, cela peut prendre un moment)', null);
        else if (d.type === 'done') { done(); res(d.out); }
        else if (d.type === 'error') { done(); rej(new Error(d.message)); }
      };
      const one = e => { done(); try { w.terminate(); } catch (_) {} tr.worker = null; rej(new Error(e.message || 'Impossible de charger le moteur')); };
      tr.reject = err => { done(); try { w.terminate(); } catch (_) {} tr.worker = null; rej(err); };
      w.addEventListener('message', onm); w.addEventListener('error', one);
      prog(true, 'Préparation du moteur…', null);
      w.postMessage({ id, model, audio, language }, [audio.buffer]);
    });
  }
  const friendly = m => /annul/i.test(m) ? 'Transcription annulée.'
    : /decode|EncodingError|unable to decode/i.test(m) ? 'Format audio non reconnu par ce navigateur.'
    : /fetch|network|import|module|load|Impossible de charger|Failed/i.test(m) ? 'Moteur indisponible : une connexion est nécessaire la première fois pour le télécharger.'
    : m;
  function renderTr() {
    $('tout').value = $('tts').checked && tr.chunks.length ? tr.chunks.map(c => '[' + fmtT(c.s) + '] ' + c.t).join('\n') : tr.plain;
  }
  async function go() {
    if (tr.busy || !tr.blob) return;
    tr.busy = true; refresh(); prog(true, 'Décodage de l’audio…', null);
    try {
      const audio = await toMono16k(await tr.blob.arrayBuffer());
      if (audio.length < 3200) throw new Error('Audio trop court ou vide.');
      const model = $('tmodel').value;
      const out = await runWhisper(model, audio, langName());
      tr.chunks = (out.chunks || []).map(c => ({ s: c.timestamp[0] || 0, e: c.timestamp[1] == null ? (c.timestamp[0] || 0) + 2 : c.timestamp[1], t: String(c.text || '').trim() })).filter(c => c.t);
      tr.plain = String(out.text || '').trim();
      showResult2('Whisper · ' + model.split('/')[1].replace('whisper-', ''));
      renderTr(); prog(false);
      H.add({ k: 't', a: tr.name, b: tr.plain, n: tr.chunks.length });
      toast('Transcription terminée'); $('tres').scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (err) {
      prog(true, friendly(String(err && err.message || err)), 0, true);
    } finally { tr.busy = false; refresh(); }
  }
  $('tgo').addEventListener('click', go);
  $('tcancel').addEventListener('click', () => { if (tr.reject) tr.reject(new Error('Annulé')); });
  $('tts').addEventListener('change', renderTr);
  $('tcopy').addEventListener('click', () => copy($('tout').value, 'Transcription copiée ✓'));
  $('tcorr').addEventListener('click', () => { cin.value = $('tout').value; store.set('tw.cin', cin.value); cstats(); showTab('corriger', true); toast('Texte envoyé au correcteur'); });
  $('ttxt').addEventListener('click', () => $('tout').value && download('transcription.txt', $('tout').value, 'text/plain', true));
  $('tsrt').addEventListener('click', () => {
    if (!tr.chunks.length) { toast('Pas d’horodatage (mode Précis requis)'); return; }
    const ts = s => { const ms = Math.round(s * 1000), h = Math.floor(ms / 3600000), m = Math.floor(ms % 3600000 / 60000), x = Math.floor(ms % 60000 / 1000); return [h, m, x].map(n => String(n).padStart(2, '0')).join(':') + ',' + String(ms % 1000).padStart(3, '0'); };
    download('transcription.srt', tr.chunks.map((c, i) => (i + 1) + '\n' + ts(c.s) + ' --> ' + ts(c.e) + '\n' + c.t + '\n').join('\n'), 'application/x-subrip', true);
  });
  $('tclear').addEventListener('click', () => { $('tout').value = ''; tr.chunks = []; tr.plain = ''; $('tres').hidden = true; });
  $('tout').addEventListener('input', () => { tr.plain = $('tout').value; });

  /* ================= INITIALISATION ================= */
  if (!consent()) banner.hidden = false;
  if (allowed()) {
    const p = prefs();
    if (typeof p.max === 'number' && p.max >= 0 && p.max <= 6) { gmax.value = p.max; paintRange(gmax); showMax(); }
    if (p.fs) { cfs.value = p.fs; paintRange(cfs); }
    const g = raw.get('tw.gin'); if (g) $('gin').value = g;
    const c = raw.get('tw.cin'); if (c) cin.value = c;
    $('oHist').checked = raw.get('tw.histOn') !== '0';
  }
  if (allowed()) {
    const p = prefs();
    ['pal', 'anim', 'haptic', 'scroll', 'kb', 'live'].forEach(k => { if (p[k] !== undefined) S[k] = p[k]; });
  }
  applyPal(S.pal); applyAnim(); setKb(S.kb); setTeng(tr.eng); setTsrc('mic'); refresh();
  $('sAnim').checked = S.anim; $('sHaptic').checked = S.haptic; $('sScroll').checked = S.scroll; $('oLive').checked = S.live;
  cstats();
  applyFs();
  document.documentElement.classList.add('boot');
  setTimeout(() => { document.documentElement.classList.remove('boot'); document.body.classList.add('ready'); }, 2200);
  showTab(TABS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 0);

  /* ================= PWA ================= */
  let deferred;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; $('install').hidden = false; });
  $('install').addEventListener('click', async () => { if (!deferred) return; deferred.prompt(); await deferred.userChoice; deferred = null; $('install').hidden = true; });
  addEventListener('appinstalled', () => { $('install').hidden = true; toast('TalcoWord installé ✓'); });
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    addEventListener('load', () => navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {}));
  }
  window.TW = { $, esc, toast, copy, download, store, raw, showTab, H, cin, cstats, S, allowed, fmtT, prefs, savePref };
})();



/* ===== OUTILS : abîmer, boîte à outils, quiz ===== */
(() => {
  const T = window.TW, $ = T.$;
  const mseg = (el, cb) => {
    const btns = [...el.querySelectorAll('button')];
    const set = v => btns.forEach((b, i) => { b.classList.toggle('on', b.dataset.v === v); if (b.dataset.v === v) el.style.setProperty('--i', i); });
    el.addEventListener('click', e => { const b = e.target.closest('button[data-v]'); if (b) { set(b.dataset.v); cb && cb(b.dataset.v); } });
    return set;
  };
  mseg($('otab'), v => { ['abimer', 'boite', 'quiz'].forEach(k => $('o-' + k).hidden = k !== v); });

  /* ---- Abîmer ---- */
  const cats = TWGen.CATS.filter(c => c[0] !== 'extreme');
  $('acats').innerHTML = cats.map(c => `<label class="chk">${c[1]} <input type="checkbox" value="${c[0]}" checked></label>`).join('');
  let aseed = 1, lastA = '';
  const aRate = () => +$('arate').value / 100;
  $('arate').addEventListener('input', () => { $('aratev').textContent = $('arate').value + ' %'; });
  function abimer() {
    const on = [...$('acats').querySelectorAll('input:checked')].map(i => i.value);
    if (!$('ain').value.trim()) { T.toast('Écrivez un texte d\'abord'); return; }
    if (!on.length) { T.toast('Choisissez au moins un type de faute'); return; }
    const r = TWGen.damage($('ain').value, { rate: aRate(), cats: on, seed: aseed, layout: T.S.kb });
    lastA = r.text;
    $('aout').textContent = r.text; $('aout').hidden = false; $('abar').hidden = false; $('ahits').textContent = r.hits;
  }
  $('ago').addEventListener('click', abimer);
  $('ashuf').addEventListener('click', () => { aseed++; abimer(); });
  $('acopy').addEventListener('click', () => T.copy(lastA, 'Texte copié'));
  $('ato').addEventListener('click', () => { $('cin').value = lastA; $('cin').dispatchEvent(new Event('input')); T.showTab('corriger'); T.toast('Envoyé au correcteur'); });

  /* ---- Boîte à outils ---- */
  const MORSE = { a: '.-', b: '-...', c: '-.-.', d: '-..', e: '.', f: '..-.', g: '--.', h: '....', i: '..', j: '.---', k: '-.-', l: '.-..', m: '--', n: '-.', o: '---', p: '.--.', q: '--.-', r: '.-.', s: '...', t: '-', u: '..-', v: '...-', w: '.--', x: '-..-', y: '-.--', z: '--..', 0: '-----', 1: '.----', 2: '..---', 3: '...--', 4: '....-', 5: '.....', 6: '-....', 7: '--...', 8: '---..', 9: '----.' };
  const UNM = Object.fromEntries(Object.entries(MORSE).map(([k, v]) => [v, k]));
  const noAcc = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '');
  const words = s => noAcc(s).toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  const lines = s => s.split('\n');
  const b64e = s => { try { return btoa(String.fromCharCode(...new TextEncoder().encode(s))); } catch (e) { return 'Erreur'; } };
  const b64d = s => { try { return new TextDecoder().decode(Uint8Array.from(atob(s.trim()), c => c.charCodeAt(0))); } catch (e) { return 'Base64 invalide'; } };
  const TOOLS = [
    ['MAJUSCULES', s => s.toUpperCase()], ['minuscules', s => s.toLowerCase()],
    ['Première lettre', s => s.toLowerCase().replace(/(^|[.!?]\s+)(\p{L})/gu, (m, a, b) => a + b.toUpperCase())],
    ['Chaque Mot', s => s.toLowerCase().replace(/(^|[\s'’-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase())],
    ['iNVERSER casse', s => [...s].map(c => c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase()).join('')],
    ['Sans accents', noAcc], ['Inverser texte', s => [...s].reverse().join('')],
    ['Inverser mots', s => s.split(/\s+/).reverse().join(' ')],
    ['Espaces propres', s => s.replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').trim()],
    ['Sans sauts de ligne', s => s.replace(/\s*\n+\s*/g, ' ').trim()],
    ['Trier A→Z', s => lines(s).sort((a, b) => a.localeCompare(b, 'fr')).join('\n')],
    ['Trier Z→A', s => lines(s).sort((a, b) => b.localeCompare(a, 'fr')).join('\n')],
    ['Doublons', s => [...new Set(lines(s))].join('\n')],
    ['Mélanger lignes', s => TWGen.shuffle(lines(s), TWGen.rng(Date.now() >>> 0)).join('\n')],
    ['Numéroter', s => lines(s).map((l, i) => (i + 1) + '. ' + l).join('\n')],
    ['Sans ponctuation', s => s.replace(/[^\p{L}\p{N}\s]/gu, '')],
    ['slug', s => words(s).join('-')], ['camelCase', s => words(s).map((w, i) => i ? w[0].toUpperCase() + w.slice(1) : w).join('')],
    ['snake_case', s => words(s).join('_')], ['kebab-case', s => words(s).join('-')],
    ['ROT13', s => s.replace(/[a-z]/gi, ch => { const b = ch <= 'Z' ? 65 : 97; return String.fromCharCode((ch.charCodeAt(0) - b + 13) % 26 + b); })],
    ['→ Morse', s => noAcc(s).toLowerCase().split('').map(c => c === ' ' ? '/' : MORSE[c] || '').filter(Boolean).join(' ')],
    ['Morse →', s => s.trim().split(/\s+/).map(c => c === '/' ? ' ' : UNM[c] || '?').join('')],
    ['→ Base64', b64e], ['Base64 →', b64d],
    ['→ URL', s => encodeURIComponent(s)], ['URL →', s => { try { return decodeURIComponent(s); } catch (e) { return 'Invalide'; } }],
    ['→ Binaire', s => [...new TextEncoder().encode(s)].map(n => n.toString(2).padStart(8, '0')).join(' ')],
    ['Mots uniques', s => [...new Set(words(s))].join('\n')]
  ];
  let cur = -1;
  $('bgrid').innerHTML = TOOLS.map((t, i) => `<button type="button" data-i="${i}">${T.esc(t[0])}</button>`).join('');
  function runTool() {
    const src = $('bin').value;
    const w = (src.match(/[\p{L}\p{N}'’-]+/gu) || []).length;
    if (cur >= 0) $('bout').value = TOOLS[cur][1](src);
    $('bstat').innerHTML = `<b>${src.length.toLocaleString('fr-FR')}</b> car. · <b>${w}</b> mots · <b>${src ? lines(src).length : 0}</b> lignes`;
  }
  $('bgrid').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; cur = +b.dataset.i; [...$('bgrid').children].forEach(x => x.classList.toggle('on', x === b)); runTool(); });
  $('bin').addEventListener('input', runTool);
  $('bcopy').addEventListener('click', () => $('bout').value ? T.copy($('bout').value, 'Résultat copié') : T.toast('Rien à copier'));
  $('bswap').addEventListener('click', () => { if ($('bout').value) { $('bin').value = $('bout').value; runTool(); } });
  runTool();

  /* ---- Quiz ---- */
  const BANK = ['accueillir', 'aujourd\'hui', 'chaleureusement', 'développement', 'embarrasser', 'exagérer', 'excellent', 'hésiter', 'imbécile', 'maintenant', 'nécessaire', 'occasion', 'parallèle', 'permanent', 'rythme', 'sentiment', 'séparer', 'sincèrement', 'souvenir', 'surprise', 'tranquille', 'vraiment', 'appartement', 'apparemment', 'bureau', 'commencer', 'connaissance', 'définitivement', 'différent', 'écrivain', 'enfin', 'événement', 'évidemment', 'fatigué', 'gouvernement', 'hiver', 'indépendant', 'intelligent', 'interrompre', 'lumière', 'médecin', 'mystère', 'nombreux', 'opération', 'orthographe', 'persévérance', 'quelquefois', 'rendez-vous', 'restaurant', 's\'asseoir', 'beaucoup', 'poisson', 'agréable', 'dictionnaire', 'ordinateur', 'accompagner', 'acquérir', 'amateur', 'appartenir', 'bienveillant', 'collaboration', 'conscience', 'dilemme', 'éphémère', 'exceptionnel', 'fidèle', 'grammaire', 'hôpital', 'immédiatement', 'jalousie', 'langage', 'mélancolie', 'naïveté', 'obstacle', 'patience', 'rédaction', 'sympathique', 'téléphone', 'unanime', 'vocabulaire'];
  const RATE = { 12: 'Zen', 8: 'Normal', 5: 'Rapide' };
  let Q = { i: 0, score: 0, streak: 0, best: 0, list: [], t0: 0, raf: 0, lock: false, sec: 8 };
  const bestKey = 'tw.quizBest';
  const getBest = () => { const v = T.store.get(bestKey); return v ? +v : 0; };
  const showBest = () => { $('qbest').textContent = getBest() ? getBest() + ' pts' : '–'; };
  showBest();
  const show = id => ['qhome', 'qplay', 'qend'].forEach(k => $(k).hidden = k !== id);
  function distractors(w) {
    const set = new Set(); let guard = 0;
    while (set.size < 3 && guard++ < 60) {
      const m = TWGen.mut1(w).filter(([t]) => t !== w && !/\s/.test(t) && t.toLowerCase() !== w.toLowerCase());
      if (!m.length) break;
      const good = m.filter(([, c]) => c === 'phone' || c === 'ortho' || c === 'accent');
      const pool = good.length ? good : m;
      set.add(pool[Math.floor(Math.random() * pool.length)][0]);
    }
    return [...set];
  }
  function start() {
    Q.sec = +$('qlvl').querySelector('.on').dataset.v;
    const list = BANK.slice().sort(() => Math.random() - .5).slice(0, 10);
    Q = Object.assign(Q, { i: 0, score: 0, streak: 0, list });
    show('qplay'); ask();
  }
  function ask() {
    Q.lock = false;
    const w = Q.list[Q.i];
    const opts = [w, ...distractors(w)].sort(() => Math.random() - .5);
    $('qn').textContent = Q.i + 1; $('qs').textContent = Q.streak; $('qsc').textContent = Q.score; $('qfb').textContent = '';
    $('qopts').innerHTML = opts.map((o, k) => `<button type="button" style="animation-delay:${k * 70}ms" data-o="${T.esc(o)}">${T.esc(o)}</button>`).join('');
    Q.t0 = performance.now(); cancelAnimationFrame(Q.raf);
    const tick = () => {
      const f = 1 - (performance.now() - Q.t0) / (Q.sec * 1000);
      $('qtm').style.transform = `scaleX(${Math.max(f, 0)})`;
      if (f <= 0) answer(null); else Q.raf = requestAnimationFrame(tick);
    };
    tick();
  }
  function answer(choice) {
    if (Q.lock) return; Q.lock = true; cancelAnimationFrame(Q.raf);
    const w = Q.list[Q.i], ok = choice === w;
    const left = Math.max(0, 1 - (performance.now() - Q.t0) / (Q.sec * 1000));
    if (ok) { Q.streak++; Q.score += 100 + Math.round(left * 50) + Math.min(Q.streak - 1, 5) * 10; } else Q.streak = 0;
    [...$('qopts').children].forEach(b => { b.disabled = true; if (b.dataset.o === w) b.classList.add('good'); else if (b.dataset.o === choice) b.classList.add('bad'); });
    $('qfb').textContent = ok ? 'Bien joué !' : (choice === null ? 'Temps écoulé. ' : 'Raté. ') + 'La bonne orthographe : ' + w;
    $('qsc').textContent = Q.score; $('qs').textContent = Q.streak;
    if (navigator.vibrate && T.S.haptic) navigator.vibrate(ok ? 15 : [30, 40, 30]);
    setTimeout(() => { Q.i++; Q.i >= 10 ? end() : ask(); }, 1300);
  }
  function end() {
    show('qend');
    const rec = Q.score > getBest();
    if (rec) T.store.set(bestKey, String(Q.score));
    $('qfin').textContent = Q.score; document.querySelector('.qbig span').textContent = 'points';
    $('qmsg').textContent = rec ? 'Nouveau record !' : 'Record : ' + getBest() + ' pts';
    showBest(); if (Q.score >= 700 || rec) confetti();
  }
  function confetti() {
    if (document.documentElement.classList.contains('noanim')) return;
    const cols = ['#a78bfa', '#f0abfc', '#818cf8', '#34d399', '#fbbf24', '#f472b6'];
    for (let k = 0; k < 70; k++) {
      const c = document.createElement('i'); c.className = 'conf';
      c.style.cssText = `left:${Math.random() * 100}vw;background:${cols[k % 6]};--dx:${(Math.random() - .5) * 240}px;--r:${Math.random() * 900}deg;animation-delay:${Math.random() * .5}s;animation-duration:${1.4 + Math.random()}s`;
      document.body.appendChild(c); setTimeout(() => c.remove(), 3200);
    }
  }
  $('qopts').addEventListener('click', e => { const b = e.target.closest('button[data-o]'); if (b) answer(b.dataset.o); });
  $('qstart').addEventListener('click', start);
  $('qagain').addEventListener('click', () => { show('qhome'); showBest(); });
})();


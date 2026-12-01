/* ===== TalcoWord — moteur de génération de fautes ===== */
const TWGen = (() => {
  const CATS = [
    ['frappe', 'Frappe clavier'],
    ['phone', 'Phonétique'],
    ['ortho', 'Orthographe'],
    ['accent', 'Accents'],
    ['casse', 'Casse'],
    ['espace', 'Espaces & ponctuation'],
    ['extreme', 'Extrême']
  ];
  const CAT_ORDER = Object.fromEntries(CATS.map((c, i) => [c[0], i]));

  /* --- voisinage des touches (AZERTY / QWERTY) --- */
  const OFF = [0, 0.3, 0.8];
  function buildNei(rows) {
    const nei = {};
    rows.forEach((r, y) => [...r].forEach((ch, x) => {
      nei[ch] = [];
      rows.forEach((r2, y2) => [...r2].forEach((c2, x2) => {
        if (c2 === ch) return;
        const dx = Math.abs((x + OFF[y]) - (x2 + OFF[y2])), dy = Math.abs(y - y2);
        if (dy <= 1 && dx <= 1.01) nei[ch].push(c2);
      }));
    }));
    return nei;
  }
  const LAYOUTS = { azerty: buildNei(['azertyuiop', 'qsdfghjklm', 'wxcvbn']), qwerty: buildNei(['qwertyuiop', 'asdfghjkl', 'zxcvbnm']) };
  let NEI = LAYOUTS.azerty, CURL = 'azerty';
  const MASH_BY = { azerty: ['qsdf', 'azer', 'jklm', 'poiu', 'wxcv', 'uiop'], qwerty: ['asdf', 'qwer', 'jkl;', 'poiu', 'zxcv', 'uiop'] };

  const strip = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '');
  const isUpper = c => c !== c.toLowerCase();

  /* --- aléatoire reproductible --- */
  function hash(s) {
    let h = 2166136261;
    for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const pick = (arr, r) => arr[Math.floor(r() * arr.length)];
  function shuffle(arr, r) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  /* --- tables phonétiques françaises (bidirectionnelles par construction) --- */
  const PH = [
    ['ph', 'f'], ['f', 'ph'], ['ss', 's'], ['s', 'ss'], ['s', 'c'], ['c', 's'], ['c', 'ç'], ['ç', 'c'], ['ç', 's'], ['ç', 'ss'],
    ['k', 'qu'], ['qu', 'k'], ['qu', 'q'], ['c', 'k'], ['k', 'c'], ['ck', 'k'], ['c', 'qu'], ['ch', 'k'], ['cc', 'c'],
    ['an', 'en'], ['en', 'an'], ['am', 'em'], ['em', 'am'], ['an', 'ant'], ['an', 'ans'], ['in', 'ain'], ['ain', 'in'],
    ['ein', 'in'], ['in', 'ein'], ['in', 'un'], ['un', 'in'], ['in', 'yn'], ['im', 'aim'], ['on', 'om'], ['om', 'on'],
    ['o', 'au'], ['au', 'o'], ['o', 'eau'], ['eau', 'o'], ['au', 'eau'], ['eau', 'au'], ['o', 'ô'], ['o', 'ot'], ['o', 'ault'],
    ['é', 'er'], ['er', 'é'], ['é', 'ez'], ['ez', 'é'], ['é', 'ai'], ['ai', 'é'], ['ai', 'è'], ['è', 'ai'], ['è', 'ê'], ['ê', 'è'],
    ['ei', 'ai'], ['ai', 'ei'], ['et', 'é'], ['é', 'et'], ['ée', 'é'], ['é', 'ée'], ['é', 'ed'], ['é', 'es'], ['é', 'ez'], ['ais', 'é'],
    ['g', 'j'], ['j', 'g'], ['ge', 'j'], ['ge', 'je'], ['ge', 'gge'], ['gu', 'g'], ['g', 'gu'], ['gn', 'ni'], ['gn', 'n'], ['gn', 'ny'], ['ign', 'in'],
    ['oi', 'oa'], ['oi', 'wa'], ['oi', 'oua'], ['oi', 'oie'], ['ou', 'u'], ['u', 'ou'], ['ou', 'w'], ['ou', 'oux'],
    ['eu', 'e'], ['eu', 'oe'], ['eu', 'œu'], ['oeu', 'eu'], ['œ', 'oe'], ['œu', 'eu'], ['eu', 'eux'],
    ['x', 'ks'], ['x', 'cs'], ['x', 's'], ['x', 'z'], ['x', 'cc'], ['z', 's'], ['s', 'z'], ['z', 'zz'],
    ['ti', 'si'], ['ti', 'ci'], ['tion', 'sion'], ['sion', 'tion'], ['tion', 'cion'], ['tion', 'ssion'], ['ssion', 'tion'],
    ['ail', 'aille'], ['eil', 'eille'], ['euil', 'euille'], ['ill', 'y'], ['ill', 'ille'], ['ille', 'il'], ['y', 'i'], ['i', 'y'], ['i', 'ie'], ['i', 'ii'],
    ['w', 'v'], ['v', 'w'], ['w', 'ou'], ['ch', 'sh'], ['sh', 'ch'], ['ch', 'ck'], ['th', 't'], ['t', 'th'], ['rh', 'r'], ['r', 'rh'],
    ['eur', 'eure'], ['eur', 'œur'], ['eur', 'er'], ['er', 'ère'], ['er', 'ert'], ['er', 'ers'], ['ent', 'ant'], ['ant', 'ent'], ['ment', 'man'], ['ment', 'mant'], ['ement', 'amant'],
    ['e', 'é'], ['e', 'è'], ['e', 'ai'], ['e', 'eu'], ['a', 'â'], ['a', 'à'], ['a', 'as'], ['a', 'ah'], ['i', 'î'], ['u', 'û'], ['u', 'eu'], ['o', 'ô'], ['e', 'ê'],
    ['m', 'mm'], ['n', 'nn'], ['l', 'll'], ['t', 'tt'], ['r', 'rr'], ['p', 'pp'], ['f', 'ff'], ['c', 'cc'], ['d', 'dd'], ['b', 'bb'], ['g', 'gg'],
    ['mm', 'm'], ['nn', 'n'], ['ll', 'l'], ['tt', 't'], ['rr', 'r'], ['pp', 'p'], ['ff', 'f'], ['dd', 'd'], ['bb', 'b'],
    ['mb', 'nb'], ['mp', 'np'], ['nb', 'mb'], ['np', 'mp'], ['bt', 'pt'], ['pt', 'bt'], ['d', 't'], ['t', 'd'], ['b', 'p'], ['p', 'b'],
    ['ye', 'ie'], ['ay', 'ai'], ['ai', 'ay'], ['uy', 'ui'], ['ui', 'uy'], ['qu', 'cu'], ['cu', 'qu'], ['gu', 'gh'], ['oin', 'oen'], ['oin', 'ouin'],
    ['ien', 'iin'], ['ien', 'ian'], ['ian', 'ien'], ['ier', 'ié'], ['ière', 'ier'], ['ière', 'iaire'], ['aine', 'ène'], ['ène', 'aine'], ['aire', 'ère'], ['ère', 'aire'],
    ['ez', 'er'], ['ez', 'ès'], ['oue', 'ou'], ['ue', 'u'], ['ie', 'i'], ['oir', 'oire'], ['oire', 'oir'], ['oir', 'oar'], ['age', 'aje'], ['age', 'ache'],
    ['sc', 's'], ['sc', 'c'], ['s', 'sc'], ['c', 'sc'], ['xc', 'x'], ['x', 'xc'], ['cc', 'x'], ['ct', 't'], ['t', 'ct']
  ];

  const SILENT_END = ['s', 't', 'x', 'e', 'd', 'p', 'h', 'z', 'c', 'es', 'ent', 'ds', 'ts', 'ps', 'cs', 'ez', 'er', 'l', 'n'];
  const ACC = { a: 'àâäá', e: 'éèêë', i: 'îïí', o: 'ôöó', u: 'ùûüú', c: 'ç', y: 'ÿ', n: 'ñ' };
  const LEET = { a: '4', e: '3', i: '1', o: '0', s: '5', t: '7', b: '8', g: '9', l: '1', z: '2' };
  const SMS = [['bonjour', 'bjr'], ['bonsoir', 'bsr'], ['merci', 'mrc'], ['pourquoi', 'pq'], ['parce que', 'pcq'], ['quand', 'kan'], ['quel', 'kel'],
    ['avec', 'avc'], ['tout', 'tt'], ['beaucoup', 'bcp'], ['demain', 'dem1'], ['aujourd', 'ajd'], ['comment', 'cmt'], ['salut', 'slt'], ['personne', 'pers1'],
    ['message', 'msg'], ['rendez', 'rdv'], ['toujours', 'tjrs'], ['maintenant', 'mnt'], ['peut-être', 'ptet'], ['vraiment', 'vrmt'], ['quelqu', 'kelk']];
  const PUNCT = /[?!:;,.]/;

  /* --- remet la casse de l'original sur un résultat en minuscules --- */
  function fitCase(orig, s) {
    if (!s) return s;
    if (orig.length > 1 && orig === orig.toUpperCase() && orig !== orig.toLowerCase()) return s.toUpperCase();
    if (isUpper(orig[0])) return s[0].toUpperCase() + s.slice(1);
    return s;
  }

  function occurrences(str, sub) {
    const idx = [];
    if (!sub) return idx;
    let i = str.indexOf(sub);
    while (i !== -1) { idx.push(i); i = str.indexOf(sub, i + 1); }
    return idx;
  }

  /* ===== toutes les fautes à UNE erreur d'un seul mot ===== */
  function mut1(w) {
    const out = [];
    const add = (t, c) => { if (t && t !== w) out.push([t, c]); };
    const n = w.length;
    if (!n) return out;
    const lo = w.toLowerCase();

    // frappe : omission, doublon, transposition, touche voisine, touche en trop
    for (let i = 0; i < n; i++) {
      add(w.slice(0, i) + w.slice(i + 1), 'frappe');
      add(w.slice(0, i + 1) + w[i] + w.slice(i + 1), 'frappe');
      if (i < n - 1) add(w.slice(0, i) + w[i + 1] + w[i] + w.slice(i + 2), 'frappe');
      const base = strip(lo[i]);
      const nb = NEI[base] || [];
      for (const k of nb) {
        const kk = isUpper(w[i]) ? k.toUpperCase() : k;
        add(w.slice(0, i) + kk + w.slice(i + 1), 'frappe');
        add(w.slice(0, i) + kk + w.slice(i), 'frappe');
        add(w.slice(0, i + 1) + kk + w.slice(i + 1), 'frappe');
      }
      // lettre manquante due à une touche non enfoncée entre deux lettres (espace parasite)
      if (i > 0) add(w.slice(0, i) + ' ' + w.slice(i), 'espace');
    }

    // phonétique / orthographe
    for (const [a, b] of PH) {
      for (const i of occurrences(lo, a)) {
        add(fitCase(w, lo.slice(0, i) + b + lo.slice(i + a.length)), (a.length > 1 || b.length > 1) && !/^[a-zàâéèêîôû]$/.test(a + b) ? 'phone' : 'ortho');
      }
    }
    for (let i = 0; i <= n; i++) add(fitCase(w, lo.slice(0, i) + 'h' + lo.slice(i)), 'ortho');
    for (const s of SILENT_END) add(w + (isUpper(w[n - 1]) && n > 1 ? s.toUpperCase() : s), 'ortho');
    for (let i = 0; i < n; i++) if (/[bcdfgklmnprstvz]/.test(lo[i]) && lo[i] !== lo[i + 1]) add(w.slice(0, i + 1) + w[i] + w.slice(i + 1), 'ortho');
    if (n > 3 && /[eé]$/.test(lo)) { add(w.slice(0, -1), 'ortho'); add(w + 'e', 'ortho'); }
    if (/s$/.test(lo)) add(w.slice(0, -1), 'ortho'); else add(w + 's', 'ortho');
    add(w + 'x', 'ortho');

    // accents
    add(strip(w), 'accent');
    for (let i = 0; i < n; i++) {
      const ch = w[i], plain = strip(ch), pl = plain.toLowerCase();
      if (ch !== plain) {
        add(w.slice(0, i) + plain + w.slice(i + 1), 'accent');
        for (const a of (ACC[pl] || '')) add(w.slice(0, i) + (isUpper(ch) ? a.toUpperCase() : a) + w.slice(i + 1), 'accent');
      } else if (ACC[pl]) {
        for (const a of ACC[pl]) add(w.slice(0, i) + (isUpper(ch) ? a.toUpperCase() : a) + w.slice(i + 1), 'accent');
      }
    }

    // casse
    add(w.toUpperCase(), 'casse');
    add(w.toLowerCase(), 'casse');
    add(w[0].toUpperCase() + w.slice(1).toLowerCase(), 'casse');
    add(w[0].toLowerCase() + w.slice(1), 'casse');
    add(w[0].toLowerCase() + w.slice(1).toUpperCase(), 'casse');
    add([...w].map(c => (isUpper(c) ? c.toLowerCase() : c.toUpperCase())).join(''), 'casse');
    add([...w].map((c, i) => (i % 2 ? c.toLowerCase() : c.toUpperCase())).join(''), 'casse');
    add([...w].map((c, i) => (i % 2 ? c.toUpperCase() : c.toLowerCase())).join(''), 'casse');
    if (n <= 24) for (let i = 0; i < n; i++) add(w.slice(0, i) + (isUpper(w[i]) ? w[i].toLowerCase() : w[i].toUpperCase()) + w.slice(i + 1), 'casse');

    // extrême
    add([...w].reverse().join(''), 'extreme');
    add([...w].join(' '), 'extreme');
    add([...w].join('-'), 'extreme');
    add([...w].join('.'), 'extreme');
    add([...w].join('_'), 'extreme');
    const leetAll = [...lo].map(c => LEET[c] || c).join('');
    add(leetAll, 'extreme');
    for (let i = 0; i < n; i++) if (LEET[lo[i]]) add(w.slice(0, i) + LEET[lo[i]] + w.slice(i + 1), 'extreme');
    for (let i = 0; i < n; i++) {
      add(w.slice(0, i) + w[i].repeat(3) + w.slice(i + 1), 'extreme');
      add(w.slice(0, i) + w[i].repeat(6) + w.slice(i + 1), 'extreme');
    }
    for (const m of MASH_BY[CURL]) { add(w + m, 'extreme'); add(m + w, 'extreme'); }
    for (let k = 1; k < n; k++) { add(w.slice(0, k), 'extreme'); if (k > 1) add(w.slice(k), 'extreme'); }
    add(w.replace(/[aeiouyàâéèêëîïôöùûü]/gi, ''), 'extreme');
    add(w.replace(/[^aeiouyàâéèêëîïôöùûü]/gi, ''), 'extreme');
    for (let k = 1; k <= Math.min(3, n - 1); k++) add(w.slice(0, k) + '-' + w, 'extreme');
    for (const [a, b] of SMS) if (lo.includes(a)) add(fitCase(w, lo.replace(a, b)), 'extreme');
    add(w + w, 'extreme');
    add(w + ' ' + w, 'extreme');
    // mélanges de lettres reproductibles
    if (n > 3 && n <= 24) {
      const r = rng(hash(w) ^ 0x9e3779b9);
      for (let s = 0; s < 8; s++) add(shuffle([...w], r).join(''), 'extreme');
      for (let s = 0; s < 6; s++) { const m = [...w]; const i = 1 + Math.floor(r() * Math.max(1, n - 2)); const j = 1 + Math.floor(r() * Math.max(1, n - 2)); [m[i], m[j]] = [m[j], m[i]]; add(m.join(''), 'frappe'); }
    }
    return out;
  }

  /* ===== fautes de niveau phrase (espaces, ponctuation, mots) ===== */
  function phraseMut(text) {
    const out = [];
    const add = (t, c) => { if (t && t !== text) out.push([t, c]); };
    const words = text.trim().split(/\s+/);
    const n = words.length;
    for (let i = 0; i < n - 1; i++) {
      const j = (a, sep) => words.slice(0, i + 1).join(' ') + sep + words.slice(i + 1).join(' ');
      add(j(0, ''), 'espace');
      add(j(0, '  '), 'espace');
      add(j(0, '   '), 'espace');
      add(j(0, '\t'), 'espace');
      add(j(0, '-'), 'espace');
      add(j(0, '_'), 'espace');
      const sw = words.slice(); [sw[i], sw[i + 1]] = [sw[i + 1], sw[i]];
      add(sw.join(' '), 'ortho');
    }
    for (let i = 0; i < n; i++) {
      const rep = words.slice(); rep.splice(i, 0, words[i]); add(rep.join(' '), 'ortho');
      if (n > 1) { const del = words.slice(); del.splice(i, 1); add(del.join(' '), 'ortho'); }
      const cap = words.map((w, k) => (k === i ? w[0].toUpperCase() + w.slice(1) : w)); add(cap.join(' '), 'casse');
      const low = words.map((w, k) => (k === i ? w.toLowerCase() : w)); add(low.join(' '), 'casse');
      const upp = words.map((w, k) => (k === i ? w.toUpperCase() : w)); add(upp.join(' '), 'casse');
    }
    add(words.join(''), 'espace');
    add(words.join('-'), 'espace');
    add(words.join('_'), 'espace');
    add(words.join('  '), 'espace');
    add(words.join(' '), 'espace');
    add(' ' + text.trim(), 'espace');
    add(text.trim() + ' ', 'espace');
    add(words.join(' ').toUpperCase(), 'casse');
    add(words.join(' ').toLowerCase(), 'casse');
    add(words.map(w => w[0].toUpperCase() + w.slice(1)).join(' '), 'casse');
    add(words.map((w, k) => (k % 2 ? w.toLowerCase() : w.toUpperCase())).join(' '), 'casse');
    add(words.join(' ').replace(/^./, c => c.toLowerCase()), 'casse');
    add([...words.join(' ')].map((c, i) => (i % 2 ? c.toLowerCase() : c.toUpperCase())).join(''), 'casse');
    add(words.join(' ').split('').reverse().join(''), 'extreme');
    add(words.slice().reverse().join(' '), 'extreme');
    add(words.map(w => [...w].reverse().join('')).join(' '), 'extreme');
    add(words.map(w => w.slice(0, 1)).join(''), 'extreme');
    // ponctuation
    const t = words.join(' ');
    if (PUNCT.test(t)) {
      add(t.replace(/\s*([?!:;,.])/g, ' $1'), 'espace');
      add(t.replace(/\s*([?!:;,.])/g, '$1'), 'espace');
      add(t.replace(/([?!:;,.])\s*/g, '$1'), 'espace');
      add(t.replace(/([?!:;,.])/g, '$1$1'), 'espace');
      add(t.replace(/[?!:;,.]/g, ''), 'espace');
    } else {
      add(t + '.', 'espace'); add(t + ' .', 'espace'); add(t + '..', 'espace'); add(t + '...', 'espace'); add(t + ' !', 'espace'); add(t + '!!!', 'espace'); add(t + '??', 'espace');
    }
    // apostrophes
    if (/['’]/.test(t)) {
      add(t.replace(/['’]/g, ''), 'espace');
      add(t.replace(/['’]/g, ' '), 'espace');
      add(t.replace(/['’]/g, '’'), 'espace');
      add(t.replace(/['’]/g, '`'), 'espace');
      add(t.replace(/['’]/g, '´'), 'espace');
      add(t.replace(/['’]/g, "' "), 'espace');
      add(t.replace(/['’]/g, " '"), 'espace');
    }
    return out;
  }

  /* ===== niveau 1 pour un texte (mot isolé ou phrase) ===== */
  function level1(input, r) {
    const trimmed = input.trim();
    if (!/\s/.test(trimmed)) return mut1(trimmed);
    const toks = trimmed.split(/(\s+)/);
    const res = [];
    toks.forEach((tok, idx) => {
      if (!tok || /^\s+$/.test(tok)) return;
      let list = mut1(tok);
      const cap = 140;
      if (list.length > cap) list = shuffle(list.slice(), r).slice(0, cap);
      for (const [v, c] of list) {
        const copy = toks.slice(); copy[idx] = v;
        res.push([copy.join(''), c]);
      }
    });
    return res.concat(phraseMut(trimmed));
  }

  /* une mutation aléatoire sur un texte quelconque (pour les niveaux 2 et 3) */
  function randomMut(text, r) {
    const toks = text.split(/(\s+)/);
    const wordIdx = toks.map((t, i) => (t && !/^\s+$/.test(t) ? i : -1)).filter(i => i >= 0);
    if (!wordIdx.length) return null;
    if (wordIdx.length > 1 && r() < 0.18) {
      const pm = phraseMut(text);
      if (pm.length) return pick(pm, r);
    }
    const i = pick(wordIdx, r);
    const list = mut1(toks[i]);
    if (!list.length) return null;
    const [v, c] = pick(list, r);
    const copy = toks.slice(); copy[i] = v;
    return [copy.join(''), c];
  }

  /* ===== API ===== */
  function generate(input, opts = {}) {
    const o = Object.assign({ max: 5000, levels: [1, 2, 3], layout: 'azerty', seed: 0 }, opts);
    CURL = LAYOUTS[o.layout] ? o.layout : 'azerty'; NEI = LAYOUTS[CURL];
    const src = input.replace(/\s+$/g, '').replace(/^\s+/g, '');
    if (!src) return [];
    const r = rng((hash(src) ^ Math.imul(o.seed | 0, 2654435761)) >>> 0);
    const seen = new Set([src, input]);
    const res = [];
    const push = (t, c, l) => {
      if (res.length >= o.max || !t || seen.has(t)) return false;
      seen.add(t); res.push({ t, c, l }); return true;
    };
    const higher = o.levels.includes(2) || o.levels.includes(3);
    const cap1 = higher ? Math.floor(o.max * 0.6) : o.max;
    let l1 = level1(src, r);
    if (l1.length > cap1) l1 = shuffle(l1.slice(), r).slice(0, cap1);
    if (o.levels.includes(1)) for (const [t, c] of l1) push(t, c, 1);
    const pool1 = l1.map(([t, c]) => ({ t, c }));

    const fill = (fromPool, level, target) => {
      let attempts = 0;
      const limit = target * 6 + 200;
      let added = 0;
      while (added < target && attempts < limit && fromPool.length) {
        attempts++;
        const base = pick(fromPool, r);
        const m = randomMut(base.t, r);
        if (m && push(m[0], m[1], level)) added++;
      }
    };
    const room = () => o.max - res.length;
    let pool2 = pool1;
    if (o.levels.includes(2)) {
      const target = o.levels.includes(3) ? Math.ceil(room() * 0.55) : room();
      const before = res.length;
      fill(pool1, 2, target);
      pool2 = res.slice(before).map(x => ({ t: x.t, c: x.c }));
      if (!pool2.length) pool2 = pool1;
    }
    if (o.levels.includes(3)) fill(pool2, 3, room());
    // tri : niveau puis catégorie (stable)
    return res
      .map((x, i) => [x, i])
      .sort((a, b) => a[0].l - b[0].l || CAT_ORDER[a[0].c] - CAT_ORDER[b[0].c] || a[1] - b[1])
      .map(x => x[0]);
  }

  /* abîme un texte entier : `rate` = part des mots touchés (0-1), `cats` = types de fautes autorisés */
  function damage(text, o = {}) {
    const cfg = Object.assign({ rate: .3, cats: ['frappe', 'phone', 'ortho', 'accent', 'casse', 'espace'], seed: 0, layout: 'azerty' }, o);
    CURL = LAYOUTS[cfg.layout] ? cfg.layout : 'azerty'; NEI = LAYOUTS[CURL];
    const r = rng((hash(text) ^ Math.imul(cfg.seed | 0, 2654435761)) >>> 0);
    let hits = 0;
    const out = text.split(/(\s+)/).map(tok => {
      if (!/[\p{L}]/u.test(tok) || r() > cfg.rate) return tok;
      const list = mut1(tok).filter(([t, c]) => cfg.cats.includes(c) && !/\s/.test(t));
      if (!list.length) return tok;
      hits++; return pick(list, r)[0];
    }).join('');
    return { text: out, hits };
  }
  const info = { rules: PH.length, keys: Object.keys(LAYOUTS.azerty).length };

  return { generate, CATS, mut1, damage, info, rng, hash, shuffle };
})();

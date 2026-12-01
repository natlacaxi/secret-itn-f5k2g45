/* ===== TalcoWord — correcteur de texte ===== */
const TWFix = (() => {
  const LT_URL = 'https://api.languagetool.org/v2/check';
  const LT_MAX = 18000;

  /* Fautes courantes (hors ligne) : clé en minuscules → correction */
  const COMMON = {
    // inversions / frappes fréquentes
    'dnas': 'dans', 'sdans': 'dans', 'adns': 'dans', 'ans': 'ans', 'avce': 'avec', 'acev': 'avec', 'aevc': 'avec', 'avc': 'avec',
    'pour qoi': 'pourquoi', 'pourqoui': 'pourquoi', 'pouquoi': 'pourquoi', 'pourquio': 'pourquoi', 'pourqou': 'pourquoi', 'purquoi': 'pourquoi',
    'bonojur': 'bonjour', 'bonjuor': 'bonjour', 'bojnour': 'bonjour', 'bonjoru': 'bonjour', 'bnjour': 'bonjour', 'bonjou': 'bonjour', 'bonjoure': 'bonjour',
    'bonsoir': 'bonsoir', 'bonosir': 'bonsoir', 'bonsior': 'bonsoir', 'meric': 'merci', 'mreci': 'merci', 'merci!': 'merci !',
    'jamias': 'jamais', 'jmais': 'jamais', 'jaamis': 'jamais', 'toujous': 'toujours', 'toujorus': 'toujours', 'toujour': 'toujours', 'toujours': 'toujours',
    'tres': 'très', 'tré': 'très', 'trè': 'très', 'trés': 'très', 'aprés': 'après', 'apres': 'après', 'aprè': 'après', 'deja': 'déjà', 'dejà': 'déjà', 'déja': 'déjà',
    'voila': 'voilà', 'voilas': 'voilà', 'ca': 'ça', 'cà': 'ça', 'cela': 'cela', 'meme': 'même', 'mème': 'même', 'méme': 'même',
    'etre': 'être', 'être': 'être', 'étre': 'être', 'ètre': 'être', 'etais': 'étais', 'etait': 'était', 'etaient': 'étaient', 'ete': 'été',
    'apelle': 'appelle', 'apeller': 'appeler', 'aparait': 'apparaît', 'apparait': 'apparaît', 'aprendre': 'apprendre', 'apprandre': 'apprendre',
    'beaucop': 'beaucoup', 'beacoup': 'beaucoup', 'beaucuop': 'beaucoup', 'boucoup': 'beaucoup', 'beuacoup': 'beaucoup', 'bcp': 'beaucoup',
    'quand même': 'quand même', 'quand meme': 'quand même',
    'malgres': 'malgré', 'malgrès': 'malgré', 'malgrés': 'malgré', 'parceque': 'parce que', 'parcque': 'parce que', 'pace que': 'parce que', 'pcq': 'parce que',
    'puisque': 'puisque', 'puisqeu': 'puisque', 'puiqsue': 'puisque', 'lorsqeu': 'lorsque', 'lorsque': 'lorsque', 'jusqua': 'jusqu\'à', 'jusqu\'a': 'jusqu\'à', 'jusqu a': 'jusqu\'à',
    'aujourdhui': 'aujourd\'hui', 'aujourd\'huit': 'aujourd\'hui', 'aujord\'hui': 'aujourd\'hui', 'ajourd\'hui': 'aujourd\'hui', 'aujourd hui': 'aujourd\'hui', 'ajd': 'aujourd\'hui',
    'demian': 'demain', 'demaint': 'demain', 'maintenat': 'maintenant', 'maintenent': 'maintenant', 'maintnant': 'maintenant', 'maitenant': 'maintenant', 'mnt': 'maintenant',
    'enfain': 'enfin', 'enfinn': 'enfin', 'ensmble': 'ensemble', 'ensamble': 'ensemble', 'ensembe': 'ensemble',
    'exemple': 'exemple', 'exmple': 'exemple', 'exemlpe': 'exemple', 'exemples': 'exemples', 'egzemple': 'exemple', 'exampel': 'exemple', 'exmeple': 'exemple',
    'important': 'important', 'imprtant': 'important', 'importnat': 'important', 'impotant': 'important', 'emportant': 'important',
    'personne': 'personne', 'persone': 'personne', 'presonne': 'personne', 'perosnne': 'personne', 'pesonne': 'personne',
    'probleme': 'problème', 'porblème': 'problème', 'porbleme': 'problème', 'probléme': 'problème', 'problèm': 'problème',
    'systeme': 'système', 'systéme': 'système', 'sytème': 'système', 'sysème': 'système', 'sytsème': 'système',
    'question': 'question', 'qestion': 'question', 'quesiton': 'question', 'questoin': 'question', 'qusetion': 'question',
    'reponse': 'réponse', 'répnse': 'réponse', 'repons': 'réponse', 'réponce': 'réponse', 'reponce': 'réponse',
    'comencer': 'commencer', 'comnencer': 'commencer', 'commencé': 'commencé', 'comencé': 'commencé', 'comme ca': 'comme ça', 'comme çà': 'comme ça',
    'developpeur': 'développeur', 'dévelopeur': 'développeur', 'dévellopeur': 'développeur', 'develloper': 'développer', 'dévelloper': 'développer', 'développé': 'développé',
    'ordinateru': 'ordinateur', 'ordianteur': 'ordinateur', 'orindateur': 'ordinateur', 'ordinatuer': 'ordinateur', 'ordinateure': 'ordinateur',
    'telephone': 'téléphone', 'telefone': 'téléphone', 'téléfone': 'téléphone', 'telphone': 'téléphone', 'téléphon': 'téléphone', 'télphone': 'téléphone',
    'mesage': 'message', 'messge': 'message', 'mesasge': 'message', 'messgae': 'message', 'mssage': 'message',
    'bientot': 'bientôt', 'bientôt': 'bientôt', 'bientot!': 'bientôt !', 'plutot': 'plutôt', 'plutôt': 'plutôt', 'tot': 'tôt', 'aussitot': 'aussitôt',
    'surtou': 'surtout', 'surotut': 'surtout', 'a cause': 'à cause', 'a peu pres': 'à peu près', 'a peine': 'à peine', 'a bientot': 'à bientôt',
    'quil': 'qu\'il', 'quils': 'qu\'ils', 'quelle': 'quelle', 'quon': 'qu\'on', 'qu on': 'qu\'on', 'jai': 'j\'ai', 'j ai': 'j\'ai', 'cest': 'c\'est', 'c est': 'c\'est', 'sest': 's\'est', 'n est': 'n\'est',
    'lhomme': 'l\'homme', 'ladresse': 'l\'adresse', 'lheure': 'l\'heure', 'linfo': 'l\'info', 'dun': 'd\'un', 'd un': 'd\'un', 'd une': 'd\'une',
    'jusque la': 'jusque-là', 'peut etre': 'peut-être', 'peutetre': 'peut-être', 'ptet': 'peut-être', 'ptetre': 'peut-être', 'peuxêtre': 'peut-être',
    'cest-à-dire': 'c\'est-à-dire', 'c\'est a dire': 'c\'est-à-dire',
    'en fait': 'en fait', 'enfaite': 'en fait', 'en faite': 'en fait', 'ensuitte': 'ensuite', 'ensuit': 'ensuite',
    'tjrs': 'toujours', 'tjs': 'toujours', 'vrmt': 'vraiment', 'vraiement': 'vraiment', 'vraimen': 'vraiment', 'viament': 'vraiment', 'vraimnt': 'vraiment',
    'enormement': 'énormément', 'enormément': 'énormément', 'enorme': 'énorme', 'énorm': 'énorme',
    'definitivement': 'définitivement', 'definitif': 'définitif', 'definir': 'définir',
    'diférent': 'différent', 'diffèrent': 'différent', 'difèrent': 'différent', 'defferent': 'différent',
    'difficile': 'difficile', 'dificile': 'difficile', 'difficille': 'difficile', 'difficil': 'difficile', 'diffcile': 'difficile',
    'possible': 'possible', 'posible': 'possible', 'possibe': 'possible', 'possbile': 'possible', 'posssible': 'possible', 'imposible': 'impossible', 'impossibe': 'impossible', 'impossbile': 'impossible',
    'nécéssaire': 'nécessaire', 'necessaire': 'nécessaire', 'necesaire': 'nécessaire', 'nécesaire': 'nécessaire', 'nécessaie': 'nécessaire',
    'accord': 'accord', 'acord': 'accord', 'acceuil': 'accueil', 'accueuil': 'accueil', 'acceuillir': 'accueillir', 'acceuilir': 'accueillir',
    'adresse': 'adresse', 'adrese': 'adresse', 'addresse': 'adresse', 'adrsse': 'adresse', 'aderesse': 'adresse',
    'aimer': 'aimer', 'aimé': 'aimé', 'amie': 'amie', 'ami': 'ami', 'amis': 'amis',
    'aussi': 'aussi', 'ausi': 'aussi', 'ausssi': 'aussi', 'aussis': 'aussi', 'ausis': 'aussi', 'ossi': 'aussi',
    'autre': 'autre', 'atre': 'autre', 'autr': 'autre', 'aute': 'autre', 'autres': 'autres',
    'avoir': 'avoir', 'avori': 'avoir', 'avoire': 'avoir', 'avoi': 'avoir', 'avpir': 'avoir',
    'besoin': 'besoin', 'besion': 'besoin', 'bseoin': 'besoin', 'besion ': 'besoin ', 'bsoin': 'besoin',
    'chose': 'chose', 'choses': 'choses', 'choes': 'choses', 'cohse': 'chose', 'chsoe': 'chose',
    'comme': 'comme', 'coome': 'comme', 'comem': 'comme', 'cmme': 'comme', 
    'comment': 'comment', 'commnet': 'comment', 'comemnt': 'comment', 'coment': 'comment', 'commen': 'comment', 'comentaire': 'commentaire',
    'contre': 'contre', 'contrre': 'contre', 'cotre': 'contre', 'conrte': 'contre',
    'depuis': 'depuis', 'depius': 'depuis', 'dpeuis': 'depuis', 'depuiss': 'depuis', 'depui': 'depuis',
    'dernier': 'dernier', 'derneir': 'dernier', 'dernir': 'dernier', 'dernière': 'dernière', 'derniere': 'dernière', 'dérnier': 'dernier',
    'devoir': 'devoir', 'devori': 'devoir', 'devoire': 'devoir', 'dévoir': 'devoir', 'dvoir': 'devoir',
    'faire': 'faire', 'fiare': 'faire', 'faier': 'faire', 'faare': 'faire', 'fere': 'faire',
    'fonction': 'fonction', 'fonciton': 'fonction', 'fonctoin': 'fonction', 'foction': 'fonction', 'fonctin': 'fonction',
    'grand': 'grand', 'grnad': 'grand', 'garnd': 'grand', 'grandd': 'grand', 'granda': 'grand',
    'heure': 'heure', 'heur': 'heure', 'hure': 'heure', 'heurre': 'heure', 'heruee': 'heure',
    'jusqu': 'jusqu\'', 'juste': 'juste', 'jsute': 'juste', 'jutse': 'juste', 'justte': 'juste',
    'leurs': 'leurs', 'lerur': 'leur', 'leur': 'leur', 
    'mettre': 'mettre', 'metre': 'mettre', 'mettr': 'mettre', 'mteter': 'mettre', 'mttre': 'mettre',
    'moment': 'moment', 'momnet': 'moment', 'momen': 'moment', 'momnt': 'moment', 'momment': 'moment',
    'monde': 'monde', 'mnode': 'monde', 'mond': 'monde', 'mondde': 'monde',
    'notre': 'notre', 'ntre': 'notre', 'notr': 'notre', 'ntore': 'notre',
    'nouveau': 'nouveau', 'nouvaeu': 'nouveau', 'nouvau': 'nouveau', 'novueau': 'nouveau', 'nouveua': 'nouveau', 'nouvelle': 'nouvelle',
    'partir': 'partir', 'patir': 'partir', 'partri': 'partir', 'pratir': 'partir', 'partr': 'partir',
    'pendant': 'pendant', 'pendnat': 'pendant', 'pendan': 'pendant', 'pedant': 'pendant', 'pandant': 'pendant',
    'penser': 'penser', 'pnser': 'penser', 'pesner': 'penser', 'pensr': 'penser', 'pensé': 'pensé',
    'peux': 'peux', 'peut': 'peut', 'puex': 'peux', 'peu': 'peu', 
    'plus': 'plus', 'plsu': 'plus', 'pluss': 'plus', 
    'premier': 'premier', 'premeir': 'premier', 'prmeier': 'premier', 'premie': 'premier', 'permier': 'premier',
    'pouvoir': 'pouvoir', 'pouvori': 'pouvoir', 'pouvoire': 'pouvoir', 'povoir': 'pouvoir', 'puovoir': 'pouvoir',
    'prendre': 'prendre', 'prndre': 'prendre', 'predre': 'prendre', 'prendr': 'prendre', 'prednre': 'prendre',
    'rendre': 'rendre', 'rendr': 'rendre', 'rndre': 'rendre', 'rendez-vous': 'rendez-vous', 'rdv': 'rendez-vous', 'rendezvous': 'rendez-vous',
    'savoir': 'savoir', 'savior': 'savoir', 'savoire': 'savoir', 'svoir': 'savoir', 'sovoir': 'savoir', 'savoi': 'savoir',
    'seulement': 'seulement', 'selument': 'seulement', 'seulemnt': 'seulement', 'seulment': 'seulement', 'seulemetn': 'seulement',
    'sinon': 'sinon', 'sionon': 'sinon', 'snion': 'sinon', 'sinion': 'sinon',
    'sous': 'sous', 'sosu': 'sous', 'souss': 'sous', 'soux': 'sous',
    'tellement': 'tellement', 'tellemnt': 'tellement', 'telemnt': 'tellement', 'tellmeent': 'tellement', 'telement': 'tellement',
    'temps': 'temps', 'tmeps': 'temps', 'temsp': 'temps', 'tems': 'temps', 
    'travail': 'travail', 'travial': 'travail', 'tavail': 'travail', 'trvail': 'travail', 'travaile': 'travail', 'travil': 'travail',
    'trouver': 'trouver', 'trouevr': 'trouver', 'trover': 'trouver', 'trouve': 'trouve', 'torver': 'trouver',
    'vouloir': 'vouloir', 'vouloire': 'vouloir', 'vouoir': 'vouloir', 'voulori': 'vouloir', 'vlouoir': 'vouloir',
    'vraiment': 'vraiment', 'vrai': 'vrai', 'vria': 'vrai', 'vrais': 'vrais',
    'site': 'site', 'sitte': 'site', 'stie': 'site', 'sitee': 'site',
    'the': 'the', 'teh': 'the', 'recieve': 'receive', 'recieved': 'received', 'wich': 'which', 'wierd': 'weird', 'definately': 'definitely', 'seperate': 'separate', 'occured': 'occurred', 'untill': 'until', 'becuase': 'because', 'beacuse': 'because', 'thier': 'their', 'alot': 'a lot', 'tommorow': 'tomorrow', 'goverment': 'government', 'enviroment': 'environment', 'begining': 'beginning', 'freind': 'friend', 'beleive': 'believe', 'acheive': 'achieve', 'adress': 'address', 'neccessary': 'necessary', 'necesary': 'necessary', 'occassion': 'occasion', 'writting': 'writing', 'accomodate': 'accommodate', 'embarass': 'embarrass', 'existance': 'existence', 'foriegn': 'foreign', 'gaurd': 'guard', 'happend': 'happened', 'immediatly': 'immediately', 'jewelery': 'jewellery', 'knowlege': 'knowledge', 'liason': 'liaison', 'millenium': 'millennium', 'noticable': 'noticeable', 'publically': 'publicly', 'recomend': 'recommend', 'refered': 'referred', 'relevent': 'relevant', 'succesful': 'successful', 'suprise': 'surprise', 'truely': 'truly', 'wether': 'whether'
  };
  // Les entrées « identité » (clé = valeur) sont ignorées à l'application.
  const DOUBLE_OK = new Set(['nous', 'vous', 'bien', 'très', 'tout', 'plus', 'même', 'que', 'ça', 'oui', 'non', 'si', 'peu', 'is', 'that', 'had', 'very', 'bye', 'no', 'ha', 'ah', 'oh', 'hé', 'la', 'là', 'ci', 'y', 'tic', 'tac', 'bla', 'ta', 'ma', 'mama']);

  function sameCase(src, dst) {
    if (src.length > 1 && src === src.toUpperCase() && src !== src.toLowerCase()) return dst.toUpperCase();
    if (src[0] !== src[0].toLowerCase()) return dst[0].toUpperCase() + dst.slice(1);
    return dst;
  }

  /* ===== étape 1 : règles locales (fonctionnent hors ligne) ===== */
  function localFix(text, o) {
    const log = [];
    let t = text;
    const note = (from, to, msg) => { if (from !== to) log.push({ from, to, msg }); };

    // mots fréquents mal écrits (mots entiers, insensible à la casse)
    const keys2 = Object.keys(COMMON).filter(k => k.includes(' ') && COMMON[k] !== k);
    for (const k of keys2) {
      const re = new RegExp('(^|[^\\p{L}\\p{N}])(' + k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')(?=$|[^\\p{L}\\p{N}])', 'giu');
      t = t.replace(re, (m, pre, w) => { const to = sameCase(w, COMMON[k]); note(w, to, 'Mot ou expression mal orthographié'); return pre + to; });
    }
    t = t.replace(/[\p{L}][\p{L}'’]*/gu, w => {
      const key = w.toLowerCase().replace(/’/g, "'");
      const fix = COMMON[key];
      if (!fix || fix === key || fix.includes(' ')) return w;
      if (w.length <= 3 && w === w.toUpperCase()) return w; // sigles (CA, ADN…)
      const to = sameCase(w, fix);
      note(w, to, 'Faute de frappe courante');
      return to;
    });

    // mots répétés (« le le »)
    t = t.replace(/(^|[^\p{L}\p{N}])([\p{L}]+)(\s+)\2(?=$|[^\p{L}\p{N}])/giu, (m, pre, w) => {
      if (DOUBLE_OK.has(w.toLowerCase()) || w.length < 2) return m;
      note(w + ' ' + w, w, 'Mot répété');
      return pre + w;
    });

    // espaces
    const before = t;
    t = t.replace(/[ \t  ]{2,}/g, ' ');           // espaces multiples
    t = t.replace(/[ \t]+$/gm, '');                          // espaces en fin de ligne
    t = t.replace(/^[ \t]+(?=\S)/gm, m => m);                // conserve l'indentation
    if (o.lang !== 'en') {
      t = t.replace(/[   ]*([,.](?!\d))/g, '$1');   // pas d'espace avant , .
      t = t.replace(/\s*([!?;:])/g, (m, p) => (/^\n/.test(m) ? m : (o.nbsp ? (p === ':' ? ' ' : ' ') : ' ') + p));
      t = t.replace(/(^|[^\p{L}\p{N}])«\s*/gu, '$1« ').replace(/\s*»/g, ' »');
    } else {
      t = t.replace(/[  ]+([,.;:!?])/g, '$1');
    }
    t = t.replace(/([,;:!?])(?=[\p{L}])/gu, '$1 ');          // espace après la ponctuation
    t = t.replace(/([a-zàâçéèêëîïôûùüÿœ]{2,}\.)(?=[A-ZÀÂÇÉÈÊËÎÏÔÛÙÜŸŒ][a-zàâçéèêëîïôûùüÿœ])/g, '$1 ');
    t = t.replace(/\.{4,}/g, '...').replace(/([!?]){4,}/g, '$1$1$1').replace(/,{2,}/g, ',');
    if (t !== before) note('espaces / ponctuation', 'normalisés', 'Espaces et ponctuation corrigés');

    // apostrophes typographiques
    if (o.apos) {
      const t2 = t.replace(/(\p{L})'(?=\p{L})/gu, '$1’');
      if (t2 !== t) note("'", '’', 'Apostrophes typographiques');
      t = t2;
    }
    // majuscules : début de texte et après . ! ? (ou saut de ligne)
    if (o.caps) {
      const t3 = t.replace(/(^|[.!?…]\s+|\n\s*)([a-zàâçéèêëîïôûùüÿœ])/gu, (m, pre, c) => pre + c.toUpperCase())
                  .replace(/\bi\b(?=\s|'|$)/g, o.lang === 'en' ? 'I' : 'i');
      if (t3 !== t) note('minuscule', 'majuscule', 'Majuscule en début de phrase');
      t = t3;
    }
    return { text: t, log };
  }

  /* ===== étape 2 : LanguageTool (en ligne) ===== */
  async function ltCheck(chunk, o, signal) {
    const body = new URLSearchParams();
    body.set('text', chunk);
    body.set('language', o.lang === 'auto' ? 'auto' : o.lang);
    if (o.lang === 'auto') body.set('preferredVariants', 'en-US,fr');
    body.set('level', 'picky');
    const res = await fetch(LT_URL, { method: 'POST', body, headers: { Accept: 'application/json' }, signal });
    if (!res.ok) throw new Error('LanguageTool HTTP ' + res.status);
    return res.json();
  }

  function chunkText(text) {
    if (text.length <= LT_MAX) return [text];
    const parts = []; let cur = '';
    for (const piece of text.split(/(\n)/)) {
      if (cur.length + piece.length > LT_MAX && cur) { parts.push(cur); cur = ''; }
      if (piece.length > LT_MAX) {
        for (let i = 0; i < piece.length; i += LT_MAX) parts.push(piece.slice(i, i + LT_MAX));
      } else cur += piece;
    }
    if (cur) parts.push(cur);
    return parts;
  }

  const STYLE_CATS = new Set(['STYLE', 'REDUNDANCY', 'PLAIN_ENGLISH', 'WIKIPEDIA', 'COLLOQUIALISMS', 'REPETITIONS_STYLE', 'TONE_SMALL_TALK']);

  function applyMatches(chunk, matches, o) {
    const log = [];
    const usable = matches
      .filter(m => m.replacements && m.replacements.length && (o.style || !STYLE_CATS.has(m.rule && m.rule.category && m.rule.category.id)))
      .sort((a, b) => a.offset - b.offset);
    let out = '', pos = 0;
    for (const m of usable) {
      if (m.offset < pos) continue; // chevauchement
      const from = chunk.slice(m.offset, m.offset + m.length);
      const to = m.replacements[0].value;
      out += chunk.slice(pos, m.offset) + to;
      pos = m.offset + m.length;
      if (from !== to) log.push({ from, to, msg: m.message || (m.rule && m.rule.description) || 'Correction' });
    }
    return { text: out + chunk.slice(pos), log };
  }

  /* ===== comparaison mot à mot (surlignage) ===== */
  function diff(a, b) {
    const tok = s => s.match(/[\p{L}\p{N}]+|\s+|[^\p{L}\p{N}\s]/gu) || [];
    const A = tok(a), B = tok(b);
    if (A.length * B.length > 9e6) return [{ t: b, c: false }];
    const n = A.length, m = B.length;
    const dp = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--)
      dp[i][j] = A[i] === B[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    const out = []; let i = 0, j = 0;
    const push = (t, c) => { const l = out[out.length - 1]; if (l && l.c === c) l.t += t; else out.push({ t, c }); };
    while (i < n && j < m) {
      if (A[i] === B[j]) { push(B[j], false); i++; j++; }
      else if (dp[i + 1][j] >= dp[i][j + 1]) i++;
      else { push(B[j], true); j++; }
    }
    while (j < m) push(B[j++], true);
    return out;
  }

  /* comparaison complète : mots supprimés (del) et ajoutés (add) */
  function diffFull(a, b) {
    const tok = s => s.match(/[\p{L}\p{N}]+|\s+|[^\p{L}\p{N}\s]/gu) || [];
    const A = tok(a), B = tok(b), n = A.length, m = B.length;
    if (n * m > 9e6) return [{ t: b, k: 'eq' }];
    const dp = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--)
      dp[i][j] = A[i] === B[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    const out = []; let i = 0, j = 0;
    const push = (t, k) => { const l = out[out.length - 1]; if (l && l.k === k) l.t += t; else out.push({ t, k }); };
    while (i < n && j < m) {
      if (A[i] === B[j]) { push(B[j], 'eq'); i++; j++; }
      else if (dp[i + 1][j] >= dp[i][j + 1]) push(A[i++], 'del');
      else push(B[j++], 'add');
    }
    while (i < n) push(A[i++], 'del');
    while (j < m) push(B[j++], 'add');
    return out;
  }

  /* statistiques d'un texte */
  function stats(s) {
    const words = (s.match(/[\p{L}\p{N}'’-]+/gu) || []).length;
    const sentences = (s.match(/[.!?…]+(\s|$)/g) || []).length || (s.trim() ? 1 : 0);
    return { chars: s.length, words, sentences, minutes: Math.max(1, Math.round(words / 230)) };
  }

  /* ===== API publique ===== */
  async function correct(text, o, onStatus) {
    const opts = Object.assign({ lang: 'fr', style: false, apos: false, nbsp: false, caps: true, online: true }, o);
    const first = localFix(text, opts);
    let current = first.text;
    let log = first.log.slice();
    let mode = 'local';

    if (opts.online && navigator.onLine !== false) {
      try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 25000);
        const chunks = chunkText(current);
        const fixed = [];
        for (let k = 0; k < chunks.length; k++) {
          if (onStatus) onStatus(chunks.length > 1 ? `Analyse en ligne… ${k + 1}/${chunks.length}` : 'Analyse en ligne…');
          const data = await ltCheck(chunks[k], opts, ctrl.signal);
          const r = applyMatches(chunks[k], data.matches || [], opts);
          fixed.push(r.text); log = log.concat(r.log);
        }
        clearTimeout(timer);
        current = fixed.join('');
        mode = 'online';
      } catch (e) {
        mode = 'fallback';
      }
    }
    return { text: current, original: text, log, mode, parts: diff(text, current) };
  }

  return { correct, localFix, diff, diffFull, stats, info: { common: Object.keys(COMMON).length } };
})();

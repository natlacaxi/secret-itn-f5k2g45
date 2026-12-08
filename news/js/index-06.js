async function translatePending(myId) {
  if (lang === "off" || trBusy) return;
  trBusy = true;
  try {
    const cache = trLoad(lang), lines = [], seen = new Set();
    for (const a of getList().slice(0, shown + 12)) {
      if (a.lang === lang) continue;
      for (const t of [a.title, a.desc]) if (t && !(t in cache) && !seen.has(t)) { seen.add(t); lines.push(t); }
    }
    const chunks = []; let cur = [], len = 0;
    for (const t of lines) {
      const l = encodeURIComponent(t).length + 3;
      if (cur.length && (len + l > 1700 || cur.length >= 14)) { chunks.push(cur); cur = []; len = 0; }
      cur.push(t); len += l;
    }
    if (cur.length) chunks.push(cur);
    let i = 0;
    const worker = async () => {
      while (i < chunks.length) {
        const ch = chunks[i++];
        if (myId !== loadId) return;
        try {
          const out = (await gtx(ch.join("\n"), lang)).split("\n");
          if (out.length === ch.length) ch.forEach((t, k) => cache[t] = out[k].trim());
          else for (const t of ch) { try { cache[t] = (await gtx(t, lang)).trim(); } catch (e) {} }
        } catch (e) {}
        if (myId === loadId) scheduleRender();
      }
    };
    await Promise.all([worker(), worker(), worker(), worker()]);
    trSave(lang);
  } finally { trBusy = false; }
}
const view = a => {
  if (lang === "off" || a.lang === lang) return { title: a.title, desc: a.desc, tr: false };
  const c = trLoad(lang);
  return { title: c[a.title] || a.title, desc: a.desc ? (c[a.desc] || a.desc) : "", tr: !!c[a.title] };
};

/* ============ LISTE ============ */
function getList() {
  let list = current === FAV ? favs.slice() : articles.slice();
  if (srcFilter) list = list.filter(a => a.source === srcFilter);
  const q = $("#q").value.trim().toLowerCase();
  if (q) list = list.filter(a => { const v = view(a); return (a.title + " " + v.title + " " + a.desc + " " + v.desc + " " + a.source).toLowerCase().includes(q); });
  return list;
}

/* ============ RENDU ============ */
let rq = 0;
function scheduleRender() { cancelAnimationFrame(rq); rq = requestAnimationFrame(render); }
function cardHTML(a, i, hero) {
  const v = view(a), fav = favs.some(f => f.link === a.link), isNew = !rendered.has(a.link);
  const live = a.date && Date.now() - a.date < 45 * 6e4;
  const fi = fav16(a.host);
  return `<article class="card${hero ? " hero" : ""}${hero && !a.img ? " noimg" : ""}${a.img ? "" : " noim"}${isNew ? " new" : ""}" style="--i:${Math.min(i, 16)}" data-l="${esc(a.link)}" tabindex="0" role="button">
    ${a.img ? `<div class="im"><img class="ph" src="${esc(safeUrl(a.img))}" alt="" loading="${hero ? "eager" : "lazy"}" referrerpolicy="no-referrer" onerror="this.closest('.im').remove()"></div>` : ""}
    <button class="ab fav${fav ? " on" : ""}" data-l="${esc(a.link)}" aria-label="Favori">${fav ? "★" : "☆"}</button>
    <a class="ab ext" href="${esc(safeUrl(a.link))}" target="_blank" rel="noopener noreferrer" aria-label="Ouvrir l'article" title="Ouvrir l'article">↗</a>
    <div class="body">
      <div class="meta">${live ? '<span class="now">DIRECT</span>' : ""}${fi ? `<img src="${esc(fi)}" alt="" loading="lazy" onerror="this.remove()">` : ""}<span class="src">${esc(a.source)}</span><span>${ago(a.date)}</span>${v.tr ? `<span class="tr" title="Traduit depuis ${esc((a.lang || "").toUpperCase())}">🌐 ${esc((a.lang || "").toUpperCase())}→${esc(lang.toUpperCase())}</span>` : ""}</div>
      <h2>${esc(v.title)}</h2>
      ${v.desc && v.desc !== v.title ? `<p>${esc(v.desc)}</p>` : ""}
    </div></article>`;
}

let articles = [], lang = lsGet("tn:lang", "fr"), srcFilter = "", loadId = 0, favs = lsGet("tn:fav", []), shown = PAGE, failed = [], visible = [];
let viewMode = lsGet("tn:view", matchMedia("(max-width:640px)").matches ? "list" : "grid"), accentIdx = lsGet("tn:accent", 0);
const rendered = new Set();
const W = { crypto: null, fx: null, wx: null, quakes: null, wiki: null };

/* ============ FETCH FLUX ============ */
function parseXML(txt, f) {
  const doc = new DOMParser().parseFromString(txt, "text/xml");
  const items = [...doc.querySelectorAll("item, entry")].slice(0, MAX_PER_FEED);
  if (!items.length) throw new Error("vide");
  return items.map(it => {
    const g = t => { const e = it.getElementsByTagName(t)[0]; return e ? e.textContent : ""; };
    const l = it.getElementsByTagName("link")[0];
    const descRaw = g("description") || g("summary") || g("content:encoded") || g("content");
    let img = "";
    for (const tag of ["media:thumbnail", "media:content", "enclosure"]) {
      for (const e of it.getElementsByTagName(tag)) {
        const u = e.getAttribute("url"), t = (e.getAttribute("type") || "") + (e.getAttribute("medium") || "");
        if (u && (!t || /image/i.test(t) || /\.(jpe?g|png|webp|gif|avif)(\?|$)/i.test(u))) { img = u; break; }
      }
      if (img) break;
    }
    if (!img) img = firstImg(g("content:encoded") || descRaw);
    return { title: strip(g("title")), link: l ? (l.getAttribute("href") || l.textContent.trim()) : "", date: parseDate(g("pubDate") || g("published") || g("updated") || g("dc:date")), img, desc: f.gn ? "" : strip(descRaw).slice(0, 320) };
  });
}
async function viaProxies(f) {
  const txt = await Promise.any(PROXIES.map(p => withTO(fetch(p(f.u)).then(r => { if (!r.ok) throw 0; return r.text(); }).then(t => { if (!/<(item|entry)[\s>]/i.test(t)) throw 0; return t; }), 10000)));
  return parseXML(txt, f);
}
async function viaRss2json(f) {
  const r = await withTO(fetch(RSS2JSON + encodeURIComponent(f.u)), 10000);
  const j = await r.json();
  if (j.status !== "ok" || !Array.isArray(j.items) || !j.items.length) throw new Error("rss2json");
  return j.items.map(i => ({
    title: strip(i.title), link: i.link, date: parseDate(i.pubDate),
    img: i.thumbnail || (i.enclosure && i.enclosure.link && /image|\.(jpe?g|png|webp)/i.test((i.enclosure.type || "") + i.enclosure.link) ? i.enclosure.link : "") || firstImg(i.content || i.description),
    desc: f.gn ? "" : strip(i.description).slice(0, 320)
  }));
}
async function fetchFeed(f) {
  const key = "tn:f:" + f.u, hit = ssGet(key);
  if (hit) return hit;
  let items;
  try { items = await viaProxies(f); } catch (e) { try { items = await viaRss2json(f); } catch (e2) { items = null; } }
  if (!items) return null;
  items = items.filter(a => a.title && a.link).map(a => {
    let title = a.title, source = f.n;
    if (f.gn) { const i = title.lastIndexOf(" - "); if (i > 10) { source = title.slice(i + 3).trim(); title = title.slice(0, i).trim(); } }
    return { ...a, title, source, lang: f.l, img: https(a.img), host: f.gn ? "" : host(a.link) };
  });
  if (items.length) ssSet(key, items);
  return items;
}

/* ============ TRADUCTION ============ */
const trCache = {};
const trLoad = l => trCache[l] || (trCache[l] = lsGet("tn:tr:" + l, {}));
function trSave(l) {
  const c = trCache[l], k = Object.keys(c);
  if (k.length > 1400) k.slice(0, k.length - 1100).forEach(x => delete c[x]);
  lsSet("tn:tr:" + l, c);
}
async function gtx(text, tl) {
  const r = await withTO(fetch("https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=" + tl + "&dt=t&q=" + encodeURIComponent(text)), 12000);
  const j = await r.json();
  return j[0].map(x => x[0]).join("");
}
let trBusy = false;

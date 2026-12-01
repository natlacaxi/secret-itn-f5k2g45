function fillWidgets() { const h = widgetsHTML(); $("#aside").innerHTML = h; $("#info").innerHTML = h; tickClocks(); }
function renderWidgets() { fillWidgets(); setStatus(); }
function tickClocks() {
  document.querySelectorAll(".clk").forEach(e => {
    try { e.textContent = new Date().toLocaleTimeString("fr-FR", { timeZone: e.dataset.tz, hour: "2-digit", minute: "2-digit" }); } catch (x) {}
  });
}
setInterval(tickClocks, 15000);

/* ============ DRAWER ============ */
let dIdx = -1, dOrig = false;
const findA = l => articles.find(a => a.link === l) || favs.find(a => a.link === l);
function openDrawer(link) {
  let i = visible.findIndex(a => a.link === link);
  if (i < 0) { const a = findA(link); if (!a) return; visible = [a, ...visible]; i = 0; }
  dIdx = i; dOrig = false; drawDrawer();
  $("#drawer").classList.add("open"); $("#drawer").setAttribute("aria-hidden", "false"); document.body.style.overflow = "hidden";
}
function closeDrawer() { rdTok++; $("#drawer").classList.remove("open"); $("#drawer").setAttribute("aria-hidden", "true"); document.body.style.overflow = ""; dIdx = -1; }
function drawDrawer() {
  const a = visible[dIdx]; if (!a) return closeDrawer();
  const v = dOrig ? { title: a.title, desc: a.desc, tr: false } : view(a), isFav = favs.some(f => f.link === a.link);
  $("#dsh").innerHTML = `<div class="hd"><button class="ctl" data-d="prev" aria-label="Précédent">←</button><button class="ctl" data-d="next" aria-label="Suivant">→</button><div class="sp"></div><button class="ctl" data-d="close" aria-label="Fermer">✕</button></div>
    ${a.img ? `<img class="big" src="${esc(safeUrl(a.img))}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">` : ""}
    <div class="ct"><div class="meta"><span class="src">${esc(a.source)}</span><span>${ago(a.date)}${a.date ? " · " + new Date(a.date).toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short" }) : ""}</span>${v.tr ? `<span class="tr">🌐 traduit</span>` : ""}</div>
    <h2>${esc(v.title)}</h2>${v.desc ? `<p>${esc(v.desc)}</p>` : `<p>Aperçu indisponible pour cette source. Ouvre l'article pour lire la suite.</p>`}
    <div class="acts">${canRead(a) ? `<button class="btn" data-d="read">📖 Lire ici</button>` : ""}<a class="btn${canRead(a) ? " sec" : ""}" href="${esc(safeUrl(a.link))}" target="_blank" rel="noopener noreferrer">Lire sur le site ↗</a>
    <button class="btn sec" data-d="share">Partager</button><button class="btn sec" data-d="fav">${isFav ? "★ Favori" : "☆ Favori"}</button>
    ${lang !== "off" && a.lang !== lang ? `<button class="btn sec" data-d="orig">${dOrig ? "Voir la traduction" : "Voir l'original"}</button>` : ""}</div></div>`;
}
$("#dsh").addEventListener("click", async e => {
  const b = e.target.closest("[data-d]"); if (!b) return; const d = b.dataset.d, a = visible[dIdx];
  if (d === "close") closeDrawer();
  else if (d === "prev") { dIdx = Math.max(0, dIdx - 1); dOrig = false; drawDrawer(); }
  else if (d === "next") { dIdx = Math.min(visible.length - 1, dIdx + 1); dOrig = false; drawDrawer(); }
  else if (d === "orig") { dOrig = !dOrig; drawDrawer(); }
  else if (d === "read") openReader(a);
  else if (d === "fav") { toggleFav(a.link); drawDrawer(); }
  else if (d === "share") {
    const v = view(a);
    try { if (navigator.share) await navigator.share({ title: v.title, url: a.link }); else { await navigator.clipboard.writeText(a.link); toast("Lien copié"); } } catch (x) {}
  }
});
$("#dov").addEventListener("click", closeDrawer);
/* ============ LECTEUR INTÉGRAL ============ */
const canRead = a => a && /^https?:/i.test(a.link) && host(a.link) !== "news.google.com";
let rdTok = 0, rdState = null, rdSize = lsGet("tn:rs", 17);
function loadReadability() {
  if (window.Readability) return Promise.resolve();
  return new Promise((res, rej) => { const s = document.createElement("script"); s.src = "readability.js"; s.onload = res; s.onerror = () => rej(new Error("lib")); document.head.appendChild(s); });
}

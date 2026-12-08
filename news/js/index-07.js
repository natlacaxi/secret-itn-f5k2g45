function render() {
  if (current === INFO) { renderWidgets(); return; }
  const list = getList(); visible = list.slice(0, shown);
  let hero = "", rest = visible;
  if (viewMode !== "list" && !$("#q").value.trim()) {
    const hi = visible.findIndex((a, i) => a.img && i < 8);
    if (hi > -1) { hero = cardHTML(visible[hi], 0, true); rest = visible.filter((_, i) => i !== hi); }
  }
  $("#hero").innerHTML = hero;
  $("#grid").innerHTML = rest.length || hero ? rest.map((a, i) => cardHTML(a, i + 1, false)).join("") : (loadingNow ? '<div class="skel"></div>'.repeat(8) : `<div class="empty">${current === FAV ? "Aucun favori pour l'instant. Appuie sur ☆ sur un article." : "Aucun article trouvé."}</div>`);
  visible.forEach(a => rendered.add(a.link));
  $("#sentinel").textContent = list.length > shown ? `Chargement de la suite… (${list.length - shown} de plus)` : (list.length > 20 ? "— fin de la liste —" : "");
  observeSentinel();
  updateTicker(); updateChips(); updateTrends(); setStatus();
}
let io;
function observeSentinel() {
  if (!("IntersectionObserver" in window)) return;
  if (!io) io = new IntersectionObserver(es => {
    if (es.some(e => e.isIntersecting) && getList().length > shown) { shown += PAGE; render(); translatePending(loadId); }
  }, { rootMargin: "600px" });
  io.disconnect(); io.observe($("#sentinel"));
}
function updateTicker() {
  const w = $("#tickerWrap"), top = articles.filter(a => a.date).slice(0, 14);
  if (current === FAV || current === INFO || !top.length) { w.hidden = true; return; }
  const h = top.map(a => `<a data-l="${esc(a.link)}">${esc(view(a).title)}</a>`).join("");
  $("#ticker").innerHTML = h + h; w.hidden = false;
}
function updateChips() {
  const src = current === FAV ? favs : articles, counts = {}, hosts = {};
  src.forEach(a => { counts[a.source] = (counts[a.source] || 0) + 1; hosts[a.source] = a.host; });
  if (srcFilter && !counts[srcFilter]) srcFilter = "";
  const names = Object.keys(counts).sort((a, b) => counts[b] - counts[a]).slice(0, 60);
  $("#chips").innerHTML = names.length > 1 ? `<button class="chip${srcFilter ? "" : " on"}" data-s="">Toutes <i>${src.length}</i></button>` + names.map(n => `<button class="chip${n === srcFilter ? " on" : ""}" data-s="${esc(n)}">${fav16(hosts[n]) ? `<img src="${esc(fav16(hosts[n]))}" alt="" onerror="this.remove()">` : ""}${esc(n)} <i>${counts[n]}</i></button>`).join("") : "";
}
const STOP = new Set(("le la les un une des de du dans en et ou au aux ce ces cet cette sur sous pour par avec sans qui que quoi dont où est sont a ont été être plus moins très mais donc car ni ne pas se sa son ses leur leurs il elle ils elles nous vous je tu on lui y après avant entre vers chez comme aussi encore alors depuis contre selon sera fait faire fait dit dire the of and to in for on at is are was were be by with from as it that this has have had will not but its after over into new says say more about out up how why what who when his her their they them than also one two can could would year years first last day days said para por los las del una con que els mes nos tout tous toute toutes cela ça ainsi être avoir très fois peut sont cest ses ceux nouveau nouvelle nouveaux selon dont").split(/\s+/));
function updateTrends() {
  if (current === FAV || current === INFO) return;
  const c = {};
  articles.slice(0, 400).forEach(a => {
    const seen = new Set();
    view(a).title.toLowerCase().split(/[^a-zà-ÿ0-9'’-]+/).forEach(w => {
      w = w.replace(/^['’-]+|['’-]+$/g, "");
      if (w.length < 4 || STOP.has(w) || /^\d+$/.test(w) || seen.has(w)) return;
      seen.add(w); c[w] = (c[w] || 0) + 1;
    });
  });
  W.trends = Object.entries(c).filter(e => e[1] >= 3).sort((a, b) => b[1] - a[1]).slice(0, 18);
  fillWidgets();
}
let loadingNow = false, doneN = 0, totalN = 0;

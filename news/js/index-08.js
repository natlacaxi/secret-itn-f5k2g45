function setStatus() {
  if (current === INFO) { $("#status").innerHTML = ""; return; }
  const src = current === FAV ? favs : articles, n = src.length, ns = new Set(src.map(a => a.source)).size;
  let h = `<span><b>${n}</b> article${n > 1 ? "s" : ""} · ${ns} source${ns > 1 ? "s" : ""}</span>`;
  if (loadingNow && totalN) h += `<span class="bar"><i style="width:${Math.round(doneN / totalN * 100)}%"></i></span><span>${doneN}/${totalN} flux</span>`;
  else if (current !== FAV && n) h += `<span>· maj ${new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}</span>`;
  if (failed.length && !loadingNow) h += `<span class="warn" title="${esc(failed.join(", "))}">· ${failed.length} flux indisponible${failed.length > 1 ? "s" : ""}</span>`;
  if (!navigator.onLine) h += `<span>· hors ligne</span>`;
  $("#status").innerHTML = h;
}

/* ============ CHARGEMENT ============ */
async function load(force) {
  const myId = ++loadId;
  articles = []; srcFilter = ""; shown = PAGE; failed = []; doneN = 0; totalN = 0;
  $("body").dataset.tab = current === INFO ? "info" : "feed";
  if (current === INFO) { renderWidgets(); loadWidgets(true); return; }
  if (current === FAV) { loadingNow = false; render(); translatePending(myId); return; }
  const feeds = FEEDS[current];
  if (force) feeds.forEach(f => { try { sessionStorage.removeItem("tn:f:" + f.u); } catch (e) {} });
  loadingNow = true; totalN = feeds.length;
  $("#refresh").classList.add("spin"); startFavAnim();
  $("#hero").innerHTML = ""; $("#grid").innerHTML = '<div class="skel"></div>'.repeat(8); $("#chips").innerHTML = "";
  setStatus();
  const seen = new Set(), seenT = new Set(); let idx = 0;
  const worker = async () => {
    while (idx < feeds.length) {
      const f = feeds[idx++];
      const items = await fetchFeed(f);
      if (myId !== loadId) return;
      if (!items) failed.push(f.n);
      else for (const a of items) {
        const k = normT(a.title);
        if (seen.has(a.link) || seenT.has(k)) continue;
        seen.add(a.link); seenT.add(k); articles.push(a);
      }
      articles.sort((x, y) => y.date - x.date);
      doneN++; scheduleRender();
    }
  };
  await Promise.all(Array.from({ length: CONC }, worker));
  if (myId !== loadId) return;
  loadingNow = false; $("#refresh").classList.remove("spin"); stopFavAnim();
  render();
  if (!articles.length) $("#grid").innerHTML = `<div class="empty">Impossible de charger les flux. Vérifie ta connexion puis actualise.</div>`;
  translatePending(myId);
}

/* ============ WIDGETS ============ */
const WX = c => c === 0 ? "☀️" : c <= 2 ? "🌤️" : c === 3 ? "☁️" : c <= 48 ? "🌫️" : c <= 57 ? "🌦️" : c <= 67 ? "🌧️" : c <= 77 ? "❄️" : c <= 82 ? "🌦️" : c <= 86 ? "🌨️" : "⛈️";
const jget = async (u, ms = 10000) => { const r = await withTO(fetch(u), ms); if (!r.ok) throw new Error(r.status); return r.json(); };

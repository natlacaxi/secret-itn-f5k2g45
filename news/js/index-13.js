async function translateReader(tok) {
  const box = $("#rdB"); if (!box) return;
  const els = [...box.querySelectorAll("p,h2,h3,h4,li,blockquote,figcaption")].filter(e => !e.querySelector("p,li,blockquote,h2,h3,h4") && e.textContent.trim().length > 1);
  rdState.orig = els.map(e => e.innerHTML); rdState.els = els; rdState.tr = null;
  const btn = $("#rdTr"); if (btn) btn.textContent = "🌐 Traduction…";
  const texts = els.map(e => e.textContent.trim()), out = new Array(els.length);
  const chunks = []; let cur = [], len = 0;
  texts.forEach((t, i) => { const l = encodeURIComponent(t).length + 3; if (cur.length && (len + l > 1500 || cur.length >= 12)) { chunks.push(cur); cur = []; len = 0; } cur.push(i); len += l; });
  if (cur.length) chunks.push(cur);
  let k = 0;
  const worker = async () => {
    while (k < chunks.length) {
      const ch = chunks[k++]; if (tok !== rdTok) return;
      try {
        const r = (await gtx(ch.map(i => texts[i].replace(/\n+/g, " ")).join("\n"), lang)).split("\n");
        if (r.length === ch.length) ch.forEach((i, n) => out[i] = r[n]);
        else for (const i of ch) { try { out[i] = await gtx(texts[i], lang); } catch (e) {} }
      } catch (e) {}
    }
  };
  await Promise.all([worker(), worker(), worker()]);
  if (tok !== rdTok) return;
  rdState.tr = out.map((t, i) => t ? esc(t) : rdState.orig[i]);
  const ok = out.filter(Boolean).length > els.length / 2;
  if (!ok) { if (btn) btn.textContent = "🌐 Traduction indisponible"; return; }
  els.forEach((e, i) => e.innerHTML = rdState.tr[i]); rdState.translated = true;
  const t = view(rdState.a); const h1 = $("#rdT"); if (h1) h1.textContent = t.title;
  if (btn) btn.textContent = "🌐 Voir l'original";
}
$("#dsh").addEventListener("click", e => {
  const b = e.target.closest("[data-r]"); if (!b) return; const r = b.dataset.r;
  if (r === "back") { rdTok++; drawDrawer(); }
  else if (r === "bigger" || r === "smaller") {
    rdSize = Math.max(14, Math.min(26, rdSize + (r === "bigger" ? 1 : -1))); lsSet("tn:rs", rdSize);
    const bd = $("#rdB"); if (bd) bd.style.setProperty("--rs", rdSize + "px");
  } else if (r === "tr" && rdState && rdState.orig) {
    const showOrig = rdState.translated;
    rdState.els.forEach((el, i) => el.innerHTML = showOrig ? rdState.orig[i] : (rdState.tr ? rdState.tr[i] : rdState.orig[i]));
    rdState.translated = !showOrig;
    const h1 = $("#rdT"); if (h1) h1.textContent = showOrig ? rdState.a.title : view(rdState.a).title;
    b.textContent = showOrig ? "🌐 Voir la traduction" : "🌐 Voir l'original";
  }
});


/* ============ FAVORIS ============ */
function toggleFav(link) {
  const i = favs.findIndex(f => f.link === link);
  if (i > -1) favs.splice(i, 1); else { const a = findA(link); if (a) favs.unshift({ ...a }); }
  favs = favs.slice(0, 300); lsSet("tn:fav", favs); tabs();
  if (current === FAV) scheduleRender();
  else document.querySelectorAll(`.fav[data-l="${CSS.escape(link)}"]`).forEach(b => { const on = favs.some(f => f.link === link); b.classList.toggle("on", on); b.textContent = on ? "★" : "☆"; });
}

/* ============ UI ============ */
function tabs() {
  const names = [...Object.keys(FEEDS), FAV, INFO];
  $("#tabs").innerHTML = names.map(k => `<button class="${k === current ? "on" : ""}${k === INFO ? " only-m" : ""}" data-k="${esc(k)}">${esc(k)}${k === FAV && favs.length ? " " + favs.length : ""}</button>`).join("");
  const on = $("#tabs .on"); if (on) on.scrollIntoView({ inline: "center", block: "nearest" });
}
$("#tabs").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  current = b.dataset.k; lsSet("tn:tab", current); tabs(); rendered.clear(); window.scrollTo({ top: 0, behavior: "smooth" }); load(false);
});

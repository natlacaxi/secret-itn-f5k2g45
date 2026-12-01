async function openReader(a) {
  const tok = ++rdTok, sh = $("#dsh");
  const head = `<div class="hd"><button class="ctl" data-r="back" aria-label="Retour">←</button><div class="sp"></div><button class="ctl sm" data-r="smaller" aria-label="Texte plus petit">A−</button><button class="ctl sm" data-r="bigger" aria-label="Texte plus grand">A+</button><a class="ctl sm" href="${esc(safeUrl(a.link))}" target="_blank" rel="noopener noreferrer" title="Ouvrir l'original">↗</a><button class="ctl" data-d="close" aria-label="Fermer">✕</button></div>`;
  const v = view(a);
  sh.innerHTML = head + `<div class="rd"><div class="by"><b class="src">${esc(a.source)}</b> · chargement de l'article…</div><h1>${esc(v.title)}</h1><div class="ld"><i style="width:100%"></i><i style="width:96%"></i><i style="width:90%"></i><i style="width:100%"></i><i style="width:70%"></i></div></div>`;
  sh.scrollTop = 0;
  try {
    const [, html] = await Promise.all([loadReadability(), fetchHTML(a.link)]);
    if (tok !== rdTok) return;
    const doc = new DOMParser().parseFromString(html, "text/html");
    const bs = doc.createElement("base"); bs.href = a.link; doc.head.prepend(bs);
    const art = new Readability(doc, { keepClasses: false }).parse();
    if (!art || !art.content) throw new Error("vide");
    const body = sanitize(art.content, a.link);
    const f0 = body.firstElementChild; if (f0 && /^H[12]$/.test(f0.tagName)) f0.remove();
    const len = (art.textContent || "").trim().length;
    rdState = { a, orig: null, translated: false };
    const needTr = lang !== "off" && a.lang !== lang;
    sh.innerHTML = head + `<div class="rd">
      <div class="by"><b class="src">${esc(a.source)}</b>${art.byline ? " · " + esc(art.byline) : ""}${a.date ? " · " + esc(new Date(a.date).toLocaleDateString("fr-FR", { dateStyle: "long" })) : ""}</div>
      <h1 id="rdT">${esc(v.title)}</h1>
      ${a.img && !body.querySelector("img") ? `<img src="${esc(safeUrl(a.img))}" alt="" referrerpolicy="no-referrer" style="width:100%;border-radius:14px" onerror="this.remove()">` : ""}
      ${len < 700 ? `<div class="note">Texte partiel : ce site limite l'accès à l'article (abonnement ou protection). Ouvre-le sur le site pour lire la suite.</div>` : ""}
      <div class="bd" id="rdB" style="--rs:${rdSize}px"></div>
      <div class="tools">${needTr ? `<button class="ctl sm" data-r="tr" id="rdTr">🌐 Voir l'original</button>` : ""}<a class="btn sec" href="${esc(safeUrl(a.link))}" target="_blank" rel="noopener noreferrer">Ouvrir sur le site ↗</a></div></div>`;
    $("#rdB").innerHTML = body.innerHTML;
    sh.scrollTop = 0;
    if (needTr) translateReader(tok);
  } catch (e) {
    if (tok !== rdTok) return;
    sh.innerHTML = head + `<div class="rd"><div class="by"><b class="src">${esc(a.source)}</b></div><h1>${esc(v.title)}</h1><div class="note">Impossible d'afficher l'article ici : le site bloque la lecture externe ou ne répond pas.</div><div class="tools"><a class="btn" href="${esc(safeUrl(a.link))}" target="_blank" rel="noopener noreferrer">Ouvrir sur le site ↗</a><button class="btn sec" data-r="back">Retour</button></div></div>`;
  }
}

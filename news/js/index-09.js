async function loadWidgets() {
  const jobs = [
    jget("https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana&vs_currencies=eur&include_24hr_change=true").then(d => W.crypto = d),
    jget("https://api.frankfurter.dev/v1/latest?base=EUR&symbols=USD,GBP,JPY,CHF").catch(() => jget("https://api.frankfurter.app/latest?from=EUR&to=USD,GBP,JPY,CHF")).then(d => W.fx = d.rates),
    jget(`https://api.open-meteo.com/v1/forecast?latitude=${CITIES.map(c => c.la).join(",")}&longitude=${CITIES.map(c => c.lo).join(",")}&current=temperature_2m,weather_code`).then(d => W.wx = (Array.isArray(d) ? d : [d]).map(x => ({ t: x.current.temperature_2m, e: WX(x.current.weather_code) }))),
    jget("https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_day.geojson").then(d => W.quakes = d.features.sort((a, b) => b.properties.mag - a.properties.mag)),
    (() => { const d = new Date(Date.now() - 864e5), p = n => String(n).padStart(2, "0"); return jget(`https://api.wikimedia.org/feed/v1/wikipedia/fr/featured/${d.getUTCFullYear()}/${p(d.getUTCMonth() + 1)}/${p(d.getUTCDate())}`).then(x => W.wiki = (x.mostread?.articles || []).filter(a => !/^(Wikipédia|Spécial|Portail|Accueil|Catégorie)/.test(a.title)).slice(0, 8)); })()
  ];
  await Promise.allSettled(jobs);
  buildStrip(); fillWidgets();
}
const fmt = (n, d = 0) => Number(n).toLocaleString("fr-FR", { maximumFractionDigits: d, minimumFractionDigits: d });
function buildStrip() {
  const c = W.crypto, f = W.fx, q = W.quakes; let h = "";
  const st = (l, v, ch) => `<div class="st"><small>${l}</small><b>${v}</b>${ch == null ? "" : `<span class="${ch >= 0 ? "up" : "down"}">${ch >= 0 ? "▲" : "▼"} ${fmt(Math.abs(ch), 1)}%</span>`}</div>`;
  if (c) h += st("BTC", fmt(c.bitcoin.eur) + " €", c.bitcoin.eur_24h_change) + st("ETH", fmt(c.ethereum.eur) + " €", c.ethereum.eur_24h_change) + st("SOL", fmt(c.solana.eur, 1) + " €", c.solana.eur_24h_change);
  if (f) h += st("EUR/USD", fmt(f.USD, 4)) + st("EUR/GBP", fmt(f.GBP, 4)) + st("EUR/JPY", fmt(f.JPY, 2)) + st("EUR/CHF", fmt(f.CHF, 4));
  if (q && q[0]) h += st("Séisme max 24 h", "M " + fmt(q[0].properties.mag, 1));
  $("#strip").innerHTML = h;
}
function widgetsHTML() {
  let h = `<section class="wg"><h3><span class="live"></span> Le monde en direct</h3><div class="cities">` + CITIES.map((c, i) => {
    const t = W.wx && W.wx[i];
    return `<div class="city"><b>${c.n}</b><span class="clk" data-tz="${c.tz}">--:--</span><span class="tmp">${t ? t.e + " " + Math.round(t.t) + "°C" : "…"}</span></div>`;
  }).join("") + `</div></section>`;
  if (W.trends && W.trends.length) h += `<section class="wg"><h3>🔥 Tendances</h3><div class="tags">` + W.trends.map(([w, n]) => `<button class="tag" data-t="${esc(w)}">${esc(w)}<i>${n}</i></button>`).join("") + `</div></section>`;
  if (W.quakes && W.quakes.length) h += `<section class="wg"><h3>🌋 Séismes (24 h, M4.5+)</h3>` + W.quakes.slice(0, 7).map(f => {
    const m = f.properties.mag, col = m >= 6 ? "#d6285a" : m >= 5.5 ? "#e8590c" : m >= 5 ? "#f59e0b" : "#64748b";
    return `<a class="row" href="${esc(safeUrl(f.properties.url))}" target="_blank" rel="noopener noreferrer"><span class="mag" style="background:${col}">${fmt(m, 1)}</span><div><b>${esc(f.properties.place || "")}</b><small>${ago(f.properties.time)}</small></div></a>`;
  }).join("") + `</section>`;
  if (W.wiki && W.wiki.length) h += `<section class="wg"><h3>📖 Les plus lus sur Wikipédia (hier)</h3>` + W.wiki.map((a, i) => {
    const u = a.content_urls?.desktop?.page || "#";
    return `<a class="row" href="${esc(safeUrl(u))}" target="_blank" rel="noopener noreferrer"><span class="n">${i + 1}</span>${a.thumbnail ? `<img src="${esc(https(a.thumbnail.source))}" alt="" loading="lazy" onerror="this.remove()">` : ""}<div><b>${esc(String(a.title).replace(/_/g, " "))}</b><small>${fmt(a.views)} vues${a.description ? " · " + esc(a.description) : ""}</small></div></a>`;
  }).join("") + `</section>`;
  return h;
}

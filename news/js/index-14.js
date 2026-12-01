document.addEventListener("click", e => {
  const fb = e.target.closest(".fav"); if (fb) { e.preventDefault(); e.stopPropagation(); toggleFav(fb.dataset.l); return; }
  if (e.target.closest(".ext")) { e.stopPropagation(); return; }
  const ch = e.target.closest(".chip"); if (ch) { srcFilter = ch.dataset.s; shown = PAGE; rendered.clear(); scheduleRender(); return; }
  const tg = e.target.closest(".tag"); if (tg) { $("#q").value = tg.dataset.t; if (current === INFO) { current = "À la une"; lsSet("tn:tab", current); tabs(); load(false); } shown = PAGE; rendered.clear(); scheduleRender(); scrollTo({ top: 0, behavior: "smooth" }); return; }
  const tk = e.target.closest("#ticker a"); if (tk) { openDrawer(tk.dataset.l); return; }
  const cd = e.target.closest(".card"); if (cd) openDrawer(cd.dataset.l);
});
document.addEventListener("keydown", e => {
  const typing = /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName);
  if (e.key === "Enter" && document.activeElement.classList.contains("card")) { openDrawer(document.activeElement.dataset.l); return; }
  if ($("#drawer").classList.contains("open")) {
    if (e.key === "Escape") closeDrawer();
    else if (dIdx < 0) return;
    else if (e.key === "ArrowRight") { dIdx = Math.min(visible.length - 1, dIdx + 1); dOrig = false; drawDrawer(); }
    else if (e.key === "ArrowLeft") { dIdx = Math.max(0, dIdx - 1); dOrig = false; drawDrawer(); }
    return;
  }
  if (typing) { if (e.key === "Escape") document.activeElement.blur(); return; }
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === "/") { e.preventDefault(); $("#q").focus(); }
  else if (e.key === "r") $("#refresh").click();
  else if (e.key === "t") $("#theme").click();
  else if (e.key === "v") $("#view").click();
});
$("#q").addEventListener("input", () => { shown = PAGE; rendered.clear(); scheduleRender(); });
$("#refresh").addEventListener("click", () => { rendered.clear(); if (current !== FAV) load(true); if (current !== FAV) loadWidgets(); });
$("#lang").value = lang;
$("#lang").addEventListener("change", e => {
  lang = e.target.value; lsSet("tn:lang", lang);
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  scheduleRender(); translatePending(loadId);
});
document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
const VIEWS = ["grid", "mag", "list"], VICON = { grid: "▦", mag: "◫", list: "☰" };
function applyView() { document.body.dataset.view = viewMode; $("#view").textContent = VICON[viewMode]; }
$("#view").addEventListener("click", () => { viewMode = VIEWS[(VIEWS.indexOf(viewMode) + 1) % VIEWS.length]; lsSet("tn:view", viewMode); rendered.clear(); applyView(); scheduleRender(); });
function applyAccent() { const [a, b] = ACCENTS[accentIdx % ACCENTS.length]; document.documentElement.style.setProperty("--a1", a); document.documentElement.style.setProperty("--a2", b); }
$("#accent").addEventListener("click", () => { accentIdx = (accentIdx + 1) % ACCENTS.length; lsSet("tn:accent", accentIdx); applyAccent(); });
function applyTheme(t) {
  document.documentElement.dataset.theme = t || (matchMedia("(prefers-color-scheme:light)").matches ? "light" : "dark");
  const m = document.querySelector("meta[name=theme-color]"); if (m) m.content = document.documentElement.dataset.theme === "dark" ? "#080a10" : "#f3f4f8";
}
applyTheme(lsGet("tn:theme", null)); applyView(); applyAccent();
$("#theme").addEventListener("click", () => { const t = document.documentElement.dataset.theme === "dark" ? "light" : "dark"; lsSet("tn:theme", t); applyTheme(t); });
const toTop = $("#toTop");
let lastY = 0;

addEventListener("scroll", () => {
  const y = scrollY; toTop.classList.toggle("show", y > 700);
  const hd = document.querySelector("header");
  if (matchMedia("(max-width:900px)").matches && document.activeElement.id !== "q") {
    if (y > lastY + 8 && y > 140) hd.classList.add("hid"); else if (y < lastY - 8 || y < 80) hd.classList.remove("hid");
  } else hd.classList.remove("hid");
  lastY = y;
}, { passive: true });
toTop.addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));
addEventListener("online", () => { toast("De retour en ligne"); load(true); loadWidgets(); });
addEventListener("offline", () => { toast("Hors ligne : articles en cache"); setStatus(); });
setInterval(() => { if (document.visibilityState === "visible" && current !== FAV && current !== INFO && !loadingNow) { load(true); loadWidgets(); } }, 10 * 60 * 1000);

/* ============ FAVICON ANIMÉE ============ */
const favLink = $("#fav"), cv = document.createElement("canvas"); cv.width = cv.height = 64;
let favTimer = null, ang = 0;
function drawFav(a) {
  const c = cv.getContext("2d"); c.clearRect(0, 0, 64, 64);
  const g = c.createLinearGradient(0, 0, 64, 64); g.addColorStop(0, "#ff8a3d"); g.addColorStop(1, "#d6285a");
  c.fillStyle = g; c.fillRect(0, 0, 64, 64);
  const r = 17.28; c.strokeStyle = "#fff"; c.lineWidth = 2.5; c.lineCap = "round";
  c.beginPath(); c.arc(32, 32, r, 0, 7); c.stroke();
  c.beginPath(); c.moveTo(32 - r, 32); c.lineTo(32 + r, 32); c.moveTo(32 - 15, 32 - 8.6); c.lineTo(32 + 15, 32 - 8.6); c.moveTo(32 - 15, 32 + 8.6); c.lineTo(32 + 15, 32 + 8.6); c.stroke();
  c.beginPath(); c.ellipse(32, 32, Math.max(2, Math.abs(Math.cos(a)) * r), r, 0, 0, 7); c.stroke();
  c.fillStyle = "#fff"; c.beginPath(); c.arc(32 + 0.78 * r, 32 - 0.78 * r, 3.5, 0, 7); c.fill();
}
function startFavAnim() {
  if (favTimer || !CanvasRenderingContext2D.prototype.roundRect || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  favTimer = setInterval(() => { ang += 0.22; drawFav(ang); favLink.href = cv.toDataURL("image/png"); }, 120);
}
function stopFavAnim() { if (!favTimer) return; clearInterval(favTimer); favTimer = null; favLink.href = "favicon-32.png"; }

/* ============ PWA ============ */
const isStandalone = () => matchMedia("(display-mode:standalone)").matches || navigator.standalone === true;
const ua = navigator.userAgent, isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const isSafariMac = /^((?!chrome|android|crios|fxios).)*safari/i.test(ua) && !isIOS;
const isFirefox = /firefox|fxios/i.test(ua);

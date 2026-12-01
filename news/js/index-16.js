function installHelp() {
  let steps;
  if (isIOS) steps = ["Ouvre ce site dans <b>Safari</b> (pas dans une autre app).", "Touche le bouton <b>Partager</b> (carré avec une flèche vers le haut).", "Choisis <b>Sur l'écran d'accueil</b>, puis <b>Ajouter</b>."];
  else if (isSafariMac) steps = ["Dans la barre de menu Safari : <b>Fichier</b> puis <b>Ajouter au Dock…</b>"];
  else if (isFirefox) steps = ["Firefox sur ordinateur ne gère pas l'installation d'applications.", "Sur Android : menu <b>⋮</b> puis <b>Installer</b>.", "Sinon, ouvre le site dans <b>Chrome</b> ou <b>Edge</b>."];
  else steps = ["Sur <b>Android / Chrome</b> : menu <b>⋮</b> puis <b>Installer l'application</b> (ou <b>Ajouter à l'écran d'accueil</b>).", "Sur <b>ordinateur (Chrome / Edge)</b> : clique l'icône d'installation ⤓ à droite de la barre d'adresse, ou menu <b>⋮</b> puis <b>Installer Talco News</b>."];
  const warn = !window.isSecureContext || !location.protocol.startsWith("http") ? `<p style="color:var(--down)">⚠ L'installation ne marche qu'en <b>HTTPS</b> (par exemple ton site GitHub Pages), pas en ouvrant le fichier directement.</p>` : "";
  $("#dsh").innerHTML = `<div class="hd"><b>Installer Talco News</b><div class="sp"></div><button class="ctl" data-d="close" aria-label="Fermer">✕</button></div><div class="ct help">${warn}<p>Ton navigateur n'a pas proposé l'installation automatique. Voici comment faire :</p><ol>${steps.map(s => `<li>${s}</li>`).join("")}</ol><p>L'application s'ouvre ensuite en plein écran, avec son icône, et garde les derniers articles hors ligne.</p></div>`;
  dIdx = -1; $("#drawer").classList.add("open"); $("#drawer").setAttribute("aria-hidden", "false"); document.body.style.overflow = "hidden";
}
function refreshInstallBtn() { $("#install").classList.toggle("done", isStandalone()); }
$("#install").addEventListener("click", async () => {
  const d = window.__bip;
  if (d) {
    window.__bip = null;
    try { d.prompt(); await d.userChoice; } catch (e) {}
  } else if (isIOS || isSafariMac) installHelp();
  else toast(isStandalone() ? "Déjà installée ✓" : "Menu ⋮ de Chrome → « Installer l'application »");
});
addEventListener("appinstalled", () => { window.__bip = null; toast("Talco News est installée ✓"); $("#install").classList.add("done"); });
matchMedia("(display-mode:standalone)").addEventListener?.("change", refreshInstallBtn);
refreshInstallBtn();
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));

/* ============ GO ============ */
document.title = `Talco News — ${TOTAL_SOURCES} flux en direct`;
tabs(); fillWidgets(); load(false); loadWidgets();

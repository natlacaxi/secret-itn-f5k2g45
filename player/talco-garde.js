/* TalcoGarde — ajoute au site secret « player » pour l'integrer au login commun (serveur itn-6). Ne modifie ni l'aspect ni le fonctionnement du site.
   1) Le site ne s'ouvre que dans le login commun (sinon retour au login).  2) Connexion au serveur itn-6 avec les identifiants envoyes par le login.
   3) Previent le login (talco-hello / talco-ready / talco-logout).  Disponible pour le site : window.TalcoGarde = { service, auth, user, logout() }. */
(function () {
  var SERVICE = "player";
  var PARENT = "https://natlacaxi.github.io";
  var ok = window.parent !== window;
  try { var ao = location.ancestorOrigins; if (ok && ao && ao.length) ok = ao[0] === PARENT; } catch (e) {}
  if (!ok) { try { window.stop(); } catch (e) {} location.replace(PARENT + "/itnb/player/"); return; }
  var post = function (m) { try { parent.postMessage(m, PARENT); } catch (e) {} };
  /* Installation : le login (jamais ce site secret) s'installe. Le login previent quand c'est possible ; on envoie au site un vrai evenement
     « beforeinstallprompt » : le bouton « Installer » que le site possede deja s'affiche et declenche l'installation du login. */
  window.addEventListener("message", function (e) {
    if (e.origin !== PARENT || e.source !== parent) return;
    var t = e.data && e.data.type;
    if (t === "talco-install-ready") {
      var ev = new Event("beforeinstallprompt", { cancelable: true });
      ev.prompt = function () { post({ type: "talco-install" }); return Promise.resolve(); };
      ev.userChoice = Promise.resolve({ outcome: "accepted", platform: "web" }); ev.platforms = ["web"];
      window.dispatchEvent(ev);
    } else if (t === "talco-installed") window.dispatchEvent(new Event("appinstalled"));
  });
  var CFG = {
  "apiKey": "AIzaSyBf5uadehaZWjCJPmTOL7wgTVdOtXcD4Pc",
  "authDomain": "itn-6-8c7fb.firebaseapp.com",
  "databaseURL": "https://itn-6-8c7fb-default-rtdb.europe-west1.firebasedatabase.app",
  "projectId": "itn-6-8c7fb",
  "storageBucket": "itn-6-8c7fb.firebasestorage.app",
  "messagingSenderId": "973836684947",
  "appId": "1:973836684947:web:97f25235160ebd81984766"
};
  var B = "https://www.gstatic.com/firebasejs/10.14.1/";
  var G = window.TalcoGarde = { service: SERVICE, auth: null, user: null, logout: function () { post({ type: "talco-logout" }); } };
  var wanted = null;
  function fail(e) { post({ type: "talco-error", message: String((e && (e.message || e.code)) || e || "erreur") }); }
  Promise.all([import(B + "firebase-app.js"), import(B + "firebase-auth.js")]).then(function (mod) {
    var app = mod[0].initializeApp(CFG, SERVICE);   /* nom d'application = id du service : session separee des autres services itn-6 */
    var A = mod[1], auth = A.getAuth(app);
    G.auth = auth;
    G.logout = function () { post({ type: "talco-logout" }); return A.signOut(auth); };
    A.onAuthStateChanged(auth, function (u) {
      G.user = u;
      if (u) { post({ type: "talco-hello", email: u.email, v: "3" }); post({ type: "talco-ready" }); }
      else post({ type: "talco-hello", email: null, v: "3" });
    });
    window.addEventListener("message", function (e) {
      if (e.origin !== PARENT || e.source !== parent) return;
      var m = e.data || {};
      if ((m.type === "talco-login" || m.type === "exchange-login") && typeof m.email === "string" && typeof m.password === "string") {
        Promise.resolve().then(function () {
          if (auth.currentUser && auth.currentUser.email !== m.email) return A.signOut(auth);
        }).then(function () {
          if (!auth.currentUser) return A.signInWithEmailAndPassword(auth, m.email, m.password);
        }).catch(function (err) { post({ type: "talco-login-error", code: err && err.code, message: err && err.message }); });
      }
    });
  }).catch(fail);
})();


(function () {
  var GAMES = {
    undercover: { name: 'Undercover', url: '__PLAYER_2__' },
    pendu: { name: 'Pendu', url: '__PLAYER_1__' },
    cerebro: { name: 'Cerebro', url: '__PLAYER_3__' }
  };
  var $ = function (id) { return document.getElementById(id); };
  var home = $('home'), game = $('game'), frame = $('frame'), err = $('err');

  function valid(u) { return typeof u === 'string' && /^https:\/\//.test(u) && u.indexOf('__') === -1; }

  /* Navigation par hash : #undercover, #pendu */
  function route() {
    var id = location.hash.slice(1);
    var g = GAMES[id];
    if (!g) {
      game.hidden = true; home.hidden = false;
      frame.removeAttribute('src'); frame.dataset.current = '';
      document.title = 'TalcoPlayer';
      return;
    }
    home.hidden = true; game.hidden = false;
    $('game-title').textContent = g.name;
    frame.title = g.name;
    document.title = g.name + ' · TalcoPlayer';
    if (valid(g.url)) {
      err.hidden = true; frame.hidden = false; $('newtab').hidden = false;
      $('newtab').href = g.url;
      if (frame.dataset.current !== id) { frame.src = g.url; frame.dataset.current = id; }
    } else {
      frame.hidden = true; err.hidden = false; $('newtab').hidden = true;
      frame.removeAttribute('src'); frame.dataset.current = '';
    }
  }
  window.addEventListener('hashchange', route);
  $('back').addEventListener('click', function (e) { e.preventDefault(); location.hash = ''; });
  route();

  /* Plein écran */
  if (!document.fullscreenEnabled) { $('fs').hidden = true; }
  $('fs').addEventListener('click', function () {
    var el = frame.requestFullscreen ? frame : null;
    if (el) el.requestFullscreen().catch(function () {});
  });

  /* Cookies */
  var banner = $('cookies');
  function getConsent() {
    var m = document.cookie.match(/(?:^|; )talco_consent=([^;]*)/);
    return m ? m[1] : null;
  }
  function setConsent(v) {
    document.cookie = 'talco_consent=' + v + '; max-age=15552000; path=/; SameSite=Lax' +
      (location.protocol === 'https:' ? '; Secure' : '');
    try { localStorage.setItem('talco_consent', v); } catch (e) {}
    banner.hidden = true;
  }
  if (!getConsent()) banner.hidden = false;
  banner.addEventListener('click', function (e) {
    var v = e.target.getAttribute && e.target.getAttribute('data-consent');
    if (v) setConsent(v);
  });
  $('open-cookies').addEventListener('click', function () { banner.hidden = false; });

  /* Mentions légales */
  var legal = $('legal');
  function openLegal() { if (legal.showModal) legal.showModal(); else legal.setAttribute('open', ''); }
  $('open-legal').addEventListener('click', openLegal);
  $('cookies-more').addEventListener('click', openLegal);
  $('close-legal').addEventListener('click', function () { legal.close(); });
  legal.addEventListener('click', function (e) { if (e.target === legal) legal.close(); });

  /* Installation (PWA) */
  var installBtn = $('install'), iosHint = $('ios-hint'), deferred = null;
  var standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  var isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (!standalone && isIOS) installBtn.hidden = false;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); deferred = e; installBtn.hidden = false;
  });
  installBtn.addEventListener('click', function () {
    if (deferred) {
      deferred.prompt();
      deferred.userChoice.then(function () { deferred = null; installBtn.hidden = true; });
    } else {
      iosHint.hidden = !iosHint.hidden;
    }
  });
  window.addEventListener('appinstalled', function () { installBtn.hidden = true; iosHint.hidden = true; });

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }
})();

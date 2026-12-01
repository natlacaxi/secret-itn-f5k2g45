
// Thème appliqué avant l'affichage, pour éviter un flash clair au chargement
(function () {
  var t = null;
  try { t = localStorage.getItem('talco-theme'); } catch (e) {}
  if (t !== 'dark' && t !== 'light') t = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  document.documentElement.dataset.theme = t;
})();

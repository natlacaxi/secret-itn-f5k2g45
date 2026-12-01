

/* ===== effets visuels : halo, ondulation, étoiles ===== */
(() => {
  const root = document.documentElement;
  const still = () => root.classList.contains('noanim') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.addEventListener('pointermove', e => {
    const c = e.target.closest && e.target.closest('.card,.banner'); if (!c) return;
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });
  document.addEventListener('pointerdown', e => {
    const b = e.target.closest && e.target.closest('.btn'); if (!b || still()) return;
    const r = b.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2, d = document.createElement('i');
    d.className = 'rip'; d.style.cssText = 'width:' + s + 'px;height:' + s + 'px;left:' + (e.clientX - r.left - s / 2) + 'px;top:' + (e.clientY - r.top - s / 2) + 'px';
    b.appendChild(d); setTimeout(() => d.remove(), 750);
  }, { passive: true });

  const cv = document.getElementById('stars'); if (!cv || !cv.getContext) return;
  const ctx = cv.getContext('2d'); let W = 0, H = 0, dpr = 1, P = [], raf = 0, col = '196,181,253';
  function size() {
    dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.min(70, Math.round(W * H / 16000));
    P = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.5 + .4, v: Math.random() * .22 + .05, t: Math.random() * 6.28, s: Math.random() * .02 + .008 }));
  }
  function readColor() {
    const h = getComputedStyle(root).getPropertyValue('--a2').trim();
    if (/^#[0-9a-f]{6}$/i.test(h)) col = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join(',');
  }
  function frame() {
    raf = 0; if (document.hidden || still()) { ctx.clearRect(0, 0, W, H); return; }
    ctx.clearRect(0, 0, W, H);
    for (const p of P) {
      p.y -= p.v; p.t += p.s; if (p.y < -4) { p.y = H + 4; p.x = Math.random() * W; }
      const a = .25 + .55 * Math.abs(Math.sin(p.t));
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fillStyle = 'rgba(' + col + ',' + a.toFixed(2) + ')'; ctx.shadowColor = 'rgba(' + col + ',.8)'; ctx.shadowBlur = 6; ctx.fill();
    }
    raf = requestAnimationFrame(frame);
  }
  const start = () => { if (!raf) raf = requestAnimationFrame(frame); };
  size(); readColor(); start();
  addEventListener('resize', size);
  document.addEventListener('visibilitychange', start);
  new MutationObserver(() => { readColor(); start(); }).observe(root, { attributes: true, attributeFilter: ['data-pal', 'class'] });
})();


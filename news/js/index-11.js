async function fetchHTML(url) {
  return Promise.any(PROXIES.map(p => withTO(fetch(p(url)).then(r => { if (!r.ok) throw 0; return r.text(); }).then(t => { if (t.length < 800 || !/<html|<body|<article|<p[ >]/i.test(t)) throw 0; return t; }), 16000)));
}
function sanitize(html, base) {
  const body = new DOMParser().parseFromString(html, "text/html").body;
  body.querySelectorAll("script,style,iframe,object,embed,form,input,button,select,textarea,link,meta,svg,canvas,noscript,audio").forEach(e => e.remove());
  body.querySelectorAll("*").forEach(e => {
    [...e.attributes].forEach(at => { const n = at.name.toLowerCase(); if (n.startsWith("on") || n === "style" || n === "srcdoc" || n === "class" || n === "id") e.removeAttribute(at.name); });
    if (e.tagName === "A") {
      const hr = e.getAttribute("href") || "";
      if (/^\s*(javascript|data):/i.test(hr)) e.removeAttribute("href"); else { e.target = "_blank"; e.rel = "noopener noreferrer"; }
    }
    if (e.tagName === "IMG") {
      const ds = e.getAttribute("data-src") || e.getAttribute("data-lazy-src");
      if (ds && !/^data:/i.test(ds)) e.setAttribute("src", ds);
      const src = e.getAttribute("src") || "";
      if (!src || /^data:/i.test(src)) { e.remove(); return; }
      try { e.src = https(new URL(src, base).href); } catch (x) {}
      e.removeAttribute("srcset"); e.loading = "lazy"; e.referrerPolicy = "no-referrer"; e.setAttribute("onerror", "this.remove()");
    }
  });
  return body;
}

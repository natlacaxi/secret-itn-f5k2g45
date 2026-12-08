const C='talcotime-807fcd11',A=['./','index.html','css/style-01.css', 'css/style-02.css', 'css/style-03.css', 'css/style-04.css', 'css/style-05.css', 'css/style-06.css', 'css/style-07.css', 'css/style-08.css', 'css/style-09.css','js/app-01.js', 'js/app-02.js', 'js/app-03.js', 'js/app-04.js', 'js/app-05.js', 'js/app-06.js', 'js/app-07.js', 'js/app-08.js', 'js/app-09.js', 'js/app-10.js', 'js/app-11.js', 'js/app-12.js', 'js/app-13.js', 'js/app-14.js','manifest.json','favicon.svg','favicon.ico','icon-192.png','icon-512.png','maskable-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(A)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html'))));
});

function resolve(v){v=String(v||'').trim();if(!v)return null;const n=norm(v);
 let c=CITIES.find(x=>norm(x[0])===n||n===norm(`${x[0]} (${x[1]})`)||norm(x[1])===n)||CITIES.find(x=>norm(x[0]).startsWith(n))||CITIES.find(x=>norm(x[0]).includes(n));
 if(c)return{name:c[0],tz:c[1]};
 try{new Intl.DateTimeFormat('en',{timeZone:v});return{name:v.split('/').pop().replace(/_/g,' '),tz:v}}catch(e){return null}}

/* heure mondiale : indépendante de l'horloge de l'appareil */
const SK='talcotime.sync',TZO={},TS={base:null,perf:0,off:0,src:'',rtt:0,at:0,busy:false,try:-1e9,ver:{},checked:0};
try{const o=JSON.parse(localStorage.getItem(SK));if(o){TS.off=o.off||0;TS.src=o.src||'';TS.at=o.at||0;TS.rtt=o.rtt||0;TS.ver=o.ver||{};
 for(const k in o.tzo||{})if(Date.now()+TS.off-(TS.ver[k]||0)<2592e5)TZO[k]=o.tzo[k]}}catch(e){}
const nowMs=()=>S.set.sync===false?Date.now():TS.base!==null?TS.base+(performance.now()-TS.perf):Date.now()+TS.off;
const saveSync=()=>{try{localStorage.setItem(SK,JSON.stringify({off:TS.off,src:TS.src,at:TS.at,rtt:TS.rtt,ver:TS.ver,tzo:TZO}))}catch(e){}};
const withTO=(p,ms)=>Promise.race([p,new Promise((_,r)=>setTimeout(()=>r(new Error('timeout')),ms))]);
async function ask(url,parse,init){const t0=performance.now(),r=await fetch(url,{cache:'no-store',...init});if(!r.ok)throw new Error(r.status);const ms=await parse(r),t1=performance.now();return{ms,t1,rtt:t1-t0}}
const SRC=[
 ['worldtimeapi.org',()=>ask('https://worldtimeapi.org/api/timezone/Etc/UTC',async r=>Date.parse((await r.json()).utc_datetime))],
 ['timeapi.io',()=>ask('https://timeapi.io/api/time/current/zone?timeZone=UTC',async r=>Date.parse((await r.json()).dateTime.slice(0,23)+'Z'))],
 ['cloudflare.com',()=>ask('https://www.cloudflare.com/cdn-cgi/trace',async r=>+(await r.text()).match(/ts=([\d.]+)/)[1]*1000)],
 ['serveur du site',()=>ask(location.pathname||'./',async r=>Date.parse(r.headers.get('Date'))+500,{method:'HEAD'})]
];
async function syncTime(force){
 if(S.set.sync===false){paintSync();return}
 if(!navigator.onLine||TS.busy||(!force&&performance.now()-TS.try<15000)){paintSync();return}
 TS.try=performance.now();TS.busy=true;paintSync();
 try{const run=l=>Promise.any(l.map(([n,f])=>withTO(f(),5000).then(r=>({...r,src:n})))),x=await run(SRC.slice(0,3)).catch(()=>run(SRC.slice(3)));
  if(!(x.ms>0))throw 0;
  TS.base=x.ms+x.rtt/2;TS.perf=x.t1;TS.off=TS.base-Date.now();TS.rtt=x.rtt;TS.src=x.src;TS.at=nowMs();saveSync();verifyZones()}
 catch(e){}
 TS.busy=false;paintSync()}
async function verifyZones(){const zs=[...new Set([LOCAL,...S.clocks.map(c=>c.tz)])];let ok=0;
 for(const tz of zs){if(TS.ver[tz]&&nowMs()-TS.ver[tz]<216e5){ok++;continue}
  try{const r=await withTO(fetch('https://worldtimeapi.org/api/timezone/'+tz,{cache:'no-store'}),6000);if(!r.ok)continue;
   const m=/([+-])(\d\d):(\d\d)/.exec((await r.json()).utc_offset||'');if(!m)continue;
   const api=(m[1]==='-'?-1:1)*(+m[2]*60+ +m[3]);delete TZO[tz];
   if(api!==parts(tz,nowMs()).off)TZO[tz]=api;TS.ver[tz]=nowMs();ok++}catch(e){}}
 TS.checked=ok;saveSync();paintSync()}
const ago=ms=>{const m=Math.round(ms/6e4);return m<1?'à l’instant':m<60?`il y a ${m} min`:m<1440?`il y a ${Math.round(m/60)} h`:`il y a ${Math.round(m/1440)} j`};

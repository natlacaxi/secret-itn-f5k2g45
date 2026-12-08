$('#s-cons').onchange=e=>{S.cons=+e.target.value||6.5;save()};$('#s-price').onchange=e=>{S.price=+e.target.value||1.85;save()};
$$('[data-o]').forEach(c=>c.onchange=()=>{S.ov=$$('[data-o]').filter(x=>x.checked).map(x=>x.dataset.o);setOv();save()});
renderSaved();

/* PWA */
let dp;addEventListener('beforeinstallprompt',e=>{e.preventDefault();dp=e;$('#inst').hidden=false});
$('#inst').onclick=async()=>{if(dp){dp.prompt();await dp.userChoice;dp=null;$('#inst').hidden=true}};
if('serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));

/* Liens partagés */
(async()=>{const h=new URLSearchParams(location.hash.slice(1));
if(h.get('t'))tab(h.get('t'));
if(h.get('p')){const[la,lo]=h.get('p').split(',').map(Number);if(la&&lo)showPlace(await rev({lat:la,lng:lo}))}
if(h.get('r')){const v=h.get('r').split(',').map(Number);if(v.length===4&&v.every(Number.isFinite)){mode=h.get('m')in M?h.get('m'):'car';setPt('a',{lat:v[0],lon:v[1],name:'Départ'});setPt('b',{lat:v[2],lon:v[3],name:'Arrivée'});tab('route')}}})();

/* Consentement + installation */
const CV='2026-11c',lg=$('#legal'),ban=$('#ban');
const ok=()=>{try{return JSON.parse(localStorage.getItem('talcomap-consent')||'{}').v===CV}catch(e){return false}};
const standalone=()=>matchMedia('(display-mode:standalone)').matches||navigator.standalone;
const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function askLegal(){lg.hidden=false;$('#lck').checked=false;$('#lok').disabled=true;try{$('#lan').checked=!!JSON.parse(localStorage.getItem('talcomap-consent')||'{}').an}catch(e){}}
$('#lck').onchange=e=>$('#lok').disabled=!e.target.checked;
$('#lok').onclick=()=>{try{localStorage.setItem('talcomap-consent',JSON.stringify({v:CV,t:Date.now(),an:$('#lan').checked}))}catch(e){}lg.hidden=true;offer();fbStart().then(anOn)};
$('#lno').onclick=()=>{toast('TalcoMap nécessite votre accord pour fonctionner.');$('#lck').focus()};
$('#s-legal').onclick=askLegal;
async function doInstall(){if(dp){dp.prompt();await dp.userChoice;dp=null;ban.hidden=true;$('#inst').hidden=true}else if(ios)toast('Touchez Partager puis « Sur l\'écran d\'accueil »');else toast("Utilisez le menu du navigateur : « Installer l'application »")}
function offer(){if(standalone()||sessionStorage.getItem('talco-ban'))return;if(ios){$('#bs').textContent='Touchez Partager, puis « Sur l\'écran d\'accueil ».';$('#bi').hidden=true}ban.hidden=false}
$('#bi').onclick=doInstall;$('#s-inst').onclick=doInstall;$('#inst').onclick=doInstall;
$('#bx').onclick=()=>{ban.hidden=true;try{sessionStorage.setItem('talco-ban',1)}catch(e){}};
addEventListener('beforeinstallprompt',()=>{if(ok()&&!standalone()&&!sessionStorage.getItem('talco-ban'))ban.hidden=false});
ok()?(setTimeout(offer,1200),fbStart()):askLegal();

/* Détails de trajet et outils */
const tile=(b,t)=>`<div><b>${b}</b><small>${t}</small></div>`;
const wic=c=>c===0?'☀️':c<4?'⛅':c<50?'🌫️':c<70?'🌧️':c<80?'❄️':c<85?'🌦️':c<95?'🌨️':'⛈️';
const wget=p=>fetch(`https://api.open-meteo.com/v1/forecast?latitude=${p.lat}&longitude=${p.lon}&current=temperature_2m,weather_code,wind_speed_10m&timezone=auto`).then(x=>x.json());
const wtxt=c=>`${wic(c.weather_code)} ${Math.round(c.temperature_2m)}° · vent ${Math.round(c.wind_speed_10m)} km/h`;
function wx(p){wget(p).then(j=>{const e=$('#wx');e&&j.current&&(e.textContent=wtxt(j.current)+(j.elevation!=null?` · alt. ${Math.round(j.elevation)} m`:''))}).catch(()=>{})}
function wxd(){wget(rt.b).then(j=>{const e=$('#wxd');e&&j.current&&(e.textContent="À l'arrivée : "+wtxt(j.current))}).catch(()=>{})}

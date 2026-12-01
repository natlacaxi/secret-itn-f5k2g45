const bearing=(a,b)=>{const t=Math.PI/180,y=Math.sin((b.lng-a.lng)*t)*Math.cos(b.lat*t),x=Math.cos(a.lat*t)*Math.sin(b.lat*t)-Math.sin(a.lat*t)*Math.cos(b.lat*t)*Math.cos((b.lng-a.lng)*t);return(Math.atan2(y,x)/t+360)%360};
function mapRot(on){const m=$('#map');m.classList.toggle('rot',on);if(!on){m.style.transform='';m.style.setProperty('--hd','0deg')}map.invalidateSize();map.dragging[on?'disable':'enable']()}
const carIcon=()=>L.divIcon({className:'',html:'<div class="car"><svg viewBox="0 0 40 40" width="46" height="46"><circle cx="20" cy="20" r="18" fill="rgba(26,115,232,.22)"/><path d="M20 5l11 28-11-6-11 6z" fill="#1a73e8" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/></svg></div>',iconSize:[46,46],iconAnchor:[23,23]});
function drawNav(){const rest=nco.slice(nidx);nl1&&nl1.setLatLngs(rest);nl2&&nl2.setLatLngs(rest)}
function navStart(m,r,sim){if(!sim&&!navigator.geolocation)return toast('Géolocalisation non supportée');navStop(1);nr=r;nmode=m;nc=0;nidx=0;spk={};warned={};nfirst=1;nfree=0;nlim=0;nlast=null;nll=null;rot=0;$('#nlim').hidden=true;$('#nfr').textContent='🔓';
nco=r.geometry.coordinates.map(c=>[c[1],c[0]]);document.body.classList.add('nav');$('#navui').hidden=false;$('#nti').textContent='Recherche du GPS…';$('#nta').textContent='⬆';$('#ntn').textContent='';
rg.clearLayers();ab(rt.a,'A');ab(rt.b,'B');nl1=L.polyline(nco,{color:'#fff',weight:15,opacity:.95,interactive:false}).addTo(rg);nl2=L.polyline(nco,{color:'#1a73e8',weight:9,lineCap:'round',interactive:false}).addTo(rg);
mc&&map.removeLayer(mc);mc=null;mapRot(true);
const h=new Date().getHours();if(isDark()||h>=19||h<7){setBase('dark');$('#nattr').textContent='© OpenStreetMap contributors · © CARTO'}else $('#nattr').textContent='© OpenStreetMap contributors';
try{navigator.wakeLock&&navigator.wakeLock.request('screen').then(w=>wl=w).catch(()=>{})}catch(e){}
if(sim)navSim();else nw=navigator.geolocation.watchPosition(q=>navTick(q),()=>toast('Position indisponible'),{enableHighAccuracy:true,maximumAge:500});
say(sim?'Simulation démarrée':'Guidage démarré')}
function navStop(quiet){nw!=null&&navigator.geolocation.clearWatch(nw);nw=null;clearInterval(nsim);nsim=null;const had=nr,m=nmode;nr=null;try{wl&&wl.release();wl=null}catch(e){}window.speechSynthesis&&speechSynthesis.cancel();
cm&&map.removeLayer(cm);cm=null;nl1=nl2=null;document.body.classList.remove('nav');$('#navui').hidden=true;$('#nrep').hidden=true;mapRot(false);setBase(S.base);
if(had&&!quiet&&res[m]){mode=m;show(m)}}
function navSim(){const co=nco.map(c=>L.latLng(c)),sp=nmode==='car'?14:nmode==='bike'?5:1.6;let seg=0,off=0;
nsim=setInterval(()=>{if(!nr)return;let d=sp*.5;while(d>0&&seg<co.length-1){const len=co[seg].distanceTo(co[seg+1]);if(off+d<len){off+=d;d=0}else{d-=len-off;seg++;off=0}}
if(seg>=co.length-1){navTick({coords:{latitude:co[co.length-1].lat,longitude:co[co.length-1].lng,accuracy:5,speed:0,heading:nhd}});clearInterval(nsim);return}
const a=co[seg],b=co[seg+1],f=off/Math.max(1,a.distanceTo(b));navTick({coords:{latitude:a.lat+(b.lat-a.lat)*f,longitude:a.lng+(b.lng-a.lng)*f,accuracy:5,speed:sp,heading:bearing(a,b)}})},500)}
async function reroute(ll){if(rerouting)return;rerouting=1;toast('Hors itinéraire, recalcul…');say("Recalcul de l'itinéraire");try{const j=await(await fetch(`https://routing.openstreetmap.de/${M[nmode][1]}/route/v1/driving/${ll.lng},${ll.lat};${rt.b.lon},${rt.b.lat}?overview=full&geometries=geojson&steps=true`)).json();if(j.routes?.[0]&&nr){nr=j.routes[0];res[nmode]=nr;nco=nr.geometry.coordinates.map(c=>[c[1],c[0]]);nc=0;nidx=0;spk={};drawNav()}}catch(e){}rerouting=0}

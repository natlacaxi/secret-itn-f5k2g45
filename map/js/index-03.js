const O={opnv:['https://tileserver.memomaps.de/tilegen/{z}/{x}/{y}.png','ÖPNVKarte'],cyc:['https://tile.waymarkedtrails.org/cycling/{z}/{x}/{y}.png','Waymarked Trails'],hike:['https://tile.waymarkedtrails.org/hiking/{z}/{x}/{y}.png','Waymarked Trails'],rail:['https://tiles.openrailwaymap.org/standard/{z}/{x}/{y}.png','OpenRailwayMap']};
let bl,ol={};
const isDark=()=>S.theme==='dark'||(S.theme==='auto'&&matchMedia('(prefers-color-scheme:dark)').matches);
let forceOsm=0,terr=0,tT=0;
function setBase(k){if(!B[k]){k='osm';S.base='osm'}if(k==='osm'&&isDark()&&!forceOsm)k='dark';bl&&map.removeLayer(bl);const d=B[k],key=k;bl=L.tileLayer(d[0],{attribution:d[1],maxZoom:20,maxNativeZoom:d[2],subdomains:d[3]||'abc'}).addTo(map);bl.bringToBack();
bl.on('tileerror',()=>{terr++;clearTimeout(tT);tT=setTimeout(()=>terr=0,6000);if(terr>=8&&key!=='osm'){terr=0;forceOsm=1;S.base='osm';setBase('osm');const e=$('#s-base');e&&(e.value='osm');toast('Ce fond de carte ne répond pas : retour à OpenStreetMap')}})}
function setOv(){for(const k in O){const on=S.ov.includes(k);if(on&&!ol[k])ol[k]=L.tileLayer(O[k][0],{attribution:O[k][1],maxZoom:19,opacity:.85}).addTo(map);if(!on&&ol[k]){map.removeLayer(ol[k]);delete ol[k]}}}
setBase(S.base);setOv();
$('#zi').onclick=()=>map.zoomIn();$('#zo').onclick=()=>map.zoomOut();

/* Panneau */
function tab(t){$$('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));$$('section').forEach(s=>s.hidden=s.id!=='t-'+t);$('#ttl').textContent={explore:'Explorer',route:'Itinéraire',transit:'Horaires',saved:'Mes lieux',set:'Réglages'}[t];if($('#panel').classList.contains('min'))sheet('mid')}
$('#tabs').onclick=e=>{const b=e.target.closest('button');b&&tab(b.dataset.t)};

const pad=()=>innerWidth>=820?{paddingTopLeft:[470,90],paddingBottomRight:[70,40]}:{paddingTopLeft:[20,150],paddingBottomRight:[20,$('#panel').offsetHeight+80]};

/* Recherche */
function ac(inp,box,pick){let t;inp.addEventListener('input',()=>{clearTimeout(t);const q=inp.value.trim();if(q.length<3){box.innerHTML='';return}t=setTimeout(async()=>{try{const r=await(await fetch(NOM+'/search?format=jsonv2&extratags=1&limit=6&accept-language=fr&q='+encodeURIComponent(q))).json();box.innerHTML=r.map((p,i)=>`<button data-i="${i}"><b>${esc(p.name||p.display_name.split(',')[0])}</b><small>${esc(p.display_name)}</small></button>`).join('')||'<p class="mut">Aucun résultat</p>';box.onclick=e=>{const b=e.target.closest('button');if(!b)return;const p=r[b.dataset.i];box.innerHTML='';pick({lat:+p.lat,lon:+p.lon,name:p.name||p.display_name.split(',')[0],sub:p.display_name,x:p.extratags})}}catch(e){box.innerHTML='<p class="mut">Recherche indisponible (hors ligne ?)</p>'}},350)})}
async function rev(ll){try{const j=await(await fetch(`${NOM}/reverse?format=jsonv2&extratags=1&accept-language=fr&lat=${ll.lat}&lon=${ll.lng}`)).json();const a=j.address||{};return{lat:ll.lat,lon:ll.lng,name:j.name||a.road||a.village||a.town||a.city||'Lieu choisi',sub:j.display_name,x:j.extratags}}catch(e){return{lat:ll.lat,lon:ll.lng,name:'Lieu choisi'}}}
const pin=()=>L.divIcon({className:'pin',html:'<i></i>',iconSize:[30,40],iconAnchor:[15,40]});
let pm,cur,rt={a:null,b:null},pick=null;

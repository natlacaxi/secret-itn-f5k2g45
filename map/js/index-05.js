async function runSv(s){tab('explore');$('#place').hidden=true;sg.clearLayers();$('#sl').innerHTML='<div class="load"></div>';sheet('mid');
let c=map.getCenter();const z=map.getZoom();
if(z<12){const h=await here();if(!h){$('#sl').innerHTML='<p class="mut">Zoomez sur la zone voulue, ou autorisez la position pour chercher autour de vous.</p>';return}c=L.latLng(h.lat,h.lon);fly(c,14)}
const r=z<14?1500:Math.round(Math.min(5000,Math.max(500,map.getBounds().getNorthEast().distanceTo(c)*.9)));
const q=`[out:json][timeout:25];nwr[${s[2]}](around:${r},${c.lat},${c.lng});out center 100;`;let j=null;
for(const u of OV){try{const rs=await fetch(u,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'data='+encodeURIComponent(q)});if(rs.ok){j=await rs.json();break}}catch(e){}}
if(!j){$('#sl').innerHTML='<p class="mut">Service momentanément indisponible, réessayez dans un instant.</p>';return}
const L2=j.elements.map(x=>({lat:x.lat??x.center?.lat,lon:x.lon??x.center?.lon,x:x.tags,name:x.tags?.name||s[1].replace(/s$/,''),sub:x.tags?.['addr:street']||''})).filter(x=>x.lat).map(x=>({...x,d:c.distanceTo([x.lat,x.lon])})).sort((a,b)=>a.d-b.d);
const F=$('#onlyOpen').checked?L2.filter(x=>ost(x.x?.opening_hours)?.open):L2;
F.forEach(x=>L.marker([x.lat,x.lon],{icon:L.divIcon({className:'',html:`<div class="em">${s[0]}</div>`,iconSize:[26,26]})}).on('click',()=>showPlace(x)).addTo(sg));
$('#sl').innerHTML=`<h3>${s[0]} ${s[1]}</h3><p class="mut">${F.length} résultat${F.length>1?'s':''} autour de ${c.distanceTo(map.getCenter())<50?'ce point':'vous'}</p>`+(F.length?F.slice(0,40).map((x,i)=>`<button class="item" data-i="${i}"><b>${esc(x.name)}</b><small>${fd(x.d)}${ob(x)}${x.sub?' · '+esc(x.sub):''}</small></button>`).join(''):'<p class="mut">Rien trouvé ici.</p>');
$('#sl').onclick=ev=>{const k=ev.target.closest('.item');k&&showPlace(F[k.dataset.i])};
if(F.length)map.fitBounds(L.latLngBounds(F.slice(0,40).map(x=>[x.lat,x.lon]).concat([[c.lat,c.lng]])),{...pad(),maxZoom:17})}

/* Itinéraires */
const M={car:['🚗','routed-car','#1a73e8','Voiture'],bike:['🚲','routed-bike','#16a34a','Vélo'],foot:['🚶','routed-foot','#2563eb','Marche'],transit:['🚆',null,'#7c3aed','Transport']};
let res={},mode='car',rg=L.layerGroup().addTo(map);
function setPt(k,p,auto=1){rt[k]=p;$(k==='a'?'#ra':'#rb').value=p.name;if(auto&&rt.a&&rt.b)calc()}
ac($('#ra'),$('#rac'),p=>setPt('a',p));ac($('#rb'),$('#rbc'),p=>setPt('b',p));
$('#ga').onclick=()=>locate(m=>setPt('a',m));
$('#pa').onclick=()=>{pick='a';toast('Touchez la carte pour le départ');sheet('min')};
$('#pb').onclick=()=>{pick='b';toast("Touchez la carte pour l'arrivée");sheet('min')};
$('#sw').onclick=()=>{[rt.a,rt.b]=[rt.b,rt.a];$('#ra').value=rt.a?.name||'';$('#rb').value=rt.b?.name||'';rt.a&&rt.b&&calc()};
$('#go').onclick=()=>calc(1);
const dec=(s,p=6)=>{let i=0,la=0,lo=0,o=[],f=10**p;while(i<s.length){for(let k=0;k<2;k++){let b,sh=0,r=0;do{b=s.charCodeAt(i++)-63;r|=(b&31)<<sh;sh+=5}while(b>=32);const d=r&1?~(r>>1):r>>1;k?lo+=d:la+=d}o.push([la/f,lo/f])}return o};
let cid=0,tErr='';
const here=()=>new Promise(r=>navigator.geolocation?navigator.geolocation.getCurrentPosition(q=>r({lat:q.coords.latitude,lon:q.coords.longitude,name:'Ma position'}),()=>r(null),{timeout:8000,enableHighAccuracy:true}):r(null));
async function resolve(k){const v=$(k==='a'?'#ra':'#rb').value.trim();if(!v||(rt[k]&&rt[k].name===v))return;try{const r=await(await fetch(NOM+'/search?format=jsonv2&limit=1&accept-language=fr&q='+encodeURIComponent(v))).json();if(r[0])rt[k]={lat:+r[0].lat,lon:+r[0].lon,name:v,sub:r[0].display_name};else rt[k]=null}catch(e){}}

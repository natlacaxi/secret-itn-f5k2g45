function showPlace(p,fromSearch){pm&&map.removeLayer(pm);cur=p;pm=L.marker([p.lat,p.lon],{icon:pin()}).addTo(map);fly([p.lat,p.lon],Math.max(map.getZoom(),15));
if(fromSearch){S.hist=[p,...S.hist.filter(h=>h.name!==p.name)].slice(0,8);save();renderSaved()}
tab('explore');const e=$('#place'),isF=S.fav.some(f=>f.lat===p.lat&&f.lon===p.lon);e.hidden=false;
e.innerHTML=`<h3>${esc(p.name)}</h3><p class="mut">${esc(p.sub||p.lat.toFixed(5)+', '+p.lon.toFixed(5))}</p>${xtra(p)}<p class="mut" id="wx"></p><div class="row" style="margin-top:8px"><button class="pri" id="pTo">Y aller</button><button id="pFrom">Partir d'ici</button><button id="pFav" aria-label="Favori">${isF?'★':'☆'}</button><button id="pSh">Partager</button><button id="pDep">🚉 Horaires</button><button id="pCp">Copier coord.</button><button id="pHome" aria-label="Définir comme domicile">🏠</button><button id="pWork" aria-label="Définir comme travail">💼</button></div><div id="dep"></div><div id="air"></div>`;
$('#pTo').onclick=()=>{tab('route');setPt('b',p,0);if(!rt.a)locate(m=>{setPt('a',m,0);calc()});else calc()};
$('#pFrom').onclick=()=>{setPt('a',p);tab('route')};
$('#pFav').onclick=()=>openSave(p);
$('#pSh').onclick=()=>share(location.origin+location.pathname+`#p=${p.lat.toFixed(5)},${p.lon.toFixed(5)}`);$('#pHome').onclick=()=>setHW('home',p);$('#pWork').onclick=()=>setHW('work',p);$('#pCp').onclick=()=>{navigator.clipboard?.writeText(`${p.lat.toFixed(6)}, ${p.lon.toFixed(6)}`);toast('Coordonnées copiées')};$('#pDep').onclick=()=>openTransit(p);wx(p);air(p)}
async function share(u){try{if(navigator.share)return await navigator.share({title:'TalcoMap',url:u});await navigator.clipboard.writeText(u);toast('Lien copié')}catch(e){}}
ac($('#q'),$('#qr'),p=>{$('#q').value='';showPlace(p,true)});
map.on('click',async e=>{const ll=e.latlng;if(pick){const k=pick;pick=null;setPt(k,await rev(ll));sheet('mid');return}if(meas){addM(ll);return}if(!$('#t-route').hidden)return;showPlace(await rev(ll))});

/* Position */
let mc;function locate(cb){if(!navigator.geolocation)return toast('Géolocalisation non supportée');navigator.geolocation.getCurrentPosition(p=>{const ll=[p.coords.latitude,p.coords.longitude];mc&&map.removeLayer(mc);mc=L.layerGroup([L.circle(ll,{radius:p.coords.accuracy,weight:1,color:'#2563eb',fillOpacity:.1}),L.marker(ll,{icon:L.divIcon({className:'me',html:'<i></i>',iconSize:[18,18]})})]).addTo(map);if(cb)cb({lat:ll[0],lon:ll[1],name:'Ma position'});else map.flyTo(ll,16)},()=>toast('Position refusée ou indisponible'),{enableHighAccuracy:true,timeout:10000})}
$('#loc').onclick=()=>locate();

/* Services (Overpass) */
const SV=[['🍽️','Restaurants','amenity=restaurant'],['☕','Cafés','amenity=cafe'],['🥖','Boulangeries','shop=bakery'],['🛒','Supermarchés','shop=supermarket'],['💊','Pharmacies','amenity=pharmacy'],['🏥','Hôpitaux','amenity=hospital'],['⛽','Carburant','amenity=fuel'],['🔌','Recharge VE','amenity=charging_station'],['🅿️','Parkings','amenity=parking'],['🏧','Distributeurs','amenity=atm'],['🏨','Hôtels','tourism=hotel'],['🚻','Toilettes','amenity=toilets'],['🚉','Gares','railway=station'],['🚲','Vélos partagés','amenity=bicycle_rental'],['🌳','Parcs','leisure=park'],['🏛️','Musées','tourism=museum'],['🍺','Bars','amenity=bar'],['🍔','Fast-food','amenity=fast_food'],['🎬','Cinémas','amenity=cinema'],['🛫','Aéroports','aeroway=aerodrome'],['🚌','Arrêts de bus','highway=bus_stop'],['🚇','Métro','station=subway'],['🏋️','Salles de sport','leisure=fitness_centre'],['🛍️','Supérettes','shop=convenience']];
$('#chips').innerHTML=SV.map((s,i)=>`<button data-i="${i}">${s[0]} ${s[1]}</button>`).join('');
const sg=L.layerGroup().addTo(map);
const OV=['https://overpass-api.de/api/interpreter','https://overpass.kumi.systems/api/interpreter','https://overpass.private.coffee/api/interpreter'];
$('#chips').onclick=e=>{const b=e.target.closest('button');if(!b)return;$$('#chips button').forEach(x=>x.classList.toggle('on',x===b));runSv(SV[b.dataset.i])};

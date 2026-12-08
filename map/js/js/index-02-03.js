const hm=i=>new Date(i).toLocaleTimeString('fr',{hour:'2-digit',minute:'2-digit'});
let tt;const toast=t=>{const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),3200)};
const theme=()=>document.documentElement.dataset.theme=S.theme;theme();

/* Carte */
const map=L.map('map',{zoomControl:false,attributionControl:false}).setView([46.6,2.4],6);
L.control.attribution({position:'topright',prefix:false}).addTo(map);
L.control.scale({imperial:true,position:'bottomright'}).addTo(map);
const B={osm:['https://tile.openstreetmap.org/{z}/{x}/{y}.png','© OpenStreetMap',19],voyager:['https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png','© OpenStreetMap, © CARTO',20,'abcd'],light:['https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png','© OpenStreetMap, © CARTO',20,'abcd'],cyclo:['https://{s}.tile-cyclosm.openstreetmap.fr/cyclosm/{z}/{x}/{y}.png','© OpenStreetMap, CyclOSM',20],topo:['https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png','© OpenStreetMap, SRTM, OpenTopoMap',17],etopo:['https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}','Cartes © Esri',19],street:['https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}','Cartes © Esri',19],sat:['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}','Imagerie © Esri',19],dark:['https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png','© OpenStreetMap, © CARTO',20,'abcd']};

function show(m){mode=m;$$('#cards button').forEach(b=>b.classList.toggle('on',b.dataset.m===m));rg.clearLayers();ab(rt.a,'A');ab(rt.b,'B');const D=$('#det');
if(m==='transit'){D.innerHTML=res.transit.map((it,i)=>`<button class="item" data-i="${i}" style="margin-bottom:6px"><b>${hm(it.startTime)} → ${hm(it.endTime)}</b> · ${fdur(it.duration)} · ${it.transfers} corresp.<br>${it.legs.map(l=>l.mode==='WALK'?'🚶':`<span class="leg" style="${l.routeColor?'background:#'+esc(l.routeColor):''}">${te(l.mode)} ${esc(l.displayName||l.routeShortName||'')}</span>`).join('')}</button>`).join('');D.onclick=e=>{const b=e.target.closest('button');b&&drawT(res.transit[b.dataset.i])};drawT(res.transit[0]);return}
const r=res[m],km=r.distance/1000;line(r.geometry.coordinates.map(c=>[c[1],c[0]]),M[m][2]);map.fitBounds(L.latLngBounds(r.geometry.coordinates.map(c=>[c[1],c[0]])),pad());
const est=m==='car'?`⛽ ≈ ${(km*S.cons/100*S.price).toFixed(2)} € · CO₂ ≈ ${(km*.12).toFixed(1)} kg`:m==='bike'?`🔥 ≈ ${Math.round(km*30)} kcal · 0 CO₂`:`🔥 ≈ ${Math.round(km*55)} kcal · 0 CO₂`;
const arr=new Date(Date.now()+r.duration*1000);
D.innerHTML=stats(m,r,arr)+r.legs[0].steps.map((s,i)=>`<div class="step" data-i="${i}"><i>${s.maneuver.type==='arrive'?'🏁':ARW[s.maneuver.modifier]||'⬆'}</i><span>${stepTxt(s)}</span><small class="mut">${fd(s.distance)}</small></div>`).join('');
D.onclick=e=>{const s=e.target.closest('.step');if(s){const c=r.legs[0].steps[s.dataset.i].maneuver.location;map.flyTo([c[1],c[0]],17);if(innerWidth<820)sheet('min')}};
$('#shR').onclick=()=>share(location.origin+location.pathname+`#r=${rt.a.lat.toFixed(5)},${rt.a.lon.toFixed(5)},${rt.b.lat.toFixed(5)},${rt.b.lon.toFixed(5)}&m=${m}`);extras(m,r)}
function drawT(it){rg.clearLayers();ab(rt.a,'A');ab(rt.b,'B');let all=[];it.legs.forEach(l=>{const ll=l.legGeometry?dec(l.legGeometry.points,l.legGeometry.precision??6):[];all=all.concat(ll);ll.length&&line(ll,l.mode==='WALK'?'#2563eb':(l.routeColor?'#'+l.routeColor:M.transit[2]),l.mode==='WALK'?'1 10':null)});all.length&&map.fitBounds(L.latLngBounds(all),pad());
let h=$('#legs');h||($('#det').insertAdjacentHTML('beforeend','<div id="legs"></div>'),h=$('#legs'));h.innerHTML='<hr>'+tsum(it)+it.legs.map(l=>`<div class="step"><i>${te(l.mode)}</i><span>${l.mode==='WALK'?'Marcher':esc((l.displayName||l.routeShortName||'')+' '+(l.headsign?'→ '+l.headsign:''))}<small class="mut" style="display:block">${hm(l.startTime)} ${esc(l.from.name||'')} → ${hm(l.endTime)} ${esc(l.to.name||'')}</small></span><small class="mut">${fdur(l.duration)}</small></div>`).join('')}

/* Favoris / réglages */


$('#t-saved').onclick=e=>{const d=e.target.closest('[data-d]');if(d){const t=d.dataset.d[0],i=+d.dataset.d.slice(1);(t==='f'?S.fav:S.hist).splice(i,1);save();return renderSaved()}const b=e.target.closest('.item[data-t]');b&&showPlace((b.dataset.t==='f'?S.fav:S.hist)[b.dataset.i])};
$('#s-theme').value=S.theme;$('#s-base').value=S.base;$('#s-unit').value=S.unit;$('#s-cons').value=S.cons;$('#s-price').value=S.price;$$('[data-o]').forEach(c=>c.checked=S.ov.includes(c.dataset.o));
$('#s-theme').onchange=e=>{S.theme=e.target.value;theme();setBase(S.base);save()};matchMedia('(prefers-color-scheme:dark)').addEventListener?.('change',()=>setBase(S.base));$('#s-base').onchange=e=>{forceOsm=0;S.base=e.target.value;setBase(S.base);save()};$('#s-unit').onchange=e=>{S.unit=e.target.value;save()};

async function limAt(ll){if(nmode!=='car'||Date.now()-lastLim<25000)return;lastLim=Date.now();try{const j=await(await fetch(OV[0],{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'data='+encodeURIComponent(`[out:json][timeout:8];way(around:18,${ll.lat},${ll.lng})[highway][maxspeed];out tags 3;`)})).json(),t=j.elements?.[0]?.tags?.maxspeed;let v=parseInt(t);if(isNaN(v))v=/urban/.test(t||'')?50:/rural/.test(t||'')?80:/motorway/.test(t||'')?130:0;nlim=v;$('#nlim').hidden=!v;$('#nlv').textContent=v||''}catch(e){}}
function navTick(q){if(!nr)return;const ll=L.latLng(q.coords.latitude,q.coords.longitude),st=nr.legs[0].steps,loc=i=>L.latLng(st[i].maneuver.location[1],st[i].maneuver.location[0]),v=q.coords.speed||0;nll=ll;
if(v>1.2&&q.coords.heading!=null&&!isNaN(q.coords.heading))nhd=q.coords.heading;else if(nlast&&ll.distanceTo(nlast)>6)nhd=bearing(nlast,ll);if(!nlast||ll.distanceTo(nlast)>6)nlast=ll;
if(!cm)cm=L.marker(ll,{icon:carIcon(),zIndexOffset:1000,interactive:false}).addTo(map);cm.setLatLng(ll);const ce=cm.getElement()?.firstChild;ce&&(ce.style.transform=`rotate(${nhd}deg)`);
const lim=nmode==='car'?70:45;let bi=nidx,bd=1e9;for(let i=Math.max(0,nidx-5);i<Math.min(nco.length,nidx+300);i++){const d=ll.distanceTo(nco[i]);if(d<bd){bd=d;bi=i}}
if(bd>lim){bd=1e9;for(let i=0;i<nco.length;i++){const d=ll.distanceTo(nco[i]);if(d<bd){bd=d;bi=i}}}
if(bd>lim&&Date.now()-lastRe>15000){lastRe=Date.now();reroute(ll);return}
nidx=bi;drawNav();warnRep(ll);
if(!nfree){const z=nmode==='car'?(v>20?16:17):18,r=nhd*Math.PI/180,d=innerHeight*.2;map.setView(map.unproject(map.project(ll,z).add([d*Math.sin(r),-d*Math.cos(r)]),z),z,{animate:!nfirst,duration:.8,easeLinearity:1});nfirst=0;
const dl=((nhd-rot)%360+540)%360-180;rot+=dl;const m=$('#map');m.style.transform=`rotate(${-rot}deg)`;m.style.setProperty('--hd',rot+'deg')}
while(nc+1<st.length-1&&ll.distanceTo(loc(nc+1))<25)nc++;
const nx=st[nc+1]||st[st.length-1],d=ll.distanceTo(loc(Math.min(nc+1,st.length-1))),txt=plain(stepTxt(nx)),ic=s=>s.maneuver.type==='arrive'?'🏁':/roundabout|rotary/.test(s.maneuver.type)?'⟳':ARW[s.maneuver.modifier]||'⬆';
$('#nta').textContent=ic(nx);$('#nti').innerHTML=`<b>${fd(d)}</b>${esc(txt)}`;const n2=st[nc+2];$('#ntn').textContent=n2&&nx.maneuver.type!=='arrive'?`Puis ${ic(n2)} ${plain(stepTxt(n2))}`:'';
let rem=d;for(let j=nc+1;j<st.length;j++)rem+=st[j].distance;const sp=nr.distance/nr.duration;
$('#neta').textContent=hm(Date.now()+rem/sp*1000);$('#nrt').textContent=fdur(rem/sp);$('#nrd').textContent=fd(rem);
const kmh=Math.round(v*3.6);$('#nsv').textContent=kmh;$('#nspd').classList.toggle('over',nlim>0&&kmh>nlim+3);
if(v>1)limAt(ll);
const far=nmode==='car'?400:100,k=nc+'-';if(d<far&&d>=60&&!spk[k+'a']){spk[k+'a']=1;say(`Dans ${sd(d)}, ${txt}`)}if(d<60&&!spk[k+'b']){spk[k+'b']=1;say(txt)}
if(nx.maneuver.type==='arrive'&&d<30){say('Vous êtes arrivé');toast('🏁 Arrivée');navStop()}}
$('#nvx').onclick=()=>{navStop();toast('Guidage arrêté')};
$('#nvv').onclick=()=>{mute=!mute;$('#nvv').textContent=mute?'🔇':'🔊'};
$('#nfr').onclick=()=>{nfree=!nfree;mapRot(!nfree);$('#nfr').textContent=nfree?'◎':'🔓';toast(nfree?'Vue libre : touchez ◎ pour recentrer':'Vue guidage');if(!nfree)nfirst=1};
document.addEventListener('visibilitychange',()=>{if(nr&&!document.hidden)try{navigator.wakeLock?.request('screen').then(w=>wl=w).catch(()=>{})}catch(e){}});
const RT=[['👮','Police','police',2],['🎫','Contrôleurs','controleur',2],['💥','Accident','accident',3],['⚠️','Danger','danger',6],['🚧','Travaux','travaux',12],['🚗','Bouchon','bouchon',1],['📸','Radar','radar',24]];
let RPC=[],cfg={police:true},lastRep=0,warned={};const rl=L.layerGroup().addTo(map);
const rt_=t=>RT.find(x=>x[2]===t),polT=t=>t==='police'||t==='controleur'||t==='radar';
const repOK=r=>{const d=rt_(r.type);if(!d||!r.t)return false;if(Date.now()-r.t>d[3]*36e5)return false;if(cfg.police===false&&polT(r.type))return false;return Object.values(r.v||{}).filter(x=>x===-1).length<2};

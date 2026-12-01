function renderSaved(){const row=(p,i,t)=>`<div class="fld"><button class="item" data-t="${t}" data-i="${i}" style="flex:1"><b>${esc(p.name)}</b><small>${esc(p.sub||'')}</small></button><button data-d="${t}${i}" aria-label="Supprimer">✕</button></div>`;
$('#fav').innerHTML='<h3>★ Favoris</h3>'+(S.fav.map((p,i)=>row(p,i,'f')).join('')||'<p class="mut">Touchez ☆ sur un lieu pour l\'enregistrer ici.</p>');
$('#hist').innerHTML='<h3>Récents</h3>'+(S.hist.map((p,i)=>row(p,i,'h')).join('')||'<p class="mut">Vos recherches apparaîtront ici.</p>')}
function hw(){$('#hw').innerHTML=['home','work'].map(k=>`<button data-k="${k}">${k==='home'?'🏠 Domicile':'💼 Travail'}${S[k]?'':' ＋'}</button>`).join('')}
function drawRep(){rl.clearLayers();RPC.filter(repOK).forEach(r=>{const d=rt_(r.type),vs=Object.values(r.v||{}),up=vs.filter(x=>x===1).length,dn=vs.filter(x=>x===-1).length;
L.marker([r.lat,r.lon],{icon:L.divIcon({className:'',html:`<div class="em">${d[0]}</div>`,iconSize:[26,26]})}).bindPopup(`<b>${d[1]}</b><br>par ${esc(r.pseudo||'?')} · il y a ${Math.max(1,Math.round((Date.now()-r.t)/60000))} min<br><button data-rv="${r.id}|1">👍 Toujours là (${up})</button><button data-rv="${r.id}|-1">👎 Plus là (${dn})</button>${typeof me!=='undefined'&&me&&(me.admin||me.uid===r.uid)?`<button data-rd="${r.id}">🗑 Supprimer</button>`:''}`).addTo(rl)})}
async function fbStart(){if(FB||fbBusy)return;fbBusy=1;try{const B='https://www.gstatic.com/firebasejs/10.14.1/',[a,au,db]=await Promise.all([import(B+'firebase-app.js'),import(B+'firebase-auth.js'),import(B+'firebase-database.js')]),app=a.initializeApp(FBC);
FB={a,au,db,app,auth:au.getAuth(app),rdb:db.getDatabase(app)};au.onAuthStateChanged(FB.auth,onUser);
db.onValue(db.query(rf('reports'),db.orderByChild('t'),db.startAt(Date.now()-864e5)),sn=>{RPC=[];sn.forEach(c=>{const v=c.val();v&&v.type&&v.lat&&RPC.push({id:c.key,...v})});drawRep()},()=>{});
db.onValue(rf('config/policeAlerts'),sn=>{cfg.police=sn.val()!==false;drawRep()},()=>{});anOn()}catch(e){toast('Comptes et signalements indisponibles (réseau)')}fbBusy=0}
async function anOn(){let c={};try{c=JSON.parse(localStorage.getItem('talcomap-consent')||'{}')}catch(e){}if(!FB)return;try{if(c.an){if(!FB.an){FB.an=await import('https://www.gstatic.com/firebasejs/10.14.1/firebase-analytics.js');FB.ai=FB.an.getAnalytics(FB.app)}FB.an.setAnalyticsCollectionEnabled(FB.ai,true)}else if(FB.an)FB.an.setAnalyticsCollectionEnabled(FB.ai,false)}catch(e){}}
async function onUser(u){if(!u){me=null;uiAcc();post({type:'talco-hello',email:null,v:'3'});return}
post({type:'talco-hello',email:u.email,v:'3'});
try{const b=await FB.db.get(rf('banned/'+u.uid));if(b.exists()){await FB.au.signOut(FB.auth);toast('Ce compte a été suspendu par un administrateur.');me=null;uiAcc();return}}catch(e){}
let ps='Membre',ad=false;try{ps=(await FB.db.get(rf('users/'+u.uid+'/pseudo'))).val()||'Membre'}catch(e){}try{ad=(await FB.db.get(rf('admins/'+u.uid))).exists()}catch(e){}
me={uid:u.uid,pseudo:ps,admin:ad};uiAcc();await loadCloud();cleanOld();drawRep();post({type:'talco-ready'})}
function uiAcc(){const b=$('#acb');b.classList.toggle('on',!!me);b.textContent=me?me.pseudo[0].toUpperCase():'👤';if(!$('#accm').hidden)renderAcc()}
async function loadCloud(){try{const sn=await FB.db.get(rf('saved/'+me.uid));if(sn.exists()){const c=sn.val(),f=arr(c.fav),t=arr(c.trips);S.home=c.home||S.home;S.work=c.work||S.work;S.fav=[...f,...S.fav.filter(x=>!f.some(y=>y.lat===x.lat&&y.lon===x.lon))];S.trips=[...t,...S.trips.filter(x=>!t.some(y=>y.t===x.t))].slice(0,30)}
try{localStorage.setItem('talcomap',JSON.stringify(S))}catch(e){}cloudPush();renderSaved();hw()}catch(e){}}
function cloudPush(){clearTimeout(cpT);cpT=setTimeout(()=>{if(!me||!FB)return;FB.db.set(rf('saved/'+me.uid),JSON.parse(JSON.stringify({home:S.home||null,work:S.work||null,fav:S.fav,trips:S.trips,u:Date.now()}))).catch(()=>{})},800)}

async function cleanOld(){try{const old=Date.now()-864e5,q=me.admin?FB.db.query(rf('reports'),FB.db.orderByChild('t'),FB.db.endAt(old)):FB.db.query(rf('reports'),FB.db.orderByChild('uid'),FB.db.equalTo(me.uid)),sn=await FB.db.get(q);sn.forEach(c=>{if((c.val().t||0)<old)FB.db.remove(rf('reports/'+c.key)).catch(()=>{})})}catch(e){}}
function renderAcc(){const b=$('#acbody');if(!me){$('#act').textContent='Compte';b.innerHTML='<p class="mut">Session en cours d\'ouverture…</p>';return}
$('#act').textContent='Mon compte';b.innerHTML=`<p>Connecté : <b>${esc(me.pseudo)}</b>${me.admin?' · 🛡 administrateur':''}</p><p class="mut">Vos favoris, domicile, travail et trajets sont synchronisés.</p><div class="row"><button id="aout">Se déconnecter</button><button id="aexp">Exporter mes données</button><button id="adel" style="color:#d93025">Supprimer mon compte</button></div>`+(me.admin?`<h3>🛡 Administration</h3><label class="ck"><input type="checkbox" id="ad-pol" ${cfg.police!==false?'checked':''}> Alertes police, contrôleurs et radars actives</label><div id="adl"><div class="load"></div></div>`:'');me.admin&&adminList()}
async function adminList(){const el=$('#adl');try{const[u,b]=await Promise.all([FB.db.get(rf('users')),FB.db.get(rf('banned'))]),bn=b.val()||{},us=u.val()||{};
el.innerHTML=Object.entries(us).map(([id,x])=>{const adm=ADM.includes((x.pseudo||'').toLowerCase());return`<div class="step" style="cursor:default"><span><b>${esc(x.pseudo)}</b>${bn[id]?' · 🚫 suspendu':''}</span>${adm?'<small class="mut">admin</small>':`<button data-ab="${id}">${bn[id]?'Rétablir':'Bannir'}</button><button data-ad="${id}" style="color:#d93025">Supprimer</button>`}</div>`}).join('')||'<p class="mut">Aucun utilisateur.</p>'}catch(e){el.innerHTML='<p class="mut">Accès refusé ou réseau indisponible.</p>'}}

/* Cette appli ne s'ouvre que dans le login commun (https://natlacaxi.github.io/itnb/carte/). */
const PARENT='https://natlacaxi.github.io';
(function(){let ok=window.parent!==window;try{const ao=location.ancestorOrigins;if(ok&&ao&&ao.length)ok=ao[0]===PARENT}catch(e){}
if(!ok){location.replace(PARENT+'/itnb/carte/');throw new Error('hors cadre')}})();
const post=m=>{try{parent.postMessage(m,PARENT)}catch(e){}};
addEventListener('error',e=>post({type:'talco-error',message:String(e.message||'erreur')}));
addEventListener('unhandledrejection',e=>post({type:'talco-error',message:String((e.reason&&(e.reason.message||e.reason.code))||e.reason||'erreur')}));
addEventListener('message',async e=>{if(e.origin!==PARENT||e.source!==parent)return;const m=e.data||{};
if((m.type==='talco-login'||m.type==='exchange-login')&&typeof m.email==='string'&&typeof m.password==='string'){
try{if(!FB)await fbStart();const a=FB.auth;if(a.currentUser&&a.currentUser.email!==m.email)await FB.au.signOut(a);if(!a.currentUser)await FB.au.signInWithEmailAndPassword(a,m.email,m.password)}
catch(x){post({type:'talco-login-error',code:x&&x.code,message:x&&x.message})}}
else if(m.type==='talco-install-ready'){dp={prompt:()=>post({type:'talco-install'}),userChoice:Promise.resolve({})};$('#inst').hidden=false}
else if(m.type==='talco-installed'){dp=null;$('#inst').hidden=true}});
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let S={fav:[],hist:[],theme:'auto',unit:'km',base:'osm',ov:[],cons:6.5,price:1.85};
try{Object.assign(S,JSON.parse(localStorage.getItem('talcomap')||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem('talcomap',JSON.stringify(S))}catch(e){}if(typeof cloudPush==='function')cloudPush()};
const NOM='https://nominatim.openstreetmap.org';
const fd=m=>S.unit==='mi'?(m/1609.34).toFixed(1)+' mi':m<1000?Math.round(m)+' m':(m/1000).toFixed(m<10000?1:0)+' km';
const fdur=s=>{const m=Math.max(1,Math.round(s/60));return m<60?m+' min':Math.floor(m/60)+' h '+String(m%60).padStart(2,'0')};

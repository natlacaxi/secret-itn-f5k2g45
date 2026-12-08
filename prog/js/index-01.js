function side(on){P.side=on;document.body.classList.toggle('side',on);saveP()}

const $=s=>document.querySelector(s);
const main=$('#main'),code=$('#code'),gut=$('#gut'),out=$('#out');
const WS='talcoprog:ws',PK='talcoprog:prefs';
const uid=()=>Math.random().toString(36).slice(2,9);
const typeOf=n=>/\.css$/i.test(n)?'css':/\.js$/i.test(n)?'js':/\.py$/i.test(n)?'py':/\.(cpp|cc|cxx)$/i.test(n)?'cpp':/\.kt$/i.test(n)?'kt':/\.jsx$/i.test(n)?'jsx':'html';
const h=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function store(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function load(k){try{return localStorage.getItem(k)}catch(e){return null}}
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('on'),2200)}
function newFolder(name){return{id:uid(),name,open:true,files:[{id:uid(),name:'index.html',content:TPL.html},{id:uid(),name:'style.css',content:TPL.css},{id:uid(),name:'script.js',content:TPL.js}]}}
function newReact(name){return{id:uid(),name,open:true,files:[{id:uid(),name:'index.html',content:TPL.rhtml},{id:uid(),name:'App.jsx',content:TPL.jsx}]}}
function resetAll(){
 if(!confirm('Tout réinitialiser ? Tous vos dossiers et fichiers seront supprimés (pensez à exporter avant).'))return;
 const f=newFolder('Mon premier projet');ws={folders:[f],cur:{f:f.id,i:f.files[0].id}};
 for(const k in outs)delete outs[k];
 openFile(f.id,f.files[0].id);toast('Tout a été réinitialisé');
}
// ---- État
let ws=null;
try{const d=JSON.parse(load(WS)||'null');if(d&&Array.isArray(d.folders)&&d.folders.length)ws=d}catch(e){}
if(!ws){const f=newFolder('Mon premier projet');ws={folders:[f],cur:{f:f.id,i:f.files[0].id}}}
const old=load('talcoprog:code');if(old&&!load(WS)){ws.folders[0].files[0].content=old}
let P={view:'split',dir:'row',split:50,side:innerWidth>720,tab:'files',lvl:-1,q:''};
try{Object.assign(P,JSON.parse(load(PK)||'{}'))}catch(e){}
P.q='';
const saveP=()=>store(PK,JSON.stringify(P));
const persist=()=>store(WS,JSON.stringify(ws));
const cf=()=>ws.folders.find(x=>x.id===ws.cur.f)||(ws.cur.f=ws.folders[0].id,ws.folders[0]);
const cfile=()=>cf().files.find(x=>x.id===ws.cur.i)||(ws.cur.i=cf().files[0].id,cf().files[0]);
// ---- Assemblage de la page
const RL='<script crossorigin src="https://cdn.jsdelivr.net/npm/react@18.3.1/umd/react.development.js"><\/script>\n<script crossorigin src="https://cdn.jsdelivr.net/npm/react-dom@18.3.1/umd/react-dom.development.js"><\/script>\n<script src="https://cdn.jsdelivr.net/npm/@babel/standalone@7.26.4/babel.min.js"><\/script>\n';
const ERRJS='<script>addEventListener("error",function(e){var d=document.getElementById("__e");if(!d){d=document.createElement("pre");d.id="__e";d.style.cssText="position:fixed;left:0;right:0;bottom:0;margin:0;padding:10px;background:#7f1d1d;color:#fff;font:12px/1.4 monospace;white-space:pre-wrap;z-index:99999";(document.body||document.documentElement).appendChild(d)}d.textContent="Erreur : "+e.message+(e.lineno?" (ligne "+e.lineno+")":"")});<\/script>\n';

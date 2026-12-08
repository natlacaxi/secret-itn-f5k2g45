function build(f,pv){
 const hs=f.files.filter(x=>typeOf(x.name)==='html');
 const m=hs.find(x=>x.name==='index.html')||hs[0];
 if(!m)return '<body style="font-family:system-ui;padding:2rem">Ajoutez un fichier .html dans ce dossier.</body>';
 let o=m.content,xc='',xj='',jx=false;
 const sj=c=>'<script>\n'+c.replace(/<\/script/gi,'<\\/script')+'\n<\/script>';
 f.files.forEach(x=>{
  const t=typeOf(x.name);if(t!=='css'&&t!=='js'&&t!=='jsx')return;
  const n=esc(x.name);
  const re=t==='css'?new RegExp('<link[^>]*href=["\']\\.?\\/?'+n+'["\'][^>]*>','i'):new RegExp('<script[^>]*src=["\']\\.?\\/?'+n+'["\'][^>]*>\\s*<\\/script>','i');
  const rep=t==='css'?'<style>\n'+x.content+'\n</style>':t==='jsx'?(jx=true,'<script type="text/babel" data-presets="react">\n'+x.content.replace(/<\/script/gi,'<\\/script')+'\n<\/script>'):sj(x.content);
  if(re.test(o))o=o.replace(re,()=>rep);else if(t==='css')xc+=rep+'\n';else xj+=rep+'\n';
 });
 if((jx||/type=["']text\/babel/i.test(o))&&!/react(\.development|\.production|@)/.test(o))xc=RL+xc;
 if(jx&&!/id=["']root["']/.test(o))o=/<body[^>]*>/i.test(o)?o.replace(/<body[^>]*>/i,z=>z+'\n<div id="root"></div>'):'<div id="root"></div>\n'+o;
 if(pv)xc=ERRJS+xc;
 if(xc)o=/<\/head>/i.test(o)?o.replace(/<\/head>/i,()=>xc+'</head>'):xc+o;
 if(xj)o=/<\/body>/i.test(o)?o.replace(/<\/body>/i,()=>xj+'</body>'):o+xj;
 return o;
}
let timer;
const PROG={py:'Python',cpp:'C++',kt:'Kotlin'};
const isProg=n=>typeOf(n) in PROG;
const outs={};let job=null,pyw=null;
const consoleDoc=(t,o)=>'<!doctype html><meta charset=utf-8><link rel="stylesheet" href="css/index-04.css"><div class=h>'+h(t)+' · '+h(o.state)+'</div>'+o.segs.map(x=>'<span class='+x.c+'>'+h(x.m)+'</span>').join('');
function showCons(f){const o=outs[f.id]||(outs[f.id]={segs:[],state:'Appuyez sur Exécuter (Ctrl+Entrée)'});out.srcdoc=consoleDoc(PROG[typeOf(f.name)]+' – '+f.name,o);$('#st3').textContent=job?'En cours…':'Prêt'}
function run(){const f=cfile();if(isProg(f.name))showCons(f);else{out.srcdoc=build(cf(),true);$('#st3').textContent='Exécuté'}}
const RUN_I='<svg viewBox="0 0 24 24"><path d="M6 4l14 8-14 8z"/></svg><span class="t">Exécuter</span>',STOP_I='<svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2"/></svg><span class="t">Arrêter</span>';
const setRunBtn=on=>{$('#runb').innerHTML=on?STOP_I:RUN_I};
const PYW=[
"importScripts('https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js');",
"let py;",
"onmessage=async e=>{",
" try{",
"  if(!py){postMessage({t:'st',m:'Chargement de Python (première fois : quelques secondes)…'});py=await loadPyodide();py.setStdout({batched:s=>postMessage({t:'o',m:s})});py.setStderr({batched:s=>postMessage({t:'e',m:s})})}",
"  const L=e.data.lines.slice();py.setStdin({stdin:()=>L.length?L.shift():undefined});",
"  await py.loadPackagesFromImports(e.data.code);",
"  await py.runPythonAsync(e.data.code,{globals:py.globals.get('dict')()});",
" }catch(err){postMessage({t:'e',m:String(err.message||err)})}",
" postMessage({t:'d'});",
"};"].join('\n');
function runPy(code,lines,add){
 return new Promise(res=>{
  if(!pyw)pyw=new Worker(URL.createObjectURL(new Blob([PYW],{type:'text/javascript'})));
  pyw.onmessage=e=>{const d=e.data;if(d.t==='o')add('o',d.m+'\n');else if(d.t==='e')add('e',d.m+'\n');else if(d.t==='st')add('s',d.m+'\n');else if(d.t==='d')res()};
  pyw.onerror=e=>{add('e','Impossible de charger Python : '+(e.message||'vérifiez la connexion internet')+'\n');pyw=null;res()};
  pyw.postMessage({code,lines});
 });
}

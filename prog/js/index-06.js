function insertSnippet(n){
 const s=LIB[n],F=cf();
 if(typeOf(cfile().name)!==s.t){
  let g=F.files.find(x=>typeOf(x.name)===s.t);
  if(!g){g={id:uid(),name:{html:'index.html',css:'style.css',js:'script.js',jsx:'App.jsx',py:'main.py',cpp:'main.cpp',kt:'main.kt'}[s.t],content:''};F.files.push(g)}
  openFile(F.id,g.id);
 }
 if(P.view==='res'){P.view='split';applyP()}
 const a=code.selectionStart==null?code.value.length:code.selectionStart;
 const pre=a&&code.value[a-1]!=='\n'?'\n':'';
 code.setRangeText(pre+s.c+'\n',a,code.selectionEnd,'end');
 code.dispatchEvent(new Event('input'));
 toast('Bloc inséré dans '+cfile().name);
 if(innerWidth<=720)side(false);
}
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{P.tab=b.dataset.tab;saveP();renderList()});
document.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{P.lvl=+b.dataset.l;renderList()});
$('#q').oninput=e=>{P.q=e.target.value;renderList()};
$('#sidet').onclick=()=>side(!P.side);
// ---- Affichage
function applyP(){
 main.dataset.view=P.view;main.dataset.dir=P.dir;
 document.documentElement.style.setProperty('--split',P.split+'%');
 document.querySelectorAll('[data-v]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===P.view));saveP();
}
document.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{P.view=b.dataset.v;applyP();if(P.view==='code')code.focus()});
$('#orient').onclick=()=>{P.dir=P.dir==='row'?'col':'row';applyP()};
const bar=$('#bar');
bar.addEventListener('pointerdown',e=>{
 bar.setPointerCapture(e.pointerId);main.classList.add('drag');
 const mv=ev=>{const r=main.getBoundingClientRect(),col=getComputedStyle(main).flexDirection==='column';
  const p=col?(ev.clientY-r.top)/r.height:(ev.clientX-r.left)/r.width;
  P.split=Math.min(85,Math.max(15,Math.round(p*100)));document.documentElement.style.setProperty('--split',P.split+'%')};
 const up=()=>{main.classList.remove('drag');bar.removeEventListener('pointermove',mv);bar.removeEventListener('pointerup',up);saveP()};
 bar.addEventListener('pointermove',mv);bar.addEventListener('pointerup',up);
});
$('#fs').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{})};
if(!document.documentElement.requestFullscreen)$('#fs').style.display='none';
// ---- Export / import
function dl(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
const slug=s=>(s||'').trim().replace(/[^\w\-]+/g,'-').replace(/^-+|-+$/g,'').toLowerCase();
function doExport(k){
 const F=cf();
 if(k==='html'&&isProg(cfile().name)){const x=cfile();dl(x.name,x.content,'text/plain')}
 else if(k==='html'){const o=build(F),m=o.match(/<title>([^<]*)<\/title>/i);dl((slug(m&&m[1])||slug(F.name)||'talcoprog')+'.html',o,'text/html')}
 else if(k==='fjson')dl((slug(F.name)||'dossier')+'.json',JSON.stringify({app:'TalcoProg',version:1,folders:[F]},null,2),'application/json');
 else dl('talcoprog-sauvegarde.json',JSON.stringify({app:'TalcoProg',version:1,folders:ws.folders},null,2),'application/json');
 toast('Export prêt');
}
$('#exp').onclick=e=>{e.stopPropagation();$('#menu').classList.toggle('on')};
$('#menu').onclick=e=>{const b=e.target.closest('[data-x]');if(b){doExport(b.dataset.x);$('#menu').classList.remove('on')}};
addEventListener('click',()=>$('#menu').classList.remove('on'));
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();doExport('html')}});

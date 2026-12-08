function applySet(){const s=S.set,D={compact:[.6,.8],normal:[1,1],airy:[1.6,1.15]}[s.dens]||[1,1],r=document.documentElement.style;
 document.body.classList.toggle('nobg',!s.bg);document.body.classList.toggle('nograin',!s.grain);
 $('#loc').hidden=!s.head;$('.ruler').hidden=!s.ruler;r.setProperty('--d',D[0]);r.setProperty('--w',D[1]);
 if(s.lang&&LANG!==s.lang){LANG=s.lang;for(const k in DS)delete DS[k];for(const k in DF)delete DF[k]}
 if(!s.favicon)fav.remove();if(!s.title)document.title='TalcoTime'}
$('#zoom').oninput=e=>setZoom(e.target.value);
addEventListener('keydown',e=>{if(e.target.matches('input,textarea,select')||e.ctrlKey||e.metaKey||!fsv.hidden)return;
 if(e.key==='+'||e.key==='=')setZoom(S.zoom+.1);if(e.key==='-')setZoom(S.zoom-.1);if(e.key==='/'){e.preventDefault();$('#f').focus()}});
$('#f').oninput=render;
$('#favf').onclick=()=>{favOnly=!favOnly;$('#favf').setAttribute('aria-pressed',favOnly);render()};
function addQuick(){const q=$('#q'),r=resolve(q.value);
 if(!r){q.value='';q.placeholder='❌ Introuvable, essaie « Dakar » ou « Asia/Tokyo »';q.animate([{transform:'translateX(-8px)'},{transform:'translateX(8px)'},{transform:'none'}],{duration:300});return}
 S.clocks.push(mk(r.name,r.tz,S.clocks.length,{h24:S.set.def24,style:S.set.defStyle}));save();render();q.value='';q.placeholder='＋ Ajouter une ville (Tokyo, Dakar…)';toast(`✔ ${r.name} ajoutée`)}
$('#q').onchange=addQuick;
$('#q').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();addQuick();e.target.blur()}};

/* grille */
grid.ondblclick=e=>{const k=e.target.closest('.card');if(k&&!e.target.closest('button'))openFs(k.dataset.id)};
grid.onclick=e=>{const b=e.target.closest('button[data-a]');if(!b)return;const k=b.closest('.card'),id=k.dataset.id,c=S.clocks.find(x=>x.id===id),a=b.dataset.a;
 if(a==='z')openFs(id);else if(a==='e')openEd(id);
 else if(a==='f'){c.fav=!c.fav;b.classList.toggle('on',c.fav);save();if(favOnly||S.set.sort==='fav')render()}
 else if(a==='d'){S.clocks.splice(S.clocks.indexOf(c)+1,0,{...c,id:uid(),name:c.name+' (copie)',fav:false});save();render()}
 else{k.classList.add('out');setTimeout(()=>{S.clocks=S.clocks.filter(x=>x.id!==id);save();render()},300)}};
let dragId=null;
grid.ondragstart=e=>{const k=e.target.closest('.card');if(!k)return;dragId=k.dataset.id;k.classList.add('drag');e.dataTransfer.effectAllowed='move'};
grid.ondragover=e=>e.preventDefault();
grid.ondrop=e=>{e.preventDefault();const k=e.target.closest('.card');if(!k||!dragId||k.dataset.id===dragId)return;
 const a=S.clocks.findIndex(c=>c.id===dragId),b=S.clocks.findIndex(c=>c.id===k.dataset.id);
 const[m]=S.clocks.splice(a,1);S.clocks.splice(b,0,m);save();render()};
grid.ondragend=()=>{dragId=null;grid.querySelectorAll('.drag').forEach(k=>k.classList.remove('drag'))};
grid.onpointermove=e=>{if(e.pointerType!=='mouse')return;const k=e.target.closest('.card');if(!k)return;const r=k.getBoundingClientRect();
 k.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*12+'deg');k.style.setProperty('--rx',-((e.clientY-r.top)/r.height-.5)*12+'deg')};
grid.onmouseout=e=>{const k=e.target.closest('.card');if(k&&!k.contains(e.relatedTarget)){k.style.setProperty('--rx','0deg');k.style.setProperty('--ry','0deg')}};

/* éditeur */
const dlg=$('#dlg');let ed=null,sty='analog',gmode='add',tab='all';
const GROUPS=[['Texte & chiffres',['font','wt','scale','track','tcol','sep','zero','blink','dfmt','nm','nmcase','nmpos'],1],['Cadran analogique',['ticks','nums','hands','fill','dial','smooth']],['Surface & bordure',['bg','border','bw','radius','pd','glow','span']],['Animation',['an']],['Affichage',['h24','sec','date','sub','icon']]];

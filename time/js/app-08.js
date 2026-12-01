function tick(){const n=nowMs(),s=Math.floor(n/1000),fr=(n%1000)/1000;
 for(const[,{c,e}]of live){
  if(c._s!==s){c._s=s;c._p=parts(c.tz,n);const p=c._p;
   const sb=e.querySelector('.sub'),d=e.querySelector('.date');
   if(c._gal){sb.textContent=c.tags;d.hidden=true}
   else{const o=p.off,a=Math.abs(o);sb.hidden=!c.sub;sb.textContent=`UTC${o<0?'−':'+'}${Math.floor(a/60)}${a%60?':'+p2(a%60):''} · ${diff(o)}`;d.textContent=c.date?dstr(c.tz,c.dfmt,n):'';d.hidden=!c.date}
   e.querySelectorAll('.time').forEach(t=>t.innerHTML=txt(c,p));
   const w=e.querySelector('.wd');if(w)w.textContent=words(p.h,p.m);
   if(c.style==='flip'){const H=c.h24?p.h:(p.h%12||12),dg=(c.zero?p2(H):String(H).padStart(2,' '))+p2(p.m)+p2(p.s);
    e.querySelectorAll('.t').forEach((t,i)=>{if(t.textContent!==dg[i]){t.textContent=dg[i];t.classList.remove('f');void t.offsetWidth;t.classList.add('f')}});
    const ap=e.querySelector('.ap');if(ap)ap.textContent=p.h<12?'AM':'PM'}}
  const p=c._p,sc=c.smooth?p.s+fr:p.s;
  const dn=e.querySelector('.dn i');if(dn)dn.style.left=((p.h+(p.m+sc/60)/60)/24*100)+'%';
  if(c.style==='analog'){
   e.querySelector('.hh').setAttribute('transform',`rotate(${(p.h%12+p.m/60)*30} 100 100)`);
   e.querySelector('.mh').setAttribute('transform',`rotate(${(p.m+sc/60)*6} 100 100)`);
   const sh=e.querySelector('.sh');sh.style.display=c.sec?'':'none';sh.setAttribute('transform',`rotate(${sc*6} 100 100)`)}
  else if(c.style==='ring'){const L=[578,502.7,427.3],f=[c.sec?sc/60:0,(p.m+sc/60)/60,((p.h%12)+p.m/60)/12];
   e.querySelectorAll('.pr').forEach((x,i)=>x.style.strokeDashoffset=L[i]*(1-f[i]))}
  else if(c.style==='bars'){const f=[(p.h+p.m/60)/24,(p.m+sc/60)/60,c.sec?sc/60:0];
   e.querySelectorAll('.brow s').forEach((x,i)=>x.style.width=f[i]*100+'%')}}
 if(s!==tick.l){tick.l=s;const p=parts(LOCAL,n);
  $('#loc .lt').innerHTML=`${p2(p.h)}:${p2(p.m)}<small>:${p2(p.s)}</small>`;$('#loc .d').textContent=p.date;
  if(s%15===0)paintSync();if(S.set.title)document.title=`TalcoTime · ${p2(p.h)}:${p2(p.m)}`;
  if(S.set.favicon&&(p.s===0||!fav.isConnected))drawFav(p)}
 $('#rl').style.left=((n%60000)/600)+'%';
 requestAnimationFrame(tick)}

/* liste affichée */
let favOnly=false;
const grid=$('#grid'),off=tz=>parts(tz,nowMs()).off;
function view(){let l=[...S.clocks];const q=norm($('#f').value);
 if(q)l=l.filter(c=>norm(`${c.name} ${c.tz} ${c.note}`).includes(q));
 if(favOnly)l=l.filter(c=>c.fav);
 const so=S.set.sort;if(so==='name')l.sort((a,b)=>a.name.localeCompare(b.name,'fr'));else if(so==='time')l.sort((a,b)=>off(a.tz)-off(b.tz));else if(so==='fav')l.sort((a,b)=>b.fav-a.fav);
 return l}
function render(){
 const seen=new Set(live.keys());
 for(const k of[...live.keys()])if(!k.startsWith('m:')&&k!=='pv')live.delete(k);
 const L=view(),man=S.set.sort==='manual'&&!$('#f').value&&!favOnly;
 grid.innerHTML='';$('#cnt').textContent=`${L.length}/${S.clocks.length}`;
 if(!L.length){grid.innerHTML=`<div class="empty">${S.clocks.length?'Aucune horloge ne correspond.':'Aucune horloge pour l’instant.<br>Ajoute une ville ou choisis un modèle.'}</div>`;return}
 L.forEach((c,i)=>{const e=buildCard(c,'grid');e.style.setProperty('--i',i);if(!seen.has(c.id))e.classList.add('pop');e.draggable=man;grid.appendChild(e);live.set(c.id,{c,e});c._s=null})}

/* barre */
function setZoom(z){z=Math.min(2.2,Math.max(.6,+z||1));S.zoom=z;document.documentElement.style.setProperty('--z',z);$('#zoom').value=z;save()}
function setTheme(t){S.theme=t;const v=THEMES[t],s=document.body.style;['--bg','--fg','--card','--acc','--on'].forEach((k,i)=>s.setProperty(k,v[i]));document.documentElement.style.colorScheme=v[5];const m=document.querySelector('meta[name=theme-color]');if(m)m.content=v[0];document.querySelectorAll('#ths button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));save()}

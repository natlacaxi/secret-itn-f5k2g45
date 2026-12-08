$('#del').onclick=()=>{S.clocks=S.clocks.filter(c=>c.id!==ed.id);save();render();dlg.close()};
$('#ok').onclick=()=>{const r=resolve($('#dc').value);
 if(!r){dlg.classList.remove('shake');void dlg.offsetWidth;dlg.classList.add('shake');$('#dc').focus();return}
 const f=getForm();f.name=f.name||r.name;f.tz=r.tz;
 if(ed)Object.assign(ed,f);else S.clocks.push({...DEF,id:uid(),...f});
 save();render();dlg.close()};
$('#dsave').onclick=()=>{const f=getForm(),n=prompt('Nom du modèle ?',f.name||'Mon modèle');if(!n)return;
 const o={};LOOK.forEach(k=>o[k]=f[k]);S.models.push({id:'u'+uid(),n:n.slice(0,24),t:'mes modèles perso',o});save();toast(`Modèle « ${n} » enregistré`)};
const pick=a=>a[Math.floor(Math.random()*a.length)],rn=(a,b)=>Math.round(a+Math.random()*(b-a));
const hx=(h,s=80,l=62)=>{l/=100;const a=s*Math.min(l,1-l)/100,f=n=>{const k=(n+h/30)%12;return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0')};return'#'+f(0)+f(8)+f(4)};
$('#drnd').onclick=()=>{const h=rn(0,359);
 setForm({...DEF,...getForm(),style:pick(STYLES)[0],font:pick(Object.keys(FONTS)),bg:pick(['solid','glass','grad','clear']),border:pick(['still','spin','none']),ticks:pick(['lines','dots','none']),nums:pick(['none','arabic','roman']),hands:pick(['thin','classic','bold']),glow:rn(20,100),radius:rn(6,46),color:hx(h),color2:hx((h+rn(40,160))%360),tcol:pick(['auto','auto','c','grad']),an:pick(['none','float','breathe','sway','shimmer']),sep:pick([':',':','·','-']),wt:pick([0,0,200,500,800]),track:rn(-2,5),scale:rn(85,120)});pvR()};

/* galerie de modèles */
const gal=$('#gal'),gg=$('#gg');
const allM=()=>[...PM.map(m=>({...m,u:0})),...S.models.map(m=>({...m,u:1}))];
function buildGal(){for(const k of[...live.keys()])if(k.startsWith('m:'))live.delete(k);
 const q=norm($('#gs').value);let L=allM();
 if(tab==='fav')L=L.filter(m=>S.fm.includes(m.id));if(tab==='mine')L=L.filter(m=>m.u);
 if(q)L=L.filter(m=>norm(m.n+' '+m.t).includes(q));
 gg.innerHTML='';
 if(!L.length){gg.innerHTML='<div class="empty" style="grid-column:1/-1">Rien ici pour l’instant.</div>';return}
 L.forEach(m=>{const c={...DEF,...m.o,id:'m:'+m.id,name:m.n,tz:LOCAL,_gal:1,_u:m.u,tags:m.t,fav:S.fm.includes(m.id)};
  const e=buildCard(c,'gal');e.dataset.mid=m.id;gg.appendChild(e);live.set(c.id,{c,e})})}
function openGal(mode){gmode=mode;$('#gc').hidden=mode==='apply';buildGal();gal.showModal()}
$('#mod').onclick=()=>openGal('add');$('#dmod').onclick=()=>openGal('apply');
$('#gx').onclick=()=>gal.close();
gal.onclose=()=>{for(const k of[...live.keys()])if(k.startsWith('m:'))live.delete(k)};
$('#gs').oninput=buildGal;
$('#gt').onclick=e=>{const b=e.target.closest('.chip');if(!b)return;tab=b.dataset.t;document.querySelectorAll('#gt .chip').forEach(x=>x.classList.toggle('on',x===b));buildGal()};
function useModel(id){const m=allM().find(x=>x.id===id);if(!m)return;
 if(gmode==='apply'){setForm({...DEF,...getForm(),...m.o});pvR();gal.close();toast(`Modèle « ${m.n} » appliqué`)}
 else{const r=resolve($('#gc').value)||{name:'Chez moi',tz:LOCAL};S.clocks.push({...DEF,id:uid(),name:r.name,tz:r.tz,...m.o});save();render();gal.close();toast(`✔ « ${m.n} » ajouté`)}}
gg.onclick=e=>{const k=e.target.closest('.card');if(!k)return;const id=k.dataset.mid,b=e.target.closest('button[data-a]');
 if(b&&b.dataset.a==='mf'){const i=S.fm.indexOf(id);i<0?S.fm.push(id):S.fm.splice(i,1);save();if(tab==='fav')buildGal();else b.classList.toggle('on',i<0);return}
 if(b&&b.dataset.a==='md'){S.models=S.models.filter(m=>m.id!==id);S.fm=S.fm.filter(x=>x!==id);save();buildGal();return}
 useModel(id)};

/* réglages */
const st=$('#set');
$('#ths').innerHTML=Object.entries(THEMES).map(([k,v])=>`<button data-t="${k}" style="background:linear-gradient(135deg,${v[0]} 50%,${v[3]} 50%)" aria-label="${k}" title="${k}"></button>`).join('');
$('#ths').onclick=e=>{const b=e.target.closest('button');if(b)setTheme(b.dataset.t)};

$('#s_defStyle').innerHTML=STYLES.map(([v,t])=>`<option value="${v}">${t}</option>`).join('');
$('#b_style').innerHTML='<option value="">Style pour toutes…</option>'+STYLES.map(([v,t])=>`<option value="${v}">${t}</option>`).join('');
$('#s_lang').innerHTML=[['fr-FR','Français'],['en-GB','English (UK)'],['en-US','English (US)'],['es-ES','Español'],['de-DE','Deutsch'],['it-IT','Italiano'],['pt-BR','Português'],['nl-NL','Nederlands'],['ja-JP','日本語'],['zh-CN','中文'],['ko-KR','한국어'],['ar-EG','العربية'],['ru-RU','Русский']].map(([v,t])=>`<option value="${v}">${t}</option>`).join('');
const SS=['dens','sort','defStyle','lang','fsMode'],SN=['round','fsAuto'],SC=['sync','bg','head','favicon','title','fsSwipe','fsHud','fsWake','ruler','grain'];
function fillSet(){const s=S.set;SS.forEach(k=>$('#s_'+k).value=s[k]);SN.forEach(k=>$('#s_'+k).value=s[k]);$('#s_def24').value=s.def24?'1':'0';SC.forEach(k=>$('#s_'+k).checked=!!s[k])}
st.onchange=e=>{if(!e.target.id.startsWith('s_'))return;const s=S.set,was=s.sync;
 SS.forEach(k=>s[k]=$('#s_'+k).value);SN.forEach(k=>s[k]=+$('#s_'+k).value);s.def24=$('#s_def24').value==='1';SC.forEach(k=>s[k]=$('#s_'+k).checked);
 applySet();save();render();if(s.sync!==was)syncTime(true);paintSync()};
$('#bsync').onclick=()=>syncTime(true);
$('#sync').onclick=()=>syncTime(true);
const bulk=f=>{S.clocks.forEach(f);save();render();toast('✔ Appliqué à toutes les horloges')};
$('#b24').onclick=()=>bulk(c=>c.h24=true);$('#b12').onclick=()=>bulk(c=>c.h24=false);
$('#bsec').onclick=()=>{const v=!S.clocks.every(c=>c.sec);bulk(c=>c.sec=v)};
$('#bdate').onclick=()=>{const v=!S.clocks.every(c=>c.date);bulk(c=>c.date=v)};
$('#b_style').onchange=e=>{const v=e.target.value;if(v)bulk(c=>c.style=v);e.target.value=''};
$('#bexp').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S,(k,v)=>k[0]==='_'?undefined:v,1)],{type:'application/json'}));a.download='talcotime-sauvegarde.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)};
$('#bimp').onclick=()=>$('#file').click();
$('#file').onchange=e=>{const f=e.target.files[0];if(!f)return;f.text().then(t=>{try{S=fix(JSON.parse(t));save();boot();toast('✔ Sauvegarde importée')}catch(x){toast('❌ Fichier invalide')}});e.target.value=''};
$('#breset').onclick=()=>{if(confirm('Tout réinitialiser (horloges, favoris, modèles) ?')){S=fix(null);save();boot()}};
$('#cfg').onclick=()=>{fillSet();paintSync();st.showModal()};$('#sx').onclick=()=>st.close();
[gal,st].forEach(d=>d.addEventListener('click',e=>{const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}));

/* plein écran immersif */
const fsv=$('#fsv'),stage=$('#stage');let fi=0,fs0=null,fl=0,fTimer=null,fHide=null,wl=null;
const fsList=()=>S.set.fsMode==='styles'?STYLES.map(([v,t])=>({n:t,o:{style:v}})):allM().map(m=>({n:m.n,o:m.o}));
function fsCard(){const L=fsList(),m=fl?L[fl-1]:null;
 const k={id:'fs',name:fs0.name,tz:fs0.tz,note:fs0.note,h24:fs0.h24,sec:fs0.sec,date:fs0.date,sub:fs0.sub,fav:false};
 const c=!m?{...fs0,id:'fs'}:S.set.fsMode==='styles'?{...fs0,id:'fs',...m.o}:{...DEF,...m.o,...k};
 c.span=1;c._s=null;return c}
let fFit=null;
function fitFs(e){e=e&&e.style?e:stage.querySelector('.card:not(.gone)');if(!e)return;const w=e.offsetWidth,hh=e.offsetHeight;if(!w||!hh)return;
 e.style.setProperty('--fit',Math.min(stage.clientWidth*.94/w,(stage.clientHeight-(stage.clientHeight<500?24:140))/hh,8).toFixed(3))}
if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>fitFs()).observe(stage);
addEventListener('orientationchange',()=>setTimeout(fitFs,250));

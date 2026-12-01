map.on('popupopen',e=>{const el=e.popup.getElement();el&&(el.querySelectorAll('[data-rv]').forEach(b=>b.onclick=()=>{const[id,v]=b.dataset.rv.split('|');voteRep(id,+v);map.closePopup()}),el.querySelectorAll('[data-rd]').forEach(b=>b.onclick=()=>{delRep(b.dataset.rd);map.closePopup()}))});
const rgrid=RT.map((r,i)=>`<button data-i="${i}">${r[0]}<small>${r[1]}</small></button>`).join('');$('#nrep').innerHTML=rgrid;$('#rpg').innerHTML=rgrid;
$('#nsm').onclick=()=>{$('#nrep').hidden=!$('#nrep').hidden};
$('#nrep').onclick=e=>{const b=e.target.closest('button');if(!b||!nll)return;$('#nrep').hidden=true;sendReport(RT[b.dataset.i][2],nll)};
$('#rpg').onclick=async e=>{const b=e.target.closest('button');if(!b)return;$('#rpm').hidden=true;const h=await here();sendReport(RT[b.dataset.i][2],h?{lat:h.lat,lng:h.lon}:map.getCenter())};
$('#rpb').onclick=()=>{if(!me)return needLogin('Connectez-vous pour signaler');$('#rpm').hidden=false};$('#rpx').onclick=()=>$('#rpm').hidden=true;
function warnRep(ll){RPC.filter(repOK).forEach(r=>{if(warned[r.id])return;const d=ll.distanceTo([r.lat,r.lon]);if(d<350){warned[r.id]=1;const t=rt_(r.type);say(`Attention, ${t[1].toLowerCase()} signalé dans ${sd(d)}`);toast(`${t[0]} ${t[1]} à ${fd(d)}`)}})}
async function voteRep(id,v){if(!me)return needLogin('Connectez-vous pour confirmer');try{await FB.db.set(rf(`reports/${id}/v/${me.uid}`),v)}catch(e){toast('Action refusée')}}
async function delRep(id){try{await FB.db.remove(rf('reports/'+id));toast('Signalement supprimé')}catch(e){toast('Suppression refusée')}}

/* Panneau déplaçable, recentrage, entrées */
const panel=$('#panel');
function sheet(st){panel.classList.remove('min','mid','full');panel.classList.add(st);panel.style.height=''}
(()=>{let y0,h0,drag=0,moved=0;const g=$('#grip');
g.addEventListener('pointerdown',e=>{drag=1;moved=0;y0=e.clientY;h0=panel.offsetHeight;g.setPointerCapture(e.pointerId);panel.style.transition='none'});
g.addEventListener('pointermove',e=>{if(!drag)return;const dy=y0-e.clientY;if(Math.abs(dy)>4)moved=1;panel.style.height=Math.max(70,Math.min(innerHeight*.85,h0+dy))+'px'});
const end=()=>{if(!drag)return;drag=0;panel.style.transition='';const h=panel.offsetHeight,v=innerHeight;sheet(!moved?(panel.classList.contains('min')?'mid':panel.classList.contains('mid')?'full':'min'):(h<v*.2?'min':h<v*.6?'mid':'full'))};
g.addEventListener('pointerup',end);g.addEventListener('pointercancel',end)})();
function fly(ll,z){const o=innerWidth<820?[0,Math.round(innerHeight*.15)]:[-210,0],pt=map.project(ll,z).add(o);map.flyTo(map.unproject(pt,z),z,{duration:.9})}
$('#sbS').onclick=()=>tab('set');
['#ra','#rb'].forEach(i=>$(i).addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$(i).blur();$('#qr').innerHTML='';$('#rac').innerHTML='';$('#rbc').innerHTML='';calc(1)}}));
$('#q').addEventListener('keydown',e=>{if(e.key==='Enter')e.target.blur()});

/* Glow-up : voix, photo Wikipédia, confort */
(()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return;const m=$('#mic');m.hidden=false;m.onclick=()=>{const r=new SR();r.lang='fr-FR';r.onresult=e=>{const q=$('#q');q.value=e.results[0][0].transcript;q.dispatchEvent(new Event('input'))};r.onerror=()=>toast('Micro indisponible');try{r.start();toast('Je vous écoute…')}catch(e){}}})();

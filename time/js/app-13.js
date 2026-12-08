function showFs(dir){const c=fsCard(),e=buildCard(c,'fs'),old=stage.querySelector('.card:not(.gone)'),L=fsList();
 e.style.setProperty('--w0',['digital','neon','flip','words','bars'].includes(c.style)?'780px':'560px');
 if(old){live.delete('fs');old.classList.remove('enter-l','enter-r');old.classList.add('gone',dir<0?'exit-r':'exit-l');setTimeout(()=>old.remove(),420)}
 if(dir){e.classList.add(dir<0?'enter-l':'enter-r');e.addEventListener('animationend',()=>e.classList.remove('enter-l','enter-r'),{once:true})}
 stage.appendChild(e);fitFs(e);requestAnimationFrame(()=>fitFs(e));setTimeout(()=>fitFs(e),350);live.set('fs',{c,e});
 $('#fname').textContent=fs0.name;const lb=`${fl?L[fl-1].n:'Style actuel'} · ${fl}/${L.length}`;$('#fstyle').textContent=lb;if(innerHeight<500&&dir)toast(`${fs0.name} · ${lb}`)}
function hud(on){const h=$('#hud');h.classList.toggle('off',!on);clearTimeout(fHide);if(on&&S.set.fsHud)fHide=setTimeout(()=>h.classList.add('off'),3200)}
function auto(){clearInterval(fTimer);const n=+S.set.fsAuto;if(n>0)fTimer=setInterval(()=>fsStep(1),n*1000)}
async function wake(on){try{if(on&&S.set.fsWake&&navigator.wakeLock)wl=await navigator.wakeLock.request('screen');else if(wl){await wl.release();wl=null}}catch(e){}}
function openFs(id){fs0=(id&&S.clocks.find(c=>c.id===id))||S.clocks.find(c=>c.fav)||S.clocks[0];
 if(!fs0){toast('Ajoute d’abord une horloge');return}
 fl=0;stage.innerHTML='';fsv.hidden=false;document.body.style.overflow='hidden';showFs(0);
 try{const rf=fsv.requestFullscreen||fsv.webkitRequestFullscreen,pr=rf&&rf.call(fsv);pr&&pr.catch&&pr.catch(()=>{})}catch(e){}
 hud(S.set.fsHud);auto();wake(true);clearInterval(fFit);fFit=setInterval(()=>fitFs(),1500);toast('Glisse ← → pour changer de style')}
function closeFs(){if(fsv.hidden)return;fsv.hidden=true;document.body.style.overflow='';live.delete('fs');stage.innerHTML='';clearInterval(fTimer);clearTimeout(fHide);wake(false);
 clearInterval(fFit);try{if(document.fullscreenElement||document.webkitFullscreenElement)(document.exitFullscreen||document.webkitExitFullscreen).call(document)}catch(e){}}
function fsStep(d){const n=fsList().length+1;fl=(fl+d+n)%n;showFs(d);auto();hud(true)}
function fsClock(d){const n=S.clocks.length,i=S.clocks.indexOf(fs0);fs0=S.clocks[(i+d+n)%n];fl=0;showFs(d);auto();hud(true)}
$('#fs').onclick=()=>openFs();
$('#fclose').onclick=closeFs;$('#fprev').onclick=()=>fsStep(-1);$('#fnext').onclick=()=>fsStep(1);
$('#frnd').onclick=()=>{const n=fsList().length;fl=1+Math.floor(Math.random()*n);showFs(1);auto();hud(true)};
$('#fkeep').onclick=()=>{if(!fl){toast('C’est déjà le style enregistré');return}
 const c=live.get('fs').c;LOOK.forEach(k=>fs0[k]=c[k]);save();render();fl=0;showFs(0);toast(`Style enregistré pour ${fs0.name}`)};
let sx=0,sy=0,sd=0;
fsv.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;sx=e.clientX;sy=e.clientY;sd=1});
fsv.addEventListener('pointerup',e=>{if(!sd)return;sd=0;const dx=e.clientX-sx,dy=e.clientY-sy,ax=Math.abs(dx),ay=Math.abs(dy);
 if(ax>50&&ax>1.3*ay){if(S.set.fsSwipe)fsStep(dx<0?1:-1)}
 else if(ay>60&&ay>1.3*ax)fsClock(dy<0?1:-1)
 else if(ax<10&&ay<10)hud($('#hud').classList.contains('off'))});
fsv.addEventListener('pointercancel',()=>sd=0);
const fsc=()=>{if(!document.fullscreenElement&&!document.webkitFullscreenElement&&!fsv.hidden)closeFs()};document.addEventListener('fullscreenchange',fsc);document.addEventListener('webkitfullscreenchange',fsc);
addEventListener('keydown',e=>{if(e.target.matches&&e.target.matches('input,textarea,select'))return;
 if(!fsv.hidden){const k=e.key;if(k==='ArrowRight')fsStep(1);else if(k==='ArrowLeft')fsStep(-1);else if(k==='ArrowDown')fsClock(1);else if(k==='ArrowUp')fsClock(-1);else if(k==='Escape')closeFs();else if(k==='k')$('#fkeep').click();else if(k==='r')$('#frnd').click();return}
 if(e.key==='f'&&!e.ctrlKey&&!e.metaKey)openFs()});

/* PWA */
let dp;addEventListener('beforeinstallprompt',e=>{e.preventDefault();dp=e;$('#inst').hidden=false});

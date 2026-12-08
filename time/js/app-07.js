function buildCard(c,mode){
 const e=document.createElement('article');
 e.className='card st-'+c.style+({digital:' dg',neon:' neon'}[c.style]||'');
 Object.assign(e.dataset,{bg:c.bg,bd:c.border,id:c.id,sp:mode==='grid'?c.span:1,tc:c.tcol,an:c.an,nc:c.nmcase,np:c.nmpos,bl:c.blink?'on':'off'});
 const R=S.set.round>=0?S.set.round:c.radius;
 e.style.cssText=`--c:${c.color};--c2:${c.color2};--f:${FONTS[c.font]||FONTS.sans};--fw:${c.wt||FONTW[c.font]||300};--g:${c.glow};--r:${R};--sc:${c.scale/100};--ls:${(-.045+c.track*.01).toFixed(3)}em;--bw:${c.bw};--pd:${c.pd/100};--sf:${c.surf};--tx:${c.txc}`;
 const acts=mode==='grid'?`<button class="star${c.fav?' on':''}" data-a="f" title="Favori" aria-label="Favori">★</button><div class="acts"><button data-a="z" title="Plein écran" aria-label="Plein écran">⛶</button><button data-a="e" title="Modifier" aria-label="Modifier">✎</button><button data-a="d" title="Dupliquer" aria-label="Dupliquer">⧉</button><button data-a="x" title="Supprimer" aria-label="Supprimer">✕</button></div>`
  :mode==='gal'?`<button class="star${c.fav?' on':''}" data-a="mf" title="Favori" aria-label="Favori">★</button><div class="acts">${c._u?'<button data-a="md" title="Supprimer" aria-label="Supprimer">✕</button>':''}</div>`:'';
 e.innerHTML=`${acts}<div class="in"><div class="name"></div><div class="note"></div><div class="face">${face(c)}</div><div class="date"></div>${c.icon?'<div class="dn"><i></i></div><div class="dl"><span>0 h</span><span>6 h</span><span>12 h</span><span>18 h</span><span>24 h</span></div>':''}<div class="sub"></div></div>`;
 const nm=e.querySelector('.name');nm.textContent=c.name||'Horloge';nm.hidden=c.nm===false;
 e.querySelector('.note').textContent=mode==='gal'?'':(c.note||'');
 return e}

/* boucle d'animation */
const live=new Map(),fav=document.createElement('link'),fvc=document.createElement('canvas');
fav.id='fav';fav.rel='icon';fav.type='image/png';fvc.width=fvc.height=64;
function drawFav(p){const g=fvc.getContext('2d'),W=64;g.clearRect(0,0,W,W);
 g.fillStyle='#0c0c10';g.beginPath();g.roundRect?g.roundRect(0,0,W,W,14):g.rect(0,0,W,W);g.fill();
 g.strokeStyle='#f3efe8';g.lineWidth=2;g.beginPath();g.arc(32,32,25,0,7);g.stroke();
 for(let i=0;i<12;i++){const a=i*Math.PI/6,l=i%3?2.5:5;g.strokeStyle=i?'#f3efe8':'#ff5a36';g.lineWidth=i%3?1:2.4;g.beginPath();g.moveTo(32+(22-l)*Math.sin(a),32-(22-l)*Math.cos(a));g.lineTo(32+21*Math.sin(a),32-21*Math.cos(a));g.stroke()}
 const hd=(a,l,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(32,32);g.lineTo(32+l*Math.sin(a),32-l*Math.cos(a));g.stroke()};
 hd((p.h%12+p.m/60)*Math.PI/6,11,3.2,'#f3efe8');hd(p.m*Math.PI/30,17,2.2,'#f3efe8');hd(p.s*Math.PI/30,18,1.2,'#ff5a36');
 g.fillStyle='#ff5a36';g.beginPath();g.arc(32,32,2.4,0,7);g.fill();
 fav.href=fvc.toDataURL('image/png');if(!fav.isConnected)document.head.appendChild(fav)}

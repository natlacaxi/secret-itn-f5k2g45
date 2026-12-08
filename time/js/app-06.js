/* visages */
function face(c){const id='g'+uid();
 if(c.style==='analog'){let t='';
  for(let i=0;i<60&&c.ticks!=='none';i++){const b=i%5===0,a=i*6;
   t+=c.ticks==='dots'?`<circle cx="100" cy="${b?10:9}" r="${b?3:1}" style="fill:${b?c.color:'var(--mut)'}" transform="rotate(${a} 100 100)"/>`
   :`<line x1="100" y1="${b?5:7}" x2="100" y2="${b?19:12}" style="stroke:${b?c.color:'var(--mut)'}" stroke-width="${b?2.6:1}" stroke-linecap="round" transform="rotate(${a} 100 100)"/>`}
  const R=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
  if(c.nums!=='none')for(let i=1;i<=12;i++){const a=i*Math.PI/6;
   t+=`<text x="${(100+68*Math.sin(a)).toFixed(1)}" y="${(100-68*Math.cos(a)).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="${c.nums==='roman'?14:18}" font-weight="500" style="fill:var(--fg)">${c.nums==='roman'?R[i%12]:i}</text>`}
  const W={thin:[3.4,2.2,1.2],classic:[5,3.4,1.6],bold:[8,5,2.4]}[c.hands]||[3.4,2.2,1.2],nn=c.nums==='none';
  return`<svg class="an" viewBox="0 0 200 200"><circle cx="100" cy="100" r="97" fill="none" style="stroke:var(--line)" stroke-width="1.4"/>${c.fill?'<circle cx="100" cy="100" r="94" style="fill:color-mix(in srgb,var(--fg) 3.5%,transparent)"/>':''}${t}${c.dial?`<text x="100" y="${nn?140:152}" text-anchor="middle" font-size="7" letter-spacing="3" style="fill:var(--mut);font-family:var(--mono)">${esc(c.dial)}</text>`:''}<g class="hh"><line x1="100" y1="108" x2="100" y2="${nn?52:56}" style="stroke:var(--fg)" stroke-width="${W[0]}" stroke-linecap="round"/></g><g class="mh"><line x1="100" y1="110" x2="100" y2="${nn?24:38}" style="stroke:var(--fg)" stroke-width="${W[1]}" stroke-linecap="round"/></g><g class="sh"><line x1="100" y1="118" x2="100" y2="${nn?16:22}" style="stroke:${c.color2}" stroke-width="${W[2]}" stroke-linecap="round"/></g><circle cx="100" cy="100" r="${3+W[0]*.7}" style="fill:var(--fg)"/><circle cx="100" cy="100" r="2.4" style="fill:${c.color}"/></svg>`}
 if(c.style==='ring')return`<div class="rg"><svg viewBox="0 0 200 200"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.color}"/><stop offset="1" stop-color="${c.color2}"/></linearGradient></defs>${[[92,3.4],[80,3.4],[68,3.4]].map(([r,w],i)=>`<circle class="tr" r="${r}" cx="100" cy="100" style="stroke-width:${w}"/><circle class="pr" r="${r}" cx="100" cy="100" stroke-dasharray="${(2*Math.PI*r).toFixed(1)}" transform="rotate(-90 100 100)" style="stroke-width:${w};stroke:${i===0?`url(#${id})`:i===1?c.color2:'var(--fg)'}"/>`).join('')}</svg><div class="time"></div></div>`;
 if(c.style==='flip'){const g=(s='')=>`<div class="g${s}"><i class="t"></i><i class="t"></i></div>`;
  return`<div class="fl">${g()}<b>${sepc(c)}</b>${g()}${c.sec?`<b>${sepc(c)}</b>${g(' s')}`:''}${c.h24?'':'<small class="ap"></small>'}</div>`}
 if(c.style==='bars')return`<div class="time"></div><div class="bars">${['Heures','Minutes','Secondes'].map(t=>`<div class="brow"><span>${t}</span><u><s></s></u></div>`).join('')}</div>`;
 if(c.style==='words')return`<div class="wd"></div><div class="time sm"></div>`;
 return`<div class="time"></div>`}

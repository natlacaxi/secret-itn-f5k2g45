function paintSync(){const e=$('#sync');if(!e)return;const on=S.set.sync!==false,onl=navigator.onLine;let c='',t='';
 if(!on){c='warn';t='Heure de l’appareil'}
 else if(TS.busy&&TS.base===null){c='busy';t='Synchronisation…'}
 else if(TS.base!==null&&onl){t=`Heure mondiale · ±${Math.max(.05,TS.rtt/2000).toFixed(1).replace('.',',')} s`}
 else if(TS.at){c='warn';t=`Hors connexion · synchro ${ago(nowMs()-TS.at)}`}
 else{c='warn';t='Heure de l’appareil · non synchronisée'}
 e.className='sync '+c;e.textContent=t;e.title=TS.src?`Source : ${TS.src}`:'Touche pour synchroniser';
 const i=$('#syncinfo');if(i){const o=TS.off,a=Math.abs(o)/1000,d=a<1.5?'aucun':`${o>0?'en retard':'en avance'} de ${a<60?Math.round(a)+' s':a<3600?Math.round(a/60)+' min':(a/3600).toFixed(1)+' h'}`;
  i.textContent=TS.at?`Source : ${TS.src} · aller-retour ${Math.round(TS.rtt)} ms · écart de l’appareil : ${d} · villes vérifiées : ${TS.checked}/${new Set([LOCAL,...S.clocks.map(c=>c.tz)]).size}${Object.keys(TZO).length?' · fuseaux corrigés : '+Object.keys(TZO).join(', '):''}`:'Pas encore synchronisée.'}}
addEventListener('online',()=>{TS.try=-1e9;syncTime(true)});addEventListener('offline',paintSync);
addEventListener('focus',()=>syncTime());document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncTime()});
setInterval(()=>syncTime(),3e5);

/* temps */
const FM={},DF={};
function parts(tz,n){const z=TZO[tz],t=z===undefined?tz:'UTC',m=z===undefined?n:n+z*6e4;
 const f=FM[t]||(FM[t]=new Intl.DateTimeFormat('en-US',{timeZone:t,hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric'}));
 const o={};for(const x of f.formatToParts(m))o[x.type]=+x.value;
 const off=z!==undefined?z:Math.round((Date.UTC(o.year,o.month-1,o.day,o.hour%24,o.minute,o.second)-Math.floor(n/1000)*1000)/60000);
 const k=t+'|'+LANG,d=DF[k]||(DF[k]=new Intl.DateTimeFormat(LANG,{timeZone:t,weekday:'long',day:'numeric',month:'long'}));
 return{h:o.hour%24,m:o.minute,s:o.second,off,date:d.format(m)}}
const p2=n=>String(n).padStart(2,'0');
function diff(off){const d=off-parts(LOCAL,nowMs()).off;if(!d)return'Même heure que chez moi';const a=Math.abs(d),h=Math.floor(a/60),m=a%60;return`${d>0?'+':'−'}${h} h${m?' '+p2(m):''} de chez moi`}
function txt(c,p){const sp=sepc(c),H=c.h24?p.h:(p.h%12||12),h=c.zero?p2(H):H;
 return`${h}<b>${sp}</b>${p2(p.m)}${c.sec?`<small>${sp}${p2(p.s)}</small>`:''}${c.h24?'':`<small>${p.h<12?'AM':'PM'}</small>`}`}
const LBL={5:'cinq',10:'dix',20:'vingt',25:'vingt-cinq'};
function words(h,m){let r=Math.round(m/5)*5;if(r===60){h++;r=0}h%=24;
 const H=x=>{x%=24;return x===0?'minuit':x===12?'midi':(x%12===1?'une heure':['','','deux','trois','quatre','cinq','six','sept','huit','neuf','dix','onze'][x%12]+' heures')};
 let t;if(r===0)t=H(h);else if(r===15)t=H(h)+' et quart';else if(r===30)t=H(h)+(h%12===0?' et demi':' et demie');else if(r<30)t=H(h)+' '+LBL[r];else if(r===45)t=H(h+1)+' moins le quart';else t=H(h+1)+' moins '+LBL[60-r];
 const per=h<6?'de la nuit':h<12?'du matin':h<18?'de l’après-midi':'du soir';
 return'Il est '+t+((r>30?h+1:h)%12===0?'':' '+per)}

const esc=s=>String(s||'').replace(/[&<>]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[m]));
const sepc=c=>c.sep===' '?'\u2009':(c.sep||':');
const DFM={long:{weekday:'long',day:'numeric',month:'long'},short:{weekday:'short',day:'numeric',month:'short'},full:{weekday:'long',day:'numeric',month:'long',year:'numeric'},num:{day:'2-digit',month:'2-digit',year:'numeric'},day:{weekday:'long'}},DS={};
function dstr(tz,f,n){const z=TZO[tz],t=z===undefined?tz:'UTC',m=z===undefined?n:n+z*6e4,k=t+'|'+f+'|'+LANG;const x=DS[k]||(DS[k]=new Intl.DateTimeFormat(LANG,{timeZone:t,...(DFM[f]||DFM.long)}));return x.format(m)}

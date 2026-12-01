$('#hw').onclick=e=>{const b=e.target.closest('button');if(!b)return;const q=S[b.dataset.k];if(!q)return toast('Ouvrez un lieu puis touchez 🏠 ou 💼');setPt('b',q)};hw();

/* Horaires d'ouverture */
const DN=['Su','Mo','Tu','We','Th','Fr','Sa'],DF=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'],hh=m=>{m%=1440;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
function parseOH(str){str=(str||'').trim();if(!str)return null;if(str==='24/7')return Array.from({length:7},()=>[[0,1440]]);const W=Array.from({length:7},()=>[]);
for(const part of str.split(';')){const t=part.trim();if(!t)continue;const m=t.match(/^((?:(?:Mo|Tu|We|Th|Fr|Sa|Su)(?:-(?:Mo|Tu|We|Th|Fr|Sa|Su))?,?)*)\s*(.*)$/);if(!m)return null;const days=[];(m[1]||'Mo-Su').split(',').filter(Boolean).forEach(d=>{const[a,b]=d.split('-'),i=DN.indexOf(a),j=b?DN.indexOf(b):i;let k=i;for(let n=0;n<8;n++){days.push(k);if(k===j)break;k=(k+1)%7}});
const rest=m[2].trim();if(/^(off|closed)$/i.test(rest)){days.forEach(d=>W[d]=[]);continue}
let rg=[];if(rest==='24/7')rg=[[0,1440]];else for(const q of rest.split(',')){const x=q.trim().match(/^(\d{1,2}):(\d{2})-(\d{1,2}):(\d{2})$/);if(!x)return null;const a=+x[1]*60+ +x[2];let b=+x[3]*60+ +x[4];if(b<=a)b+=1440;rg.push([a,b])}
days.forEach(d=>W[d]=rg.slice())}return W}
function ost(str){const W=parseOH(str);if(!W)return null;const n=new Date(),d=n.getDay(),t=n.getHours()*60+n.getMinutes();
for(const[a,b]of W[d])if(t>=a&&t<b)return{open:true,text:a===0&&b===1440?'Ouvert 24h/24':'Ouvert · ferme à '+hh(b),W};
for(const[a,b]of W[(d+6)%7])if(b>1440&&t<b-1440)return{open:true,text:'Ouvert · ferme à '+hh(b-0),W};
for(let k=0;k<7;k++){const dd=(d+k)%7,nx=W[dd].map(r=>r[0]).filter(a=>k>0||a>t).sort((a,b)=>a-b)[0];if(nx!=null)return{open:false,text:'Fermé · ouvre '+(k===0?'à ':k===1?'demain à ':DF[dd]+' à ')+hh(nx),W}}return{open:false,text:'Fermé',W}}
function ohHtml(str){const o=ost(str);if(!o)return '🕒 '+esc(str);const td=new Date().getDay();return`<b style="color:${o.open?'#1f9d55':'#d92d20'}">${o.open?'🟢':'🔴'} ${o.text}</b><br><small>${[1,2,3,4,5,6,0].map(d=>`${d===td?'<b>':''}${DF[d]} : ${o.W[d].length?o.W[d].map(r=>hh(r[0])+'–'+hh(r[1])).join(', '):'fermé'}${d===td?'</b>':''}`).join('<br>')}</small><br><small>Heure de votre appareil</small>`}
const ob=x=>{const o=ost(x.x?.opening_hours);return o?(o.open?' · 🟢 Ouvert':' · 🔴 Fermé'):''};
$('#onlyOpen').onchange=()=>$('#chips .on')?.click();

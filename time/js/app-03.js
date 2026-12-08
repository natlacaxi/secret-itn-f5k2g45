Object.assign(SEL,{tcol:['Couleur du texte',[['auto','Selon l’ambiance'],['c','Couleur 1'],['c2','Couleur 2'],['grad','Dégradé 1→2'],['custom','Couleur perso']]],sep:['Séparateur',[[':',': deux-points'],['·','· point'],['-','- tiret'],['/','/ barre'],[' ','espace fin']]],dfmt:['Format de date',[['long','lundi 5 novembre'],['short','lun. 5 nov.'],['full','avec l’année'],['num','05/11/2026'],['day','Jour seul']]],nmcase:['Style du nom',[['up','MAJUSCULES'],['norm','Normal'],['serif','Italique serif']]],nmpos:['Position du nom',[['top','En haut'],['bot','En bas']]],an:['Animation',[['none','Aucune'],['float','Flottement'],['breathe','Respiration'],['sway','Balancier'],['shimmer','Reflet qui passe']]]});
Object.assign(RNG,{wt:['Épaisseur (0 = auto)',0,900,50],scale:['Taille des chiffres',60,150],track:['Espacement des chiffres',-6,10],bw:['Épaisseur bordure',0,4],pd:['Marges intérieures',60,150]});
Object.assign(CHK,{zero:'Zéro devant l’heure',blink:'Séparateurs clignotants',nm:'Afficher le nom',fill:'Cadran rempli'});
const TXT={dial:'Texte du cadran'},COLS={color:'Couleur 1',color2:'Couleur 2',surf:'Surface perso',txc:'Texte perso'};
PRESETS.push(
['flottant','Flottant','animation flottement digital doux',{style:'digital',an:'float',font:'round',color:'#7aa2ff',color2:'#ff8fa3',tcol:'grad',bg:'glass'}],
['brillance','Brillance','reflet luxe doré shimmer',{style:'digital',font:'serif',color:'#d4a85a',color2:'#fff1c1',tcol:'grad',an:'shimmer',wt:500}],
['zen','Zen','respiration minimal calme',{style:'analog',an:'breathe',ticks:'dots',color:'#c6f24e',color2:'#c6f24e',bg:'clear',border:'none',dial:'ZEN',fill:false}],
['pixel','Pixel','mono tiret séparateur espacé',{style:'digital',font:'mono',sep:'-',track:4,wt:700,color:'#22e5ff',tcol:'c',radius:0}],
['pendule','Pendule','balancier classique romain',{style:'analog',an:'sway',nums:'roman',font:'serif',color:'#ff8fa3',color2:'#ff8fa3',hands:'classic',dial:'PENDULE'}]
);
const PM=PRESETS.map(([id,n,t,o])=>({id,n,t,o}));
const pm=id=>PM.find(m=>m.id===id).o;
const mk=(name,tz,i=0,o={})=>({...DEF,id:uid(),name,tz,color:COLORS[i%8],color2:COLORS[(i+3)%8],style:STYLES[i%4][0],...o});
const mp=(name,tz,id)=>({...DEF,id:uid(),name,tz,...pm(id)});
const base=()=>({v:3,zoom:1,theme:'encre',models:[],fm:[],set:{bg:true,head:true,favicon:true,title:true,dens:'normal',sort:'manual',defStyle:'analog',def24:true,sync:true,lang:'fr-FR',fsSwipe:true,fsHud:true,fsWake:true,fsMode:'models',fsAuto:0,ruler:true,grain:true,round:-1},clocks:[mp('Chez moi',LOCAL,'atelier'),mp('Tokyo','Asia/Tokyo','neon'),mp('New York','America/New_York','flipper'),mp('Londres','Europe/London','romaine'),mp('Sydney','Australia/Sydney','arcs')]});
const CYC=['atelier','flipper','arcs','neon','romaine','laiton'];
function fix(x){const b=base();x=x&&Array.isArray(x.clocks)?x:b;x.set={...b.set,...x.set};x.models=x.models||[];x.fm=x.fm||[];
 if((x.v||0)<3){x.clocks=x.clocks.map((c,i)=>({...DEF,...pm(CYC[i%CYC.length]),id:c.id||uid(),name:c.name,tz:c.tz,note:c.note||'',fav:!!c.fav}));x.models=[];x.fm=x.fm.filter(id=>PM.some(m=>m.id===id));x.theme='encre';x.v=3}
 x.clocks=x.clocks.map(c=>({...DEF,...c}));x.zoom=x.zoom||1;if(!THEMES[x.theme])x.theme='encre';return x}
let raw=null;try{raw=JSON.parse(localStorage.getItem(KEY))}catch(e){}
let S=fix(raw);
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S,(k,v)=>k[0]==='_'?undefined:v))}catch(e){}};
function toast(t){const e=$('#toast');e.textContent=t;try{if(!e.matches(':popover-open'))e.showPopover()}catch(x){}clearTimeout(toast.t);toast.t=setTimeout(()=>{try{e.hidePopover()}catch(x){}},2200)}

/* liste des villes */
{let h=CITIES.map(c=>`<option value="${c[0]} (${c[1]})">`).join('');
 try{h+=Intl.supportedValuesOf('timeZone').filter(t=>!CITIES.some(c=>c[1]===t)).map(t=>`<option value="${t}">`).join('')}catch(e){}
 $('#cl').innerHTML=h}

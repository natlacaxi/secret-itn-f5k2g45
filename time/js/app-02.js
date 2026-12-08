const THEMES={encre:['#0c0c10','#f3efe8','#15151b','#ff5a36','#16100e','dark'],papier:['#ece7dd','#17140f','#f7f3ea','#e4431f','#ffffff','light'],minuit:['#070b1a','#e8ecff','#0d1330','#7aa2ff','#071030','dark'],olive:['#0a100b','#e9efdd','#121a13','#c6f24e','#10160a','dark'],dusk:['#1a0d12','#fbe9e4','#24131a','#ff8fa3','#2a0a12','dark'],sable:['#e3d8c3','#1d1810','#efe6d4','#2a5bd7','#ffffff','light'],graphite:['#111214','#ececec','#1a1b1e','#d4a85a','#1a1306','dark']};
const PRESETS=[
['atelier','Atelier','analogique classique sobre vermillon',{}],
['gare','Horloge de gare','gare sncf trotteuse rouge chiffres',{style:'analog',nums:'arabic',hands:'bold',color:'#f3efe8',color2:'#e30613',smooth:false,glow:15}],
['romaine','Romaine','chiffres romains laiton élégant',{style:'analog',nums:'roman',font:'serif',color:'#d4a85a',color2:'#d4a85a',ticks:'dots',hands:'classic'}],
['bauhaus','Bauhaus','géométrique jaune rouge gras',{style:'analog',color:'#ffcc00',color2:'#e63946',ticks:'dots',hands:'bold',radius:6,border:'none',font:'disp'}],
['epure','Épure','minimal fin transparent digital',{style:'digital',color:'#f3efe8',color2:'#8a8780',sec:false,bg:'clear',border:'none',glow:0}],
['flipper','Flip classique','flip tuiles mécanique rétro',{style:'flip',color:'#ff5a36',font:'disp'}],
['flipjaune','Flip Jaune','flip tuiles jaune',{style:'flip',color:'#ffcc00',font:'disp',bg:'grad'}],
['arcs','Arcs','anneaux arcs vermillon',{style:'ring',color:'#ff5a36',color2:'#ffb199'}],
['arcsolive','Arcs Olive','anneaux vert citron',{style:'ring',color:'#c6f24e',color2:'#7fb069',bg:'grad'}],
['neon','Néon Tokyo','néon cyan rose nuit',{style:'neon',color:'#22e5ff',color2:'#ff3cac',font:'mono',glow:100,border:'spin'}],
['braise','Braise','néon orange feu',{style:'neon',color:'#ff7a1a',color2:'#ff2d2d',font:'disp',glow:100}],
['terminal','Terminal','console vert hacker mono',{style:'digital',color:'#4ade80',color2:'#4ade80',font:'mono',radius:4,date:false}],
['editorial','Éditorial','mots lettres phrase serif',{style:'words',font:'serif',color:'#ff5a36',bg:'clear'}],
['douces','Lettres douces','mots lettres arrondi doux',{style:'words',font:'round',color:'#ff8fa3',bg:'grad',radius:36}],
['barres','Barres fines','barres progression bleu',{style:'bars',color:'#7aa2ff',color2:'#b7c7ff'}],
['bureau','Bureau','barres laiton mono travail',{style:'bars',color:'#d4a85a',font:'mono',radius:12}],
['xxl','XXL','grand large géant digital',{style:'digital',span:2,font:'disp',color:'#ff5a36',sub:false,glow:60}],
['ligne','Ligne claire','digital serif trait sobre',{style:'digital',font:'serif',color:'#f3efe8',bg:'clear',radius:0}],
['laiton','Laiton','digital serif doré luxe',{style:'digital',font:'serif',color:'#d4a85a',color2:'#f3d28a',glow:60}],
['givre','Givre','analogique bleu glace voile',{style:'analog',color:'#7aa2ff',color2:'#b7c7ff',bg:'glass'}],
['sakura','Sakura','digital rose pastel arrondi',{style:'digital',font:'round',color:'#ff8fa3',color2:'#ffd0d9',bg:'grad',radius:40}],
['chrono','Chrono','sport jaune rouge condensé',{style:'analog',nums:'arabic',hands:'bold',font:'cond',color:'#ffcc00',color2:'#ff5a36',border:'spin'}],
['crepuscule','Crépuscule','anneaux orange rose coucher',{style:'ring',color:'#ff8a3d',color2:'#ff3d81',bg:'grad'}],
['fantome','Fantôme','discret transparent gris',{style:'digital',color:'#cfcfcf',color2:'#888888',bg:'clear',border:'none',glow:0,sec:false}]
];
Object.assign(DEF,{wt:0,scale:100,track:0,tcol:'auto',txc:'#ffffff',surf:'#15151b',an:'none',sep:':',zero:true,blink:true,dfmt:'long',nm:true,nmcase:'up',nmpos:'top',dial:'TALCOTIME',fill:true,bw:1,pd:100});
LOOK.length=0;LOOK.push(...Object.keys(DEF).filter(k=>k!=='note'&&k!=='fav'));
SEL.bg[1].push(['custom','Couleur perso']);

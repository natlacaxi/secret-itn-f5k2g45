function importFiles(list){
 let last=null;
 [...list].forEach(f=>{
  const r=new FileReader();
  r.onload=()=>{
   const txt=String(r.result),n=f.name;
   if(/\.json$/i.test(n)){
    try{const d=JSON.parse(txt),fl=Array.isArray(d.folders)?d.folders:(Array.isArray(d.files)?[d]:null);
     if(!fl)throw 0;
     fl.forEach(x=>{if(!x||!Array.isArray(x.files)||!x.files.length)return;const nf={id:uid(),name:String(x.name||'Importé'),open:true,files:x.files.map(y=>({id:uid(),name:String(y.name||'fichier.html'),content:String(y.content||'')}))};ws.folders.push(nf);last=nf});
     toast('Dossiers importés')}catch(e){alert('Fichier .json non reconnu : '+n);return}
   }else if(/\.(css|jsx?|py|cpp|cc|cxx|kt)$/i.test(n)){
    const F=cf();let nm=n;if(F.files.some(x=>x.name===nm))nm=uid().slice(0,3)+'-'+nm;
    const x={id:uid(),name:nm,content:txt};F.files.push(x);last={id:F.id,files:[x]};toast(nm+' ajouté')
   }else if(/\.(html?|txt)$/i.test(n)){
    const nf={id:uid(),name:n.replace(/\.[^.]+$/,'')||'Importé',open:true,files:[{id:uid(),name:'index.html',content:txt}]};ws.folders.push(nf);last=nf;toast('Page importée')
   }else{toast('Type de fichier non pris en charge : '+n);return}
   if(last)openFile(last.id,last.files[0].id);
  };
  r.readAsText(f);
 });
}
$('#imp').onclick=()=>$('#file').click();
$('#file').onchange=e=>{importFiles(e.target.files);e.target.value=''};
const drop=$('#drop');let dc=0;
addEventListener('dragenter',e=>{e.preventDefault();dc++;drop.classList.add('on')});
addEventListener('dragleave',()=>{if(--dc<=0){dc=0;drop.classList.remove('on')}});
addEventListener('dragover',e=>e.preventDefault());
addEventListener('drop',e=>{e.preventDefault();dc=0;drop.classList.remove('on');if(e.dataTransfer.files.length)importFiles(e.dataTransfer.files)});
// ---- PWA
let dip;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();dip=e;$('#install').style.display='inline-flex'});
const IOS=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
if(IOS&&!navigator.standalone)$('#install').style.display='inline-flex';
$('#install').onclick=async()=>{if(!dip){if(IOS)alert('Sur iPhone et iPad : touche le bouton Partager de Safari, puis « Sur l\'écran d\'accueil ».');return}dip.prompt();await dip.userChoice;dip=null;$('#install').style.display='none'};
addEventListener('appinstalled',()=>{$('#install').style.display='none'});
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('sw.js').catch(()=>{});
// ---- Démarrage
document.body.classList.toggle('side',!!P.side);
applyP();renderTabs();renderList();code.value=cfile().content;stats();run();

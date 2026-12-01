// ---- Panneau latéral
function renderList(){
 document.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('on',b.dataset.tab===P.tab));
 $('#filt').style.display=P.tab==='files'?'none':'block';
 document.querySelectorAll('[data-l]').forEach(b=>b.classList.toggle('on',+b.dataset.l===P.lvl));
 const L=$('#list');
 if(P.tab==='files'){
  L.innerHTML=ws.folders.map(F=>`<div class="fold"><div class="fh"><span data-a="tog" data-f="${F.id}">${F.open?'▾':'▸'} ${h(F.name)}</span><button class="ib" data-a="nf" data-f="${F.id}" title="Nouveau fichier">+</button><button class="ib" data-a="rf" data-f="${F.id}" title="Renommer le dossier">✎</button><button class="ib" data-a="df" data-f="${F.id}" title="Supprimer le dossier">×</button></div>${F.open?F.files.map(x=>`<div class="fi ${x.id===ws.cur.i?'on':''}" data-a="op" data-f="${F.id}" data-i="${x.id}"><span class="ty ${typeOf(x.name)}">${typeOf(x.name)}</span><span class="nm">${h(x.name)}</span><button class="ib" data-a="ri" data-f="${F.id}" data-i="${x.id}" title="Renommer">✎</button><button class="ib" data-a="di" data-f="${F.id}" data-i="${x.id}" title="Supprimer">×</button></div>`).join(''):''}</div>`).join('')
  +'<button class="act wide" data-a="nd">+ Nouveau dossier</button><button class="act wide danger" data-a="reset" style="margin-top:8px">Tout réinitialiser</button><p class="hint">Tout est enregistré automatiquement dans ce navigateur. Exportez en .json pour sauvegarder ou changer d\'appareil.</p>';
  return;
 }
 const q=P.q.toLowerCase();
 const ok=(o,x)=>(P.lvl<0||o.l===P.lvl)&&(!q||(o.n+' '+(o.d||'')+' '+x).toLowerCase().includes(q));
 const none='<p class="hint">Aucun résultat.</p>';
 L.innerHTML=P.tab==='lib'
  ?LIB.map((s,n)=>ok(s,s.t+' '+(LN[s.t]||'')+' '+s.c+' '+(s.x||'').replace(/<[^>]+>/g,' '))?`<div class="bl"><div class="bh"><b>${h(s.n)}</b><em class="lv l${s.l}">${LV[s.l]}</em></div><p>${h(s.d)}</p><pre>${h(s.c)}</pre>${s.x?`<details class="how"><summary>Comment ça marche ?</summary><div>${s.x}</div></details>`:''}<div class="br"><span class="ty ${s.t}">${s.t}</span><button class="act" data-a="ins" data-k="${n}">Insérer</button><button class="act" data-a="cp" data-k="${n}">Copier</button></div></div>`:'').join('')||none
  :GUIDES.map(g=>ok(g,g.b.replace(/<[^>]+>/g,' '))?`<details class="gd"><summary><em class="lv l${g.l}">${LV[g.l]}</em> ${h(g.n)}</summary><div>${g.b}</div></details>`:'').join('')||none;
}
$('#list').onclick=e=>{
 const b=e.target.closest('[data-a]');if(!b)return;
 const {a,f,i,k}=b.dataset,F=ws.folders.find(x=>x.id===f);
 if(a==='tog'){F.open=!F.open;renderList();persist()}
 else if(a==='op'){openFile(f,i);if(innerWidth<=720)side(false)}
 else if(a==='nf')addFile(f);
 else if(a==='rf'){const n=askName('Nom du dossier',F.name);if(n){F.name=n;renderList();stats();persist()}}
 else if(a==='df'){if(ws.folders.length<2){alert('Gardez au moins un dossier.');return}
  if(!confirm('Supprimer le dossier « '+F.name+' » et tous ses fichiers ?'))return;
  ws.folders=ws.folders.filter(x=>x.id!==f);if(ws.cur.f===f)ws.cur={f:ws.folders[0].id,i:ws.folders[0].files[0].id};openFile(ws.cur.f,ws.cur.i)}
 else if(a==='ri'){const x=F.files.find(y=>y.id===i),n=askName('Nom du fichier',x.name);if(n){if(F.files.some(y=>y.name===n&&y!==x)){alert('Ce nom existe déjà.');return}x.name=n;renderTabs();renderList();stats();persist();run()}}
 else if(a==='di')delFile(f,i);
 else if(a==='nd'){const n=askName('Nom du dossier','Nouveau projet');if(n){const d=confirm('Projet React ? OK = React (JSX), Annuler = HTML / CSS / JS classique')?newReact(n):newFolder(n);ws.folders.push(d);openFile(d.id,d.files[0].id)}}
 else if(a==='reset')resetAll();
 else if(a==='ins')insertSnippet(+k);
 else if(a==='cp'){navigator.clipboard&&navigator.clipboard.writeText(LIB[+k].c).then(()=>toast('Code copié')).catch(()=>toast('Copie impossible'))}
};

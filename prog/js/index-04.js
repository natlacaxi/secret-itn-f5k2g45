code.addEventListener('keydown',e=>{if(e.key==='Tab'){e.preventDefault();code.setRangeText('  ',code.selectionStart,code.selectionEnd,'end');code.dispatchEvent(new Event('input'))}});
// ---- Fichiers et onglets
function openFile(f,i){ws.cur={f,i};code.value=cfile().content;stats();renderTabs();renderList();persist();run()}
function renderTabs(){
 const f=cf(),c=cfile();
 $('#runb').style.display=isProg(c.name)?'inline-flex':'none';
 $('#tabs').innerHTML=f.files.map(x=>`<button class="tab ${x.id===c.id?'on':''}" data-i="${x.id}">${h(x.name)}<i data-del="${x.id}" title="Supprimer">×</i></button>`).join('')+'<button class="tab" data-new="1" title="Nouveau fichier">+</button>';
}
$('#tabs').onclick=e=>{
 const d=e.target.closest('[data-del]');if(d){delFile(cf().id,d.dataset.del);return}
 if(e.target.closest('[data-new]')){addFile(cf().id);return}
 const t=e.target.closest('[data-i]');if(t)openFile(cf().id,t.dataset.i);
};
function askName(msg,def){let n=prompt(msg,def);if(!n)return null;n=n.trim().replace(/[\\/]/g,'-');return n||null}
function addFile(fid){
 const F=ws.folders.find(x=>x.id===fid);let n=askName('Nom du fichier (ex. page.html, style2.css, App.jsx, main.py, main.cpp, main.kt)','nouveau.html');if(!n)return;
 if(!/\.(html?|css|jsx?|py|cpp|cc|cxx|kt)$/i.test(n))n+='.html';
 if(F.files.some(x=>x.name===n)){alert('Ce nom existe déjà dans ce dossier.');return}
 const x={id:uid(),name:n,content:''};F.files.push(x);F.open=true;openFile(F.id,x.id);
}
function delFile(fid,iid){
 const F=ws.folders.find(x=>x.id===fid),x=F.files.find(y=>y.id===iid);
 if(F.files.length<2){alert('Un dossier doit garder au moins un fichier.');return}
 if(!confirm('Supprimer « '+x.name+' » ?'))return;
 F.files=F.files.filter(y=>y.id!==iid);
 if(ws.cur.i===iid)ws.cur={f:fid,i:F.files[0].id};
 openFile(ws.cur.f,ws.cur.i);
}

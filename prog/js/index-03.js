async function runCpp(code,lines,add,ctl){
 const post=c=>fetch('https://wandbox.org/api/compile.json',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({compiler:c,code,stdin:lines.join('\n'),'compiler-option-raw':'-std=c++20\n-O1',save:false}),signal:ctl.signal});
 add('s','Compilation en ligne (Wandbox)…\n');
 let r=await post('gcc-head');
 if(!r.ok){const l=await (await fetch('https://wandbox.org/api/list.json',{signal:ctl.signal})).json();const c=l.filter(x=>x.language==='C++'&&/^gcc-\d/.test(x.name)).pop();if(!c)throw new Error('Aucun compilateur C++ disponible');r=await post(c.name)}
 if(!r.ok)throw new Error('Wandbox a répondu '+r.status);
 const d=await r.json();
 if(d.compiler_error)add('e',d.compiler_error);else if(d.compiler_message&&String(d.status)!=='0')add('e',d.compiler_message);
 if(d.program_output)add('o',d.program_output);
 if(d.program_error)add('e',d.program_error);
 add('s','\nCode de sortie : '+(d.status===undefined?'?':d.status)+'\n');
}
async function runKt(code,lines,add,ctl){
 add('s','Compilation en ligne (Kotlin Playground)…\n');
 let v='1.9.24';
 try{const vs=await (await fetch('https://api.kotlinlang.org/versions',{signal:ctl.signal})).json();const s=vs.find(x=>x.latestStable)||vs[vs.length-1];if(s&&s.version)v=s.version}catch(e){if(e.name==='AbortError')throw e}
 const r=await fetch('https://api.kotlinlang.org/api/'+v+'/compiler/run',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({args:'',files:[{name:'File.kt',text:code}]}),signal:ctl.signal});
 if(!r.ok)throw new Error('Kotlin Playground a répondu '+r.status);
 const d=await r.json();
 Object.values(d.errors||{}).flat().filter(x=>x.severity==='ERROR').forEach(x=>add('e',(x.interval?'ligne '+(x.interval.start.line+1)+' : ':'')+x.message+'\n'));
 const tx=document.createElement('textarea'),dec=z=>{tx.innerHTML=z;return tx.value};
 (d.text||'').split(/(<(?:out|err)Stream>[\s\S]*?<\/(?:out|err)Stream>)/).forEach(p=>{if(!p)return;add(p.startsWith('<errStream>')?'e':'o',dec(p.replace(/<\/?(?:out|err)Stream>/g,'')))});
 if(d.exception)add('e',d.exception.fullName+': '+(d.exception.message||'')+'\n');
}
async function execute(){
 const f=cfile(),t=typeOf(f.name);
 if(!isProg(f.name))return;
 if(job){job.stop();return}
 const o=outs[f.id]={segs:[],state:'En cours…'},ctl=new AbortController();
 const add=(c,m)=>{o.segs.push({c,m});if(cfile()===f)showCons(f)};
 const done=z=>{o.state=z;job=null;setRunBtn(false);if(cfile()===f)showCons(f)};
 job={stop:()=>{ctl.abort();if(pyw){pyw.terminate();pyw=null}done('Arrêté')}};
 setRunBtn(true);showCons(f);
 try{
  let lines=[];
  if((t==='py'||t==='cpp')&&/input\s*\(|\bcin\b|scanf|getline/.test(f.content)){const z=prompt('Ce programme lit des entrées. Tapez-les séparées par ; (une par ligne)','');if(z===null){done('Annulé');return}lines=z.split(';')}
  await (t==='py'?runPy:t==='cpp'?runCpp:runKt)(f.content,lines,add,ctl);
  if(job)done('Terminé');
 }catch(e){if(e.name==='AbortError')return;add('e','\nErreur : '+e.message+(/fetch|network|load/i.test(e.message)?' (vérifiez la connexion internet)':'')+'\n');if(job)done('Échec')}
}
$('#runb').onclick=execute;
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();execute()}});
function stats(){
 const v=code.value,l=v.split('\n').length;
 $('#st0').textContent=cf().name+' / '+cfile().name;
 $('#st1').textContent=l+(l>1?' lignes':' ligne');
 $('#st2').textContent=v.length+(v.length>1?' caractères':' caractère');
 let n='';for(let i=1;i<=l;i++)n+=i+'\n';gut.textContent=n;gut.scrollTop=code.scrollTop;
}
code.addEventListener('input',()=>{cfile().content=code.value;stats();$('#st3').textContent='…';clearTimeout(timer);timer=setTimeout(()=>{run();persist()},180)});
code.addEventListener('scroll',()=>{gut.scrollTop=code.scrollTop});

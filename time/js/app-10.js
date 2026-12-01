const ctl=k=>SEL[k]?`<div><label for="f_${k}">${SEL[k][0]}</label><select id="f_${k}">${SEL[k][1].map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select></div>`
 :RNG[k]?`<div><label for="f_${k}">${RNG[k][0]}</label><input type="range" id="f_${k}" min="${RNG[k][1]}" max="${RNG[k][2]}" step="${RNG[k][3]||1}" style="width:100%"></div>`
 :CHK[k]?`<div class="cc"><label class="ck"><input type="checkbox" id="f_${k}"> ${CHK[k]}</label></div>`
 :TXT[k]?`<div><label for="f_${k}">${TXT[k]}</label><input type="text" id="f_${k}" maxlength="18"></div>`:'';
dlg.innerHTML=`<h2 id="dh"></h2><div class="pv" id="pv"></div>
<div class="row"><button class="b" id="dmod">Modèles</button><button class="b" id="drnd">Surprends-moi</button></div>
<label for="dc">Ville ou fuseau horaire</label><input id="dc" type="text" list="cl" autocomplete="off" placeholder="Tokyo, Asia/Tokyo…">
<div class="fg"><div><label for="dn">Nom affiché</label><input id="dn" type="text" maxlength="28" placeholder="Ex. Chez mamie"></div><div><label for="dno">Note</label><input id="dno" type="text" maxlength="40" placeholder="Ex. Papy 👴"></div></div>
<label>Style</label><div class="row" id="styles">${STYLES.map(([v,t])=>`<button class="b chip" data-s="${v}">${t}</button>`).join('')}</div>
<label>Couleurs</label><div class="row" id="cols">${COLORS.map(c=>`<button class="sw" data-c="${c}" style="background:${c}" aria-label="${c}"></button>`).join('')}</div>
<div class="row cpick">${Object.entries(COLS).map(([k,t])=>`<label class="cp"><input type="color" id="f_${k}"><span>${t}</span></label>`).join('')}</div>
${GROUPS.map(([t,ks,o])=>`<details class="gp"${o?' open':''}><summary>${t}</summary><div class="fg">${ks.map(ctl).join('')}</div></details>`).join('')}
<div class="foot"><button class="b del" id="del">Supprimer</button><button class="b" id="dsave">En modèle</button><button class="b" id="no">Annuler</button><button class="b main" id="ok">Enregistrer</button></div>`;
const hi=()=>document.querySelectorAll('.sw').forEach(s=>s.classList.toggle('on',s.dataset.c===$('#f_color').value));
function pickSty(s){sty=s;document.querySelectorAll('#styles .chip').forEach(b=>b.classList.toggle('on',b.dataset.s===s))}
function setForm(c){$('#dn').value=c.name||'';$('#dno').value=c.note||'';pickSty(c.style);
 for(const k in COLS)$('#f_'+k).value=c[k];for(const k in SEL)$('#f_'+k).value=c[k];for(const k in RNG)$('#f_'+k).value=c[k];
 for(const k in CHK)$('#f_'+k).checked=!!c[k];for(const k in TXT)$('#f_'+k).value=c[k]||'';hi()}
function getForm(){const o={name:$('#dn').value.trim(),note:$('#dno').value.trim(),style:sty};
 for(const k in COLS)o[k]=$('#f_'+k).value;for(const k in SEL)o[k]=k==='span'?+$('#f_'+k).value:$('#f_'+k).value;
 for(const k in RNG)o[k]=+$('#f_'+k).value;for(const k in CHK)o[k]=$('#f_'+k).checked;for(const k in TXT)o[k]=$('#f_'+k).value;return o}
function pvR(){const f=getForm(),r=resolve($('#dc').value),c={...DEF,...f,id:'pv',tz:r?r.tz:LOCAL,name:f.name||(r?r.name:'Aperçu')};
 const e=buildCard(c,'pv');e.dataset.sp=1;$('#pv').replaceChildren(e);live.set('pv',{c,e})}
dlg.addEventListener('input',pvR);dlg.addEventListener('change',pvR);
dlg.onclose=()=>live.delete('pv');
$('#cols').onclick=e=>{const b=e.target.closest('.sw');if(b){$('#f_color').value=b.dataset.c;hi();pvR()}};
$('#styles').onclick=e=>{const b=e.target.closest('.chip');if(b){pickSty(b.dataset.s);pvR()}};
$('#dn').oninput=()=>$('#dn').dataset.auto='0';
$('#dc').onchange=()=>{const r=resolve($('#dc').value);if(r){$('#dc').value=label(r.tz);if($('#dn').dataset.auto!=='0')$('#dn').value=r.name;pvR()}};
function openEd(id){ed=id?S.clocks.find(c=>c.id===id):null;
 const c=ed||mk('','',S.clocks.length,{h24:S.set.def24,style:S.set.defStyle});
 $('#dh').textContent=ed?'Modifier l’horloge':'Nouvelle horloge';
 $('#dc').value=ed?label(ed.tz):'';$('#dn').dataset.auto=ed?'0':'1';setForm(c);$('#del').hidden=!ed;pvR();dlg.showModal()}
$('#add').onclick=()=>openEd(null);
$('#no').onclick=()=>dlg.close();

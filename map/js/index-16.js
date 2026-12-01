map.on('click',()=>{$('#qr').innerHTML='';document.activeElement?.blur?.()});
const _sp=showPlace;showPlace=function(p,f){_sp(p,f);wiki(p)};
async function wiki(p){const w=p.x&&p.x.wikipedia;if(!w||!/^[a-z-]+:/.test(w))return;const[l,...t]=w.split(':'),e=$('#place');try{const j=await(await fetch(`https://${encodeURIComponent(l)}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(t.join(':').replace(/ /g,'_'))}`)).json();if(!j.extract||cur!==p)return;e.insertAdjacentHTML('afterbegin',(j.thumbnail?`<img src="${esc(j.thumbnail.source)}" alt="" style="width:100%;max-height:170px;object-fit:cover;border-radius:14px;margin-bottom:10px">`:'')+'')
;e.querySelector('h3').insertAdjacentHTML('afterend',`<p style="margin:6px 0">${esc(j.extract.length>240?j.extract.slice(0,237)+'…':j.extract)} <a href="${esc(j.content_urls?.desktop?.page||'#')}" target="_blank" rel="noopener">Wikipédia</a></p>`)}catch(err){}}

/* Firebase : comptes, synchronisation, signalements partagés */
const FBC={apiKey:"AIzaSyDjGRuEWDzbxuzFEdcdG465TRdV5KXRcAA",authDomain:"itn-5-fd577.firebaseapp.com",databaseURL:"https://itn-5-fd577-default-rtdb.europe-west1.firebasedatabase.app",projectId:"itn-5-fd577",storageBucket:"itn-5-fd577.firebasestorage.app",messagingSenderId:"644450805208",appId:"1:644450805208:web:0451fbbe95848ec2417ead",measurementId:"G-PJBNGP9VG1"};
const ADM=['anton','talco'];
let FB=null,fbBusy=0,me=null,cpT=0;S.trips=Array.isArray(S.trips)?S.trips:[];
const rf=p=>FB.db.ref(FB.rdb,p),arr=x=>x?Object.values(x):[];
const needLogin=m=>{toast(m);openAcc()};

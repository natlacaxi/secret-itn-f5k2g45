
/* Stockage bloqué (mode privé, navigateur de messagerie, cookies tiers refusés) : repli en mémoire pour ne pas planter. */
(function(){["localStorage","sessionStorage"].forEach(function(k){try{window[k].getItem("_t")}catch(e){var m={};try{Object.defineProperty(window,k,{configurable:true,value:{getItem:function(a){return a in m?m[a]:null},setItem:function(a,v){m[a]=String(v)},removeItem:function(a){delete m[a]},clear:function(){m={}},key:function(i){return Object.keys(m)[i]||null},get length(){return Object.keys(m).length}}})}catch(_){}}})})();

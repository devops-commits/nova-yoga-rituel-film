const $=q=>document.querySelector(q), panes=$('.panes'),frames=[...panes.querySelectorAll('iframe')],pass=$('#pass'),format=$('#format');
const views={intro:['hero','.welcome-copy'],appuis:['hero','.foundations-head'],vivante:['hero','#accompagnement-intro'],yoga:['pratiques-page','#ayur-yoga .source-copy'],accomp:['accompagnements-page','#accompagnement .source-copy'],experience:['direction','#direction-script'],carnet:['carnet','#carnet-direction-heading']};
const init=new URLSearchParams(location.search).get('vue');if(views[init])pass.value=init;
function show(f){
 const w=f.contentWindow,d=f.contentDocument,key=pass.value;if(!w?.go||!d?.getElementById('accueil'))return;
 const [route,sel]=views[key];if(route==='direction'||route==='carnet'){w.renderRoute('7.5');if(route==='carnet')w.renderCarnet('7.5')}
 w.go(route,false,'replace');let el=d.querySelector(sel);if(!el)return;
 if(el.closest('details'))el.closest('details').open=true;
 if(key==='experience'&&el.hidden)d.querySelector('#toggleDirectionScript').click();
 const align=()=>{if(pass.value!==key||!f.getBoundingClientRect().width)return;let top=el.getBoundingClientRect().top+w.scrollY-(d.querySelector('.site-header')?.getBoundingClientRect().height||0)-10;w.scrollTo({top:Math.max(0,top),behavior:'instant'})};
 d.fonts.ready.then(()=>w.requestAnimationFrame(()=>{align();w.setTimeout(align,400)}));
}
function jump(){panes.classList.toggle('device',format.value==='phone');frames.forEach(show)}
for(let i=0;i<2;i++){const b=$(i?'#apres':'#avant');b.onclick=()=>{frames.forEach((f,j)=>{f.parentNode.classList.toggle('on',i===j);$(j?'#apres':'#avant').setAttribute('aria-pressed',String(i===j))});show(frames[i])}}
pass.onchange=()=>{const url=new URL(location.href);url.searchParams.set('vue',pass.value);history.replaceState(null,'',url);jump()};
format.onchange=jump;for(let i=0;i<2;i++){const f=frames[i];f.onload=()=>show(f);f.src=i?'lecture-avenir.html':'lecture-mulish.html'}
// Local-only comparison against two unrelated fallback metrics; no measurements leave the device.
(function(){
 const ctx=document.createElement('canvas').getContext('2d');if(!ctx)return;
 const sample='À votre rythme : Éclore, percevoir… MW 012345 éèôç.';
 const width=stack=>{ctx.font='400 37px '+stack;return ctx.measureText(sample).width};
 const hasFamily=name=>['monospace','serif'].every(f=>Math.abs(width('"'+name+'",'+f)-width(f))>.1);
 const label=hasFamily('Avenir Next')?'Avenir Next':hasFamily('Segoe UI')?'Segoe UI':'la police de secours (Arial ou son équivalent système)';
 document.querySelector('#font').textContent='Sur cet appareil, le test de lecture indique '+label+'. Aucun fichier Avenir Next n’est téléchargé.';
})();

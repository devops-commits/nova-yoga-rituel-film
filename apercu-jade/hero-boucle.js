(()=>{
 const hero=document.getElementById('hero'),film=hero.querySelector('.hero-film');
 const video=film.querySelector('video'),button=hero.querySelector('#hero-movement');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const key='nova.hero.motion.v1';
 let choice;
 try{choice=localStorage.getItem(key)}catch{}
 let wanted=!reduced.matches&&choice!=='still';
 let visible=false,running=false,serial=0,frame=0,source;
 const label=()=>{
   button.dataset.running=String(wanted);
   button.title=wanted?'Mettre en pause et afficher la goutte fixe':'Lire le film en boucle';
   button.setAttribute('aria-label',button.title);
 };
 function stop(){
   ++serial;running=false;cancelAnimationFrame(frame);
   video.pause();film.dataset.visible='false';
   label();
 }
 // La première image demeure sous le film. La dernière demi-seconde
 // la dévoile progressivement, sans couper ni remonter le fichier.
 function blend(){
   if(!running)return;
   const left=video.duration-video.currentTime;
   if((left<.56)!==(video.dataset.fading==="true"))video.dataset.fading=String(left<.56);
   const x=Math.min(1,Math.max(0,left/.56));
   const opacity=Number.isFinite(x)?x*x*(3-2*x):1;
   if(opacity!==1||video.style.getPropertyValue('--blend')!=='1')
     video.style.setProperty('--blend',String(opacity));
   frame=requestAnimationFrame(blend);
 }
 function fallback(){wanted=false;stop()}
 async function start(){
   if(running)return;
   running=true;
   const id=++serial;
   video.muted=true;
   try{
     if(!video.hasAttribute('src')||video.error){
       source??=fetch(video.dataset.src).then(r=>{if(!r.ok)throw Error();return r.blob()}).then(b=>URL.createObjectURL(b)).catch(()=>video.dataset.src);
       const url=await source;
       if(id!==serial)return;
       video.src=url;
     }
     video.currentTime=0;
     await video.play();
     if(id!==serial)return;
     blend();film.dataset.visible='true';
   }catch{if(id===serial)fallback()}
 }
 function refresh(){
   label();
   if(wanted&&visible&&!document.hidden)start();else stop();
 }
 button.onclick=()=>{
   wanted=!wanted;
   try{localStorage.setItem(key,wanted?'play':'still')}catch{}
   refresh();
 };
 video.addEventListener('error',fallback);
 video.addEventListener('pause',()=>{if(running&&video.paused&&!document.hidden&&visible&&!video.ended)fallback()});
 reduced.addEventListener('change',e=>{if(e.matches){wanted=false;refresh()}});
 document.addEventListener('visibilitychange',refresh);
 window.addEventListener('pagehide',stop);
 window.addEventListener('pageshow',refresh);
 button.hidden=false;label();
 if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
   visible=entry.isIntersecting;refresh();
 }).observe(hero);
 else{visible=true;refresh()}
})();

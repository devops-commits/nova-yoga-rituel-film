(() => {
  const box=document.querySelector('#ny-ecoute');
  const toggle=document.querySelector('.aube-son');
  const track=box.querySelector('audio'), play=box.querySelector('.ny-play');
  const water=box.querySelector('.ny-eau'), seek=box.querySelector('input');
  const error=box.querySelector('.ny-erreur');
  const menu=document.querySelector('.aube-menu');
  const silence=document.querySelector('#pilote-silence');
  const pages=['portes','porte1','pilote-42','questions'].map(id=>document.getElementById(id));
  const active=()=>pages.find(s=>s.classList.contains('active'));
  const flowing=()=>water.getAttribute('aria-pressed')==='true';
  const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
  function display(){
    const playing=!track.paused && !track.ended;
    toggle.dataset.son=playing||flowing()?'oui':'non';
    toggle.setAttribute('aria-label',playing?'Peacility en cours · Lecteur audio':flowing()?'Ambiance de l’eau en cours · Lecteur audio':pages[0]===active()?'Écouter Peacility ou l’eau':'Lecteur audio · Peacility');
    play.classList.toggle('en-cours',playing);
    play.setAttribute('aria-label',playing?'Mettre Peacility en pause':track.currentTime&&!track.ended?'Reprendre Peacility':'Écouter Peacility');
  }
  function progress(){
    if(!Number.isFinite(track.duration))return;
    seek.disabled=false;
    seek.max=track.duration;
    seek.value=track.currentTime;
    seek.setAttribute('aria-valuetext',clock(track.currentTime)+' sur '+clock(track.duration));
    seek.previousElementSibling.textContent=clock(track.currentTime);
    seek.nextElementSibling.textContent=clock(track.duration);
  }
  function close(focus=false){
    box.hidden=true;
    toggle.setAttribute('aria-expanded','false');
    if(focus)toggle.focus({preventScroll:true});
  }
  toggle.onclick=()=>{
    if(!box.hidden)return close(true);
    menu.setAttribute('aria-expanded','false');
    box.hidden=false;
    toggle.setAttribute('aria-expanded','true');
    play.focus({preventScroll:true});
  };
  box.querySelector('.ny-fermer').onclick=()=>close(true);
  for(const type of ['pointerdown','focusin'])document.addEventListener(type,e=>{
    if(!box.hidden&&!box.contains(e.target)&&!toggle.contains(e.target))close();
  });
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!box.hidden){e.stopPropagation();close(true);}},true);
  const hush=()=>{if(flowing())water.click();};
  function pauseOthers(){
    document.querySelectorAll('audio,video').forEach(el=>{if(el!==track&&!el.paused)el.pause();});
  }
  // Un seul lecteur indépendant, conservé entre les trois écrans du parcours.
  play.onclick=async()=>{
    if(!track.paused)return track.pause();
    error.textContent='';
    hush();
    pauseOthers();
    try {await track.play();}
    catch(e){if(e.name!=='AbortError')error.textContent='Lecture indisponible. Réessayez dans un instant.';}
    display();
  };
  water.addEventListener('click',()=>{if(!flowing()){track.pause();pauseOthers();}},true);
  new MutationObserver(display).observe(water,{attributes:true,attributeFilter:['aria-pressed']});
  seek.oninput=()=>{track.currentTime=Number(seek.value);progress();};
  for(const type of ['timeupdate','loadedmetadata','durationchange','seeked'])track.addEventListener(type,progress);
  for(const type of ['play','pause','ended','error'])track.addEventListener(type,display);
  document.addEventListener('play',e=>{
    if(e.target===track){if(!active()||document.hidden)track.pause();return;}
    if(e.target instanceof HTMLMediaElement&&!e.target.muted){track.pause();hush();}
  },true);
  silence.addEventListener('toggle',()=>{if(silence.open)track.pause();});
  const update=()=>{close();if(!active())track.pause();display();};
  const observer=new MutationObserver(update);
  for(const page of pages)observer.observe(page,{attributes:true,attributeFilter:['class']});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)track.pause();});
  window.addEventListener('pagehide',()=>track.pause());
  update();
})();

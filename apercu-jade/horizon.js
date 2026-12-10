(() => {
  const section = document.querySelector('#portes');
  const scene = section.querySelector('.aube');
  const find = name => scene.querySelector('.aube-' + name);
  const surface = find('surface'), sky = find('ciel'), water = find('eau');
  const question = find('message'), heading = question.querySelector('h2');
  const back = find('retour'), invite = find('invite'), art = find('art');
  const menu = document.querySelector('.aube-menu'), sound = document.querySelector('.ny-eau');
  const doors = window.NOVA_ROUTE_DATA.doors;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (x, min, max) => Math.min(max, Math.max(min, x));
  const active = () => section.classList.contains('active');
  const ctx = water.getContext('2d');
  const dawn = new Image();
  dawn.src = 'assets/aube.webp';
  const positions = [
    [.19,.599,.055],[.166,.484,.024],[.433,.524,.033],[.644,.463,.019],
    [.841,.488,.024],[.795,.563,.043],[.634,.713,.082]
  ];
  // Le contact le plus bas dans l’image est au premier plan.
  // Les indices de base suivent les entrées, ceux de positions gardent la phase des ondes.
  const base = [...positions].sort((a,b) => b[1]-a[1]);
  const entreeParPosition = positions.map(point => base.indexOf(point));
  let settling=false;
  let width, height, skyWidth, ratio, visible = true, frame, last = 0;
  let focus = -1, pending = -1, crossing = false, passage;
  let view = {x:.5, y:.55, zoom:1}, target = {...view};
  const lights = doors.map((door,i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'aube-lueur';
    button.setAttribute('aria-label',door.title);
    button.setAttribute('aria-controls','aube-question');
    button.setAttribute('aria-expanded','false');
    button.addEventListener('click', e => {
      if (e.detail && moved) return;
      approach(i);
    });
    surface.append(button);
    return button;
  });

  // Chaque position est un point de contact sur le plan d'eau.
  function project(i) {
    const [u,v,size] = base[i];
    const depth = (v-.42)/.30;
    const parallax = 1 + (depth-.45)*.15;
    const x = .5 + (u-.5)*view.zoom - (view.x-.5)*view.zoom*parallax;
    const y = .55 + (v-.55)*view.zoom - (view.y-.55)*view.zoom*parallax;
    const d = clamp(Math.min(width, height*.75)*size,12,56);
    const scale = 1 + (view.zoom-1)*(.72+depth*.28);
    return {x:x*width, y:y*height, d:d*scale};
  }
  function position() {
    const dx = (.5-view.x)*width*.19;
    const dy = (.55-view.y)*height*.055;
    sky.style.transform = 'translate('+dx+'px,'+dy+'px) scale('+(1.012+(view.zoom-1)*.18)+')';
    lights.forEach((b,i) => {
      const p=project(i);
      b.style.left=p.x+'px';
      b.style.top=(p.y-height*.32-p.d*.39)+'px';
      b.style.setProperty('--d',p.d+'px');
      b.hidden = b!==document.activeElement && (p.x < 0 || p.x > width || p.y < height*.39 || p.y > height*.815) && i!==focus && i!==pending;
    });
    back.hidden = focus<0 && pending<0 && Math.abs(target.zoom-1)<.01 && Math.abs(target.x-.5)<.01;
    invite.hidden = !back.hidden;
  }

  // La crête et le creux d'une onde accrochent alternativement le soleil et le ciel.
  function ripple(p, t, i) {
    const x=p.x, y=p.y-height*.41, d=p.d;
    const far = clamp((y/height-.035)*2.8,0,1);
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(1,.105+.072*far);
    const spread = d*(2.25 + .22*Math.sin(t*.66+i));
    const gleam = ctx.createRadialGradient(0,0,0,0,0,spread);
    gleam.addColorStop(0,'rgba(255,244,208,.88)');
    gleam.addColorStop(.28,'rgba(255,192,117,.41)');
    gleam.addColorStop(1,'rgba(255,222,174,0)');
    ctx.fillStyle=gleam;
    ctx.fillRect(-spread,-spread,spread*2,spread*2);
    for(let n=0;n<5;n++){
      const a=((t*.105+n/5+i*.147)%1);
      const r=d*(.42+a*3.1);
      const amplitude=Math.sin(Math.PI*a)*(1-a)*(.52+.28*far);
      ctx.beginPath();
      ctx.arc(0,0,r,0,Math.PI*2);
      ctx.lineWidth=Math.max(2,d*.115);
      ctx.strokeStyle='rgba(80,57,38,'+amplitude*.56+')';
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0,0,r+d*.12,.07,Math.PI-.07);
      ctx.strokeStyle='rgba(255,243,216,'+amplitude+')';
      ctx.lineWidth=Math.max(2,d*.093);
      ctx.stroke();
    }
    ctx.restore();
    // Un reflet discontinu, étiré et fractionné par les vaguelettes.
    const length = d*(1.9+far*.68);
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(1,length/d);
    const glow=ctx.createRadialGradient(0,0,0,0,0,d);
    glow.addColorStop(0,'rgba(255,235,184,.86)');
    glow.addColorStop(.4,'rgba(255,187,115,.39)');
    glow.addColorStop(1,'rgba(255,191,134,0)');
    ctx.fillStyle=glow;
    ctx.fillRect(-d,0,2*d,d);
    ctx.restore();
    for(let j=0;j<21;j++){
      const u=j/21;
      const wave=Math.sin(j*2.83+t*1.1+i)+Math.cos(j*1.44-t*.86);
      const w=d*(.36+.12*wave+.2*u);
      const cy=y+length*u;
      const center=x+d*.065*wave;
      const highlight=ctx.createLinearGradient(center-w,cy,center+w,cy);
      const intensity=(.5+.23*wave)*(1-u);
      highlight.addColorStop(0,'rgba(255,219,154,0)');
      highlight.addColorStop(.5,'rgba(255,255,234,'+intensity+')');
      highlight.addColorStop(1,'rgba(255,220,171,0)');
      ctx.fillStyle=highlight;
      ctx.beginPath();
      ctx.ellipse(center,cy,w,Math.max(.7,d*.048),0,0,Math.PI*2);
      ctx.fill();
    }
  }
  function draw(t) {
    ctx.clearRect(0,0,width,height*.59);
    // Reprojection du reflet de l'aube par bandes horizontales, avec profondeur variable.
    if(dawn.naturalWidth){
      const scale=1.012+(view.zoom-1)*.18;
      const imageWidth=skyWidth*scale, imageHeight=height*1.12*scale;
      const top=height*(.43-.56*scale)+(.55-view.y)*height*.055;
      const left=(width-imageWidth)/2+(.5-view.x)*width*.19;
      const start=Math.max(0,top+imageHeight*.51-height*.41);
      for(let y=start;y<height*.59;y+=2) {
        const f=(y-start)/(height*.59-start);
        const phase=90*Math.log(1+f*3.4);
        const swell=Math.sin(phase+t*.72)+.63*Math.sin(phase*.47-t*.87);
        const sourceY=(y+height*.41-top+swell*f*1.38)/imageHeight*dawn.height;
        const sourceX=(-left+f*2.2*Math.sin(phase*.19+t*.44))/imageWidth*dawn.width;
        ctx.drawImage(dawn,sourceX,sourceY,dawn.width*width/imageWidth,2.4*dawn.height/imageHeight,0,y,width,2.4);
      }
    }
    entreeParPosition.forEach((i,phase)=>{
      const b=lights[i];
      if(!b.hidden && !b.inert) ripple(project(i),t,phase);
    });
  }
  function tick(now) {
    frame=0;
    if(!active() || document.hidden || !visible || !width) return;
    const dt=Math.min(320,now-last);
    if(dt<32 && !reduced.matches) return schedule();
    last=now;
    let moving=false;
    for(const key of ['zoom','x','y']){
      const delta=target[key]-view[key];
      const settle=reduced.matches || Math.abs(delta)<.0003;
      view[key]=settle ? target[key] : view[key]+delta*(1-Math.exp(-dt/145));
      moving ||= !settle;
    }
    if(moving || reduced.matches || pending>=0 || settling) position();
    settling=moving;
    draw(reduced.matches ? 0 : now/1000);
    if(pending>=0 && Math.abs(target.zoom-view.zoom)<.05 && Math.abs(target.x-view.x)<.009 && Math.abs(target.y-view.y)<.009) reveal(pending);
    if(!reduced.matches) schedule();
  }
  function schedule(){ if(!frame) frame=requestAnimationFrame(tick); }
  function resize(){
    if(!active()) return;
    width=scene.clientWidth; height=scene.clientHeight;
    skyWidth=sky.offsetWidth;
    if(!crossing && (focus>=0 || pending>=0)) fit(focus>=0?focus:pending);
    ratio=Math.min(devicePixelRatio,1.65,1600/width);
    water.width=Math.round(width*ratio); water.height=Math.round(height*.59*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    position();schedule();
  }
  const choice=find('choix'), close=find('fermer'), number=question.querySelector('#aube-numero');
  const footer=find('bas');
  let retract, anchor=.70;
  function fit(i){
    const [x,y,size]=base[i];
    const parallax=1+((y-.42)/.30-.45)*.15;
    const zoom=1.94;
    const diameter=clamp(Math.min(width,height*.75)*size,12,56)*(1+(zoom-1)*(.72+(y-.42)/.30*.28));
    const gap=diameter*.91+clamp(height*.036,18,40);
    const top=document.querySelector('.site-header').offsetHeight+18;
    const h=question.offsetHeight;
    const required=top+h+gap+footer.offsetHeight+55;
    const min=Math.ceil(required)+'px';
    if(scene.style.minHeight!==min) scene.style.minHeight=min;
    const H=scene.clientHeight;
    anchor=Math.max(.69,(top+h+gap)/H);
    question.style.setProperty('--rive',(H*(1-anchor)+gap)+'px');
    question.style.setProperty('--distance',(gap-diameter*.39)+'px');
    target={x:.5+(x-.5)/parallax,y:.55+(y-.55-(anchor-.55)/zoom)/parallax,zoom};
  }
  function stopMotion(){
    if(retract) retract.onfinish=null;
    question.getAnimations?.({subtree:true}).forEach(a=>a.cancel());
  }
  function hideQuestion(animated=false){
    const wasOpen=focus>=0;
    focus=pending=-1;
    scene.classList.remove('proche','approche');
    art.style.opacity='';
    lights.forEach(b=>{
      b.setAttribute('aria-expanded','false');
      b.classList.remove('en-retrait');
      b.inert=false;
    });
    if(question.hidden || (animated && retract))return;
    stopMotion();
    question.inert=true;
    const finish=()=>{question.hidden=true;scene.style.minHeight='';retract=null;};
    if(animated && wasOpen && !reduced.matches && question.animate){
      retract=question.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(.16,.09)'}],
        {duration:420,easing:'cubic-bezier(.45,0,.62,1)',fill:'forwards'});
      retract.onfinish=finish;
    }else finish();
  }
  function reset(restore=false) {
    const old = focus>=0 ? focus : pending;
    if(crossing) return;
    hideQuestion(restore);
    target={x:.5,y:.55,zoom:1};
    position();schedule();
    if(restore && old>=0){
      const ref=lights[old];
      ref.hidden=false;
      ref.focus({preventScroll:true});
    }else if(restore) find('liste').focus({preventScroll:true});
  }
  function approach(i){
    if(crossing || pending===i || focus===i) return;
    hideQuestion();
    stopMotion();
    pending=i;
    const door=doors[i];
    choice.textContent=door.title;
    number.textContent='Entrée '+String(door.id).padStart(2,'0');
    question.querySelector('p').textContent=door.threshold;
    question.hidden=false;
    question.inert=true;
    question.style.visibility='hidden';
    scene.classList.add('approche');
    lights.forEach((b,j)=>{
      b.classList.toggle('en-retrait',i!==j);
      b.inert=i!==j;
    });
    art.style.backgroundImage='url("'+door.image+'")';
    art.style.opacity='.11';
    position();fit(i);schedule();
  }
  function reveal(i){
    pending=-1;focus=i;
    lights[i].setAttribute('aria-expanded','true');
    scene.classList.replace('approche','proche');
    art.style.opacity='';
    question.style.visibility='';
    question.inert=false;
    if(!reduced.matches && question.animate){
      question.animate([{opacity:0,transform:'scale(.12,.06)',borderRadius:'50%'},
        {opacity:.85,offset:.46,transform:'scale(.82,.66)',borderRadius:'38%'},
        {opacity:1,transform:'scale(1)'}],{duration:790,easing:'cubic-bezier(.2,.64,.22,1)'});
      [...question.children].forEach((el,j)=>el.animate([{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'none'}],
        {delay:345+Math.min(j,3)*60,duration:465,easing:'ease-out',fill:'backwards'}));
    }
    choice.focus({preventScroll:true});
  }
  function enter(){
    if(focus<0 || crossing) return;
    crossing=true;
    const door=doors[focus];
    stopMotion();
    const rect=heading.getBoundingClientRect();
    const shift=innerHeight/2-rect.top-rect.height/2;
    const animated=!reduced.matches && question.animate;
    scene.classList.add('entree');
    target.zoom=2.36;
    silence();
    if(animated)heading.animate([{transform:'none'},{transform:'translateY('+shift+'px)'}],
      {duration:720,fill:'forwards',easing:'cubic-bezier(.37,0,.19,1)'});
    passage=setTimeout(()=>{
      if(!active()) return;
      const from=heading.getBoundingClientRect();
      renderDoor(door.id);
      go('porte1',false);
      window.scrollTo({top:0,behavior:'instant'});
      const title=document.querySelector('#porte1 .cartes-question h2');
      if(!title)return;
      title.tabIndex=-1;
      title.focus({preventScroll:true});
      if(animated){
        const to=title.getBoundingClientRect();
        const dy=from.top+from.height/2-to.top-to.height/2;
        title.animate([{transform:'translateY('+dy+'px)'},{transform:'none'}],
          {duration:430,easing:'cubic-bezier(.24,.62,.22,1)'});
      }
    },animated ? 735 : 0);
  }
  choice.onclick=enter;
  close.onclick=()=>reset(true);
  find('entrer').onclick=enter;
  back.onclick=()=>reset(true);
  const list=()=>{
    silence();
    go('questions',false);
    window.scrollTo({top:0,behavior:'instant'});
    document.getElementById('titre-questions').focus({preventScroll:true});
  };
  invite.onclick=()=>{
    lights[0].focus({preventScroll:true});
    if(!reduced.matches && surface.animate)lights.forEach(b=>b.animate([{scale:1},{scale:1.28},{scale:1}],{duration:980,easing:'ease-in-out'}));
  };
  find('liste').onclick=list;
  document.querySelectorAll('#questions .retour-immersion').forEach(button=>{
    button.onclick=()=>{
      go('portes',false);
      window.scrollTo({top:0,behavior:'instant'});
      find('liste').focus({preventScroll:true});
    };
  });
  section.addEventListener('retour-horizon',()=>{
    reset();scene.scrollIntoView({block:'start',behavior:'instant'});
    lights[0].focus({preventScroll:true});
  });

  let moved=false, start=null, leaving=false, touched=-1;
  const pointers=new Map();
  function point(){
    const [a,b]=Array.from(pointers.values());
    return b ? {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)} : {...a,d:0};
  }
  function pan(x,y,zoom){
    if(focus>=0 || pending>=0) hideQuestion(true);
    const z=clamp(zoom,1,2.12);
    target={x:clamp(x,.13,.87),y:clamp(y,.425,.735),zoom:z};
    if(z===1 && Math.abs(target.x-.5)<.03) target.y=.55;
    position();schedule();
  }
  function nearby(){
    if(touched>=0 && target.zoom>=1.12){approach(touched);return;}
    if(target.zoom<1.12 && Math.abs(target.x-.5)<.1) return;
    let nearest=-1, distance=.165;
    base.forEach(([x,y],i)=>{
      const d=Math.hypot(x-target.x,(y-target.y)*1.5);
      if(d<distance){nearest=i;distance=d;}
    });
    if(nearest>=0) approach(nearest);
  }
  surface.addEventListener('pointerdown',e=>{
    if(e.button!==0 || crossing) return;
    if(!pointers.size){
      moved=false;
      leaving=focus>=0 || pending>=0;
      touched=lights.indexOf(e.target.closest('.aube-lueur'));
    }
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    start={...point(),camera:{...target}};
  });
  window.addEventListener('pointermove',e=>{
    if(!pointers.has(e.pointerId) || !start) return;
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    const p=point(), dx=p.x-start.x,dy=p.y-start.y;
    if(!moved && Math.hypot(dx,dy)<(leaving?15:7) && !p.d) return;
    moved=true;
    if(!surface.hasPointerCapture(e.pointerId)) surface.setPointerCapture(e.pointerId);
    const c=start.camera;
    const zoom=start.d ? c.zoom*p.d/start.d : c.zoom-dy/height*2.8;
    pan(c.x-dx/(width*c.zoom),c.y+dy/(height*c.zoom)*.52,zoom);
  });
  function release(e){
    if(!pointers.delete(e.pointerId)) return;
    if(pointers.size){start={...point(),camera:{...target}};return;}
    start=null;
    if(moved && e.type==='pointerup'){
      if(leaving || (target.zoom<=1.01 && Math.abs(target.x-.5)<.055)) {
        if(!retract) reset();
        else {target={x:.5,y:.55,zoom:1};position();schedule();}
      }
      else nearby();
    }
  }
  window.addEventListener('pointerup',release);
  window.addEventListener('pointercancel',release);
  scene.addEventListener('keydown',e=>{
    if(e.key==='Escape'){reset(true);return;}
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key)) return;
    e.preventDefault();
    if(e.key==='Home') return reset(true);
    const index=lights.indexOf(e.target);
    if(index>=0){
      const step=['ArrowLeft','ArrowUp'].includes(e.key)?-1:1;
      const next=(index+step+lights.length)%lights.length;
      if(lights[next].hidden || lights[next].inert) approach(next);
      else lights[next].focus({preventScroll:true});
    } else if(focus>=0) approach((focus+(['ArrowLeft','ArrowUp'].includes(e.key)?6:1))%7);
  });

  // Bruit d'eau diffus, filtré et modulé très lentement. Aucune source externe.
  let audio, level, muteTimer, shore;
  function silence(){
    sound.setAttribute('aria-pressed','false');
    if(!audio) return;
    level.gain.setTargetAtTime(0,audio.currentTime,.09);
    clearTimeout(muteTimer);
    muteTimer=setTimeout(()=>{shore.pause(); audio.suspend();},520);
  }
  function waterSounds(){
    if(sound.getAttribute('aria-pressed')==='true') return silence();
    if(!audio){
      const Context=window.AudioContext||window.webkitAudioContext;
      if(!Context)return;
      audio=new Context();
      level=audio.createGain();level.gain.value=0;level.connect(audio.destination);
      shore=new Audio('assets/clapotis.wav');
      shore.loop=true;
      audio.createMediaElementSource(shore).connect(level);
    }
    clearTimeout(muteTimer);
    sound.setAttribute('aria-pressed','true');
    Promise.all([audio.resume(),shore.play()]).then(()=>{
      if(sound.getAttribute('aria-pressed')==='true') level.gain.setTargetAtTime(.72,audio.currentTime,.34);
    }).catch(silence);
  }
  sound.onclick=waterSounds;
  const closeMenu=()=>menu.setAttribute('aria-expanded','false');
  menu.onclick=()=>menu.setAttribute('aria-expanded',String(menu.getAttribute('aria-expanded')!=='true'));
  document.addEventListener('click',e=>{if(!menu.contains(e.target)) closeMenu();});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && menu.getAttribute('aria-expanded')==='true'){closeMenu();menu.focus();}
  });
  function update(){
    if(active()){
      view={x:.5,y:.55,zoom:1};
      resize();
      reset();
    } else {
      clearTimeout(passage);stopMotion();crossing=false;scene.classList.remove('entree');
      pointers.clear();start=null;silence();closeMenu();
    }
  }
  new MutationObserver(update).observe(section,{attributes:true,attributeFilter:['class']});
  const measure=new ResizeObserver(resize);
  measure.observe(scene);measure.observe(question);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)schedule();else silence();}).observe(scene);
  reduced.addEventListener('change',()=>{
    if(reduced.matches && focus>=0 && !crossing) stopMotion();
    schedule();
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)silence();else schedule();});
  window.addEventListener('pagehide',silence);
  dawn.onload=schedule;
  update();
})();

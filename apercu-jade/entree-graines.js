window.NovaEntreeGraines = (() => {
  // La ronde déplace les centres des graines. Leur texte conserve ses axes de lecture.
  function creerMandala(cercle, mouvementReduit) {
    let danse = [];
    let jouee = false;

    function arreter(nouvelleVisite = false) {
      if (nouvelleVisite) jouee = false;
      danse.forEach(animation => animation.cancel());
      danse = [];
    }
    function figer() {
      danse.forEach(animation => animation.pause());
    }

    // Si la première ronde est interrompue, conserver les centres visibles sous le doigt.
    function angleInitial(t) {
      const phase = Math.max(0, Math.min(1, (t - .025) / .86));
      return -.72 * (1 - phase * phase * (3 - 2 * phase));
    }
    function memoriser() {
      jouee = true;
      if (!danse.length) return;
      const graines = Array.from(cercle.querySelectorAll('.carte-recto'));
      // Les entrées 2 à 7 sont positionnées en absolu. Garder leur trajectoire
      // et les décalages visibles sans remplacer les coordonnées de base.
      if (cercle.dataset.disposition === 'adaptative') {
        const angle = angleInitial(danse[0].effect.getComputedTiming().progress ?? 1);
        const transforms = graines.map(g => getComputedStyle(g).transform);
        arreter();
        roue.reprendreAngle(angle);
        graines.forEach((g,i) => {g.style.transform = transforms[i];});
        return;
      }
      const positions = graines.map(graine => graine.getBoundingClientRect());
      arreter();
      const repos = graines.map(graine => graine.getBoundingClientRect());
      graines.forEach((graine, i) => {
        const a = positions[i], b = repos[i];
        graine.style.left = (a.left - b.left + (a.width - b.width)/2) + 'px';
        graine.style.top = (a.top - b.top + (a.height - b.height)/2) + 'px';
      });
    }
    function reveler(manuel = false) {
      if ((!manuel && jouee) || document.hidden || !cercle.offsetWidth) return;
      jouee = true;
      if ((!manuel && mouvementReduit.matches) || !cercle.animate) return;
      arreter();
      roue.placer();
      const scene = cercle.getBoundingClientRect();
      const coeur = cercle.querySelector('.cartes-question').getBoundingClientRect();
      const cx = coeur.left + coeur.width / 2;
      const cy = coeur.top + coeur.height / 2;
      const graines = Array.from(cercle.querySelectorAll('button'));
      // Calculer une fois la trajectoire dans l'ellipse propre à cet écran.
      // Les images suivantes ne modifient que l'opacité et la transformation.
      danse = graines.map((graine, index) => {
        const r = graine.getBoundingClientRect();
        const x = r.left + r.width / 2 - cx;
        const y = r.top + r.height / 2 - cy;
        const proportion = scene.width / scene.height;
        const images = [];
        for (let i = 0; i <= 30; i++) {
          const t = i / 30;
          const angle = angleInitial(t);
          const ouverture = Math.max(0, (t - .48) / .52);
          const rayon = .86 + .14 * ouverture * ouverture * (3 - 2 * ouverture);
          const trajet = roue.decalage(index, angle);
          const dx = trajet ? rayon * (x + trajet.x) - x : rayon * (x * Math.cos(angle) - y * proportion * Math.sin(angle)) - x;
          const dy = trajet ? rayon * (y + trajet.y) - y : rayon * (x / proportion * Math.sin(angle) + y * Math.cos(angle)) - y;
          const presence = Math.max(0, Math.min(1, (t - .015 * index) / .22));
          images.push({offset:t, opacity:.09 + .91 * presence,
            transform:'translate('+dx+'px,'+dy+'px) scale('+(.95 + .05 * t)+')'});
        }
        return graine.animate(images,{duration:3600,easing:'linear'});
      });
      const cycle = danse;
      Promise.allSettled(cycle.map(a => a.finished)).then(() => {
        if (danse === cycle) arreter();
      });
    }

    function observer() {
      let enVue = false;
      const tenter = () => { if (enVue && !document.hidden) reveler(); };
      if ('IntersectionObserver' in window) {
        // Attendre que le cœur de la composition soit à l'écran.
        const vue = new IntersectionObserver(entrees => {
          enVue = entrees.some(e => e.isIntersecting && e.intersectionRatio >= .6);
          tenter();
        }, {threshold:[0,.6]});
        vue.observe(cercle.querySelector('.cartes-question'));
        document.addEventListener('visibilitychange', tenter);
      }
      // Une graine reste sous le doigt entre l'appui et le clic.
      cercle.addEventListener('pointerdown', e => { if (e.target.closest('button')) figer(); });
      const reprendre = () => danse.forEach(a => {if (a.playState === 'paused') a.play();});
      cercle.addEventListener('pointercancel', reprendre);
      window.addEventListener('pointerup', reprendre);
      cercle.addEventListener('focusin', e => {
        if (e.target.matches('button:focus-visible')) arreter();
      });
      mouvementReduit.addEventListener('change', () => {if (mouvementReduit.matches) arreter();});
    }

    async function deployer(vol, bouton, page, origine, fin, ouvrir) {
      const recto = document.createElement('div');
      recto.className = 'mandala-recto-vol';
      const style = getComputedStyle(bouton);
      for (const nom of ['--forme','--angle','--papier']) recto.style.setProperty(nom,style.getPropertyValue(nom));
      const libelle = bouton.firstElementChild.cloneNode(true);
      libelle.style.fontSize = getComputedStyle(bouton.firstElementChild).fontSize;
      recto.append(libelle);
      const verso = page.cloneNode(true);
      verso.removeAttribute('aria-labelledby');
      verso.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
      verso.classList.add('mandala-verso-vol');
      verso.style.setProperty('--papier',style.getPropertyValue('--papier'));
      vol.append(recto,verso);

      const petit = ouvrir ? origine : fin;
      const grand = ouvrir ? fin : origine;
      const trajet = [];
      for (const [face, dos] of [[recto,false],[verso,true]]) {
        const base = dos ? grand : petit;
        Object.assign(face.style,{width:base.width+'px',height:base.height+'px',
          left:(base.left+base.width/2)+'px',top:(base.top+base.height/2)+'px'});
        const images = [];
        for (const fraction of [0,.16,.34,.5,.68,.84,1]) {
          const t = ouvrir ? fraction : 1-fraction;
          const x = petit.left + petit.width/2 + (grand.left + grand.width/2 - petit.left - petit.width/2)*t;
          const y = petit.top + petit.height/2 + (grand.top + grand.height/2 - petit.top - petit.height/2)*t - Math.sin(Math.PI*t)*14;
          const sx = (petit.width + (grand.width - petit.width)*t) / base.width;
          const sy = (petit.height + (grand.height - petit.height)*t) / base.height;
          const dx = x - base.left - base.width/2, dy = y - base.top - base.height/2;
          images.push({offset:fraction,transform:'translate(-50%,-50%) translate('+dx+'px,'+dy+'px) perspective(1200px) rotateY('+(180*(t-Number(dos)))+'deg) scale('+sx+','+sy+')'});
        }
        trajet.push(face.animate(images,{duration:760,easing:'cubic-bezier(.36,.03,.20,1)',fill:'both'}));
      }
      const contour = getComputedStyle(page).borderRadius;
      const bords = [style.getPropertyValue('--forme').trim(), contour];
      if (!ouvrir) bords.reverse();
      trajet.push(verso.animate(bords.map(borderRadius=>({borderRadius})),{duration:760,fill:'both'}));
      const finir = () => trajet.forEach(a=>a.finish());
      mouvementReduit.addEventListener('change',finir);
      try { await Promise.allSettled(trajet.map(a=>a.finished)); }
      finally { mouvementReduit.removeEventListener('change',finir); }
    }
    return {arreter,figer,memoriser,observer,deployer,reveler,enAnimation:() => danse.some(a => a.effect.getComputedTiming().progress !== null && a.effect.getComputedTiming().progress < .99),rejouer:() => reveler(true)};
  }

  function creerRondeLibre(cercle, mouvementReduit, disponible, terminerOuverture) {
    let graines = [];
    let piste;
    const question = cercle.querySelector('.cartes-question');
    const tour = 2 * Math.PI;
    const vitesseMax = .00155; // radians par milliseconde
    let geometrie, geste, image, angle = 0, vitesse = 0, ignorerClic = false;

    function stopper() {
      cancelAnimationFrame(image);
      image = 0;
      vitesse = 0;
      geste = null;
      cercle.classList.remove('en-rotation');
    }

    function reinitialiser() {
      stopper();
      angle = 0;
      geometrie = null;
      ignorerClic = false;
      graines.forEach(g => {
        g.style.removeProperty('left');
        g.style.removeProperty('top');
        g.style.removeProperty('transform');
        g.style.removeProperty('--lumiere-ronde');
      });
    }

    // Deux arcs et deux côtés réservent un espace de lecture autour des questions longues.
    function surPiste(phase) {
      const t = ((phase + .5) % 1 + 1) % 1 - .5;
      const {arc, rayonX, rayonY, demiCote} = piste;
      const u = Math.abs(t);
      const sens = Math.sign(t);
      if (u <= arc || u >= .5 - arc) {
        const haut = u <= arc;
        const a = (haut ? u : .5 - u) / arc * Math.PI / 2;
        return {x:sens * rayonX * Math.sin(a), y:(haut ? -1 : 1) * (demiCote + rayonY * Math.cos(a))};
      }
      return {x:sens * rayonX, y:demiCote * (2 * (u - arc) / (.5 - 2 * arc) - 1)};
    }

    function decalage(index, rotation) {
      if (!piste) return null;
      const base = piste.origines[index];
      const p = surPiste((index - .5) / graines.length + rotation / tour);
      return {x:p.x - base.x, y:p.y - base.y};
    }

    function placer() {
      if (cercle.dataset.disposition !== 'adaptative' || !cercle.clientWidth || !graines.length) return;
      const largeur = Math.max(...graines.map(g => g.offsetWidth));
      const hauteur = Math.max(...graines.map(g => g.offsetHeight));
      const rayonX = Math.max(1, (cercle.clientWidth - largeur) / 2 - 5);
      const etroit = cercle.clientWidth < 560;
      const rayonY = Math.min(rayonX * .67, hauteur * (etroit ? .70 : .68));
      const reserve = etroit ? hauteur * .16 : Math.max(0, hauteur * .25 - (cercle.clientWidth - 560) * .14);
      const demiCote = question.offsetHeight / 2 + reserve;
      const quartArc = Math.PI * (rayonX + rayonY) / 4;
      const arc = quartArc / (4 * (quartArc + demiCote));
      piste = {rayonX, rayonY, demiCote, arc, origines:[]};
      cercle.style.setProperty('--marge-ronde', (rayonY + reserve + hauteur / 2 + 8) + 'px');
      graines.forEach((graine, i) => {
        const p = surPiste((i - .5) / graines.length);
        piste.origines.push(p);
        graine.style.setProperty('--graine-x', p.x + 'px');
        graine.style.setProperty('--graine-y', p.y + 'px');
      });
      if (angle) tourner(0);
    }

    function actualiser() {
      graines = Array.from(cercle.querySelectorAll('.carte-recto'));
      piste = null;
      placer();
    }

    // Les coordonnées de départ viennent de la composition réelle, y compris ses asymétries.
    function mesurer() {
      const cadre = cercle.getBoundingClientRect();
      const coeur = question.getBoundingClientRect();
      const cx = coeur.left + coeur.width / 2, cy = coeur.top + coeur.height / 2;
      const points = graines.map(g => {
        const r = g.getBoundingClientRect();
        return {x:r.left + r.width / 2 - cx, y:r.top + r.height / 2 - cy, largeur:r.width, hauteur:r.height};
      });
      const rx = cadre.width / 2 - Math.max(...points.map(p => p.largeur)) / 2;
      const ry = Math.max(...points.map(p => Math.abs(p.y)));
      for (const p of points) {
        p.phase = Math.atan2(p.y / ry, p.x / rx);
        p.rayon = Math.hypot(p.y / ry, p.x / rx);
      }
      const contour = [...points,{phase:0,rayon:1},{phase:-Math.PI,rayon:1}].sort((a,b)=>a.phase-b.phase);
      contour.push({phase:Math.PI,rayon:1});
      return {points,contour,rx,ry,largeur:cadre.width, haut:cadre.top-cy, bas:cadre.bottom-cy};
    }

    function tourner(delta) {
      angle = (angle + delta) % tour;
      if (piste) {
        graines.forEach((graine,i) => {
          const d = decalage(i, angle);
          const relief = mouvementReduit.matches ? 0 : d.y / (piste.demiCote + piste.rayonY);
          graine.style.transform = 'translate('+d.x+'px,'+d.y+'px) scale('+(1+.015*relief)+')';
          graine.style.setProperty('--lumiere-ronde', String(.04 * Math.abs(relief)));
        });
        return;
      }
      const {points,contour,rx,ry,largeur,haut,bas} = geometrie;
      points.forEach((p,i) => {
        const t = Math.atan2(Math.sin(p.phase+angle), Math.cos(p.phase+angle));
        const k = contour.findIndex((a,j)=>j>0 && a.phase>=t);
        const a=contour[k-1], b=contour[k];
        const f=(t-a.phase)/(b.phase-a.phase || 1);
        const r=a.rayon+(b.rayon-a.rayon)*f*f*(3-2*f);
        const limite=(largeur-p.largeur)/2;
        const x=Math.max(-limite,Math.min(limite,Math.cos(t)*rx*r));
        const y=Math.max(haut+p.hauteur/2,Math.min(bas-p.hauteur/2,Math.sin(t)*ry*r));
        const relief=mouvementReduit.matches ? 1 : 1+.017*(Math.sin(t)-Math.sin(p.phase));
        if (!mouvementReduit.matches) graines[i].style.setProperty('--lumiere-ronde', (.055*Math.abs(Math.sin(t)-Math.sin(p.phase))).toFixed(3));
        graines[i].style.transform='translate('+(x-p.x)+'px,'+(y-p.y)+'px) scale('+relief+')';
      });
    }

    function continuer() {
      let precedent=performance.now();
      function avancer(maintenant) {
        const dt=Math.max(0,maintenant-precedent);
        precedent=maintenant;
        const frein=Math.exp(-dt/310);
        tourner(vitesse*310*(1-frein));
        vitesse*=frein;
        if (Math.abs(vitesse)>.000017) image=requestAnimationFrame(avancer);
        else stopper();
      }
      image=requestAnimationFrame(avancer);
    }

    cercle.classList.add('ronde-libre');
    cercle.addEventListener('pointerdown', e => {
      if (!e.isPrimary || e.button!==0) {stopper();return;}
      stopper();
      ignorerClic=false;
      const r=question.getBoundingClientRect();
      geste={id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp,cx:r.left+r.width/2,cy:r.top+r.height/2,mode:'attente'};
    });
    window.addEventListener('pointermove', e => {
      if (!geste || geste.id!==e.pointerId) return;
      const dx=e.clientX-geste.x, dy=e.clientY-geste.y;
      if (geste.mode==='attente') {
        if (Math.hypot(dx,dy)<8) return;
        ignorerClic=true;
        if ((e.pointerType!=='mouse' && Math.abs(dy)>Math.abs(dx)) || !disponible()) {stopper();return;}
        terminerOuverture();
        if (!piste) geometrie ||= mesurer();
        const x=geste.x-geste.cx, y=geste.y-geste.cy;
        const distance=Math.hypot(x,y);
        const tangente=Math.abs(x*dy-y*dx);
        geste.mode=distance>45 && tangente>.55*distance*Math.hypot(dx,dy) ? 'circulaire' : 'lateral';
        geste.sens=y>20 ? -1 : 1;
        if (e.isTrusted) cercle.setPointerCapture(e.pointerId);
        cercle.classList.add('en-rotation');
      }
      const dt=Math.max(1,Math.min(50,e.timeStamp-geste.t));
      let delta=dx*geste.sens/(piste?.rayonX ?? geometrie.rx);
      if (geste.mode==='circulaire') {
        const x=geste.x-geste.cx,y=geste.y-geste.cy;
        delta=Math.atan2(x*dy-y*dx,x*(x+dx)+y*(y+dy));
      }
      const v=Math.max(-vitesseMax,Math.min(vitesseMax,delta/dt));
      vitesse+=(v-vitesse)*(1-Math.exp(-dt/35));
      tourner(v*dt);
      geste.x=e.clientX; geste.y=e.clientY; geste.t=e.timeStamp;
    });
    window.addEventListener('pointerup', e => {
      if (!geste || geste.id!==e.pointerId) return;
      const lancer=geste.mode!=='attente' && !mouvementReduit.matches && e.timeStamp-geste.t<120;
      geste=null;
      if (cercle.hasPointerCapture(e.pointerId)) cercle.releasePointerCapture(e.pointerId);
      if (lancer) continuer(); else stopper();
    });
    window.addEventListener('pointercancel',stopper);
    window.addEventListener('blur',stopper);
    document.addEventListener('visibilitychange',()=>{if(document.hidden) stopper();});
    cercle.addEventListener('click', e => {
      if (ignorerClic && e.detail!==0) {e.preventDefault();e.stopImmediatePropagation();}
      ignorerClic=false;
    },true);
    cercle.addEventListener('focusin', e=>{if(e.target.matches(':focus-visible')) stopper();});
    cercle.addEventListener('keydown', e => {
      if (!['ArrowLeft','ArrowRight'].includes(e.key) || !disponible()) return;
      e.preventDefault();stopper();if (!piste) geometrie ||= mesurer();
      tourner((e.key==='ArrowRight' ? 1 : -1)*tour/24);
    });
    // Un changement de largeur invalide les positions de la composition responsive.
    let largeur=cercle.clientWidth;
    const taille = new ResizeObserver(() => {
      const w = cercle.clientWidth;
      if (!w) return;
      if (w !== largeur) {largeur = w; reinitialiser();}
      placer();
    });
    taille.observe(cercle);
    taille.observe(question);
    document.fonts?.ready.then(placer);
    mouvementReduit.addEventListener('change',stopper);
    return {stopper,reinitialiser,actualiser,placer,decalage,reprendreAngle(valeur){angle=valeur;}};
  }

  const section = document.getElementById('porte1');
  // Une page déjà en cache peut encore référencer la feuille de style sans numéro de version.
  const ancienStyle = document.querySelector('link[href="entree-cartes.css"]');
  if (ancienStyle) ancienStyle.href = 'entree-cartes.css?v=versos-1';
  const espace = section.querySelector('.cartes-espace');
  const choix = espace.querySelector('.cartes-choix');
  const cercle = espace.querySelector('.cartes-cercle');
  const lecture = espace.querySelector('.cartes-lecture');
  const page = lecture.querySelector('article');
  const titre = page.querySelector('h2');
  const texte = page.querySelector('.carte-texte');
  const entrer = lecture.querySelector('.carte-entrer');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const mandala = creerMandala(cercle, motion);
  const complement = choix.querySelector('.ronde-complement');
  const titresParFragment = {
    "1.1": "À force de répondre présent",
    "1.2": "Sans avoir à tout tenir",
    "1.3": "Ce qui prend du temps",
    "1.4": "Toujours à la hauteur ?",
    "1.5": "D’un regard à l’autre",
    "2.1": "Ce qu’on entend moins",
    "2.2": "Est-ce encore tout à fait moi ?",
    "2.3": "La suite en suspens",
    "2.4": "Qui je pensais devoir être",
    "2.5": "Dire non, le cœur ouvert",
    "3.1": "Un souffle, malgré tout",
    "3.2": "Et si c’était possible ?",
    "3.3": "Je ne me savais pas ainsi",
    "3.4": "Laisser prendre forme",
    "3.5": "Un équilibre en mouvement",
    "3.6": "Ce qui change en chemin",
    "4.1": "Ce silence qu’on s’empresse de remplir",
    "4.2": "Quand le corps se fait entendre",
    "4.3": "Ce qu’on découvre en s’attardant",
    "4.4": "La douceur ou le poids d’un silence",
    "4.5": "Rester là, avec ce qu’on ressent",
    "5.1": "Là, et déjà ailleurs",
    "5.2": "Le souffle change d’allure",
    "5.3": "Ce qu’une rencontre éclaire en nous",
    "5.4": "Ce que j’ignore encore de moi",
    "5.5": "La beauté de ce que le temps dessine",
    "6.1": "Un moment sans rien chercher",
    "6.2": "Un regard qui est libre",
    "6.3": "Quand le monde nous touche",
    "6.4": "Redécouvrir le familier",
    "6.5": "Un instant plein",
    "7.1": "Quand la joie revient doucement",
    "7.2": "Ce qu’on sent avant les mots",
    "7.3": "L’écho d’une rencontre",
    "7.4": "L’élan et l’hésitation",
    "7.5": "Sentir sans perdre pied"
  };
  const papiers = ['#efdae0','#dce6d8','#f6f4eb','#e6ddeb','#ebccc5','#dce8e7'];
  let entreeCourante;
  let source, depart, vol, sequence = 0, occupe = false;
  function reinitialiser(nouvelleVisite = false) {
    section.classList.remove('lecture-plein-ecran');
    annulerAppui();
    roue.reinitialiser();
    mandala.arreter(nouvelleVisite);
    sequence++;
    vol?.remove();
    vol = null;
    occupe = false;
    choix.hidden = false;
    lecture.hidden = true;
    lecture.style.visibility = '';
    if (source) source.style.visibility = '';
    source = null;
  }
  function configurer(entree, routes = Object.values(window.NOVA_ROUTE_DATA.routes).filter(route => route.door === entree.id)) {
    const nouvelleEntree = entree.id !== entreeCourante;
    reinitialiser(nouvelleEntree);
    if (!nouvelleEntree) return;
    entreeCourante = entree.id;
    section.classList.add('entree-cartes');
    titre.setAttribute('aria-describedby', indication.id);
    espace.hidden = false;
    cercle.dataset.disposition = entree.id === 1 ? 'originale' : 'adaptative';
    cercle.querySelector('small').textContent = 'Entrée ' + String(entree.id).padStart(2,'0');
    cercle.querySelector('h2').textContent = entree.title;
    cercle.querySelector('p').textContent = entree.threshold;
    complement.textContent = entree.threshold;
    cercle.querySelectorAll('.carte-recto').forEach(g => g.remove());
    routes.forEach((route, i) => {
      const bouton = document.createElement('button');
      bouton.type = 'button';
      bouton.className = 'carte-recto';
      bouton.dataset.fragment = route.id;
      bouton.style.setProperty('--papier',papiers[i % papiers.length]);
      const libelle = document.createElement('span');
      libelle.className = 'carte-titre';
      libelle.textContent = titresParFragment[route.id];
      bouton.append(libelle);
      bouton.setAttribute('aria-label',libelle.textContent+' — découvrir le fragment');
      bouton.addEventListener('click',()=>retourner(bouton,true));
      cercle.append(bouton);
    });
    roue.actualiser();
    requestAnimationFrame(afficher);
  }
  // Ces repères introduisent seulement des respirations dans le texte du registre.
  const debutsDeStrophes = {
    '1.1':['Les jours passent.', 'Et, sans même nous en apercevoir,', 'Comme si, peu à peu,'],
    '1.2':['Nous cessons peu à peu', 'Une confiance tranquille apparaît.', 'Nous découvrons que'],
    '1.3':['Et pourtant…', 'Il alterne les élans', 'Ce que nous appelons parfois'],
    '1.4':['À vouloir devenir', 'À vouloir répondre aux attentes,'],
    '1.5':['Non pas derrière un rôle,', 'Alors, un dialogue silencieux s’ouvre.', 'Car une rencontre'],
    '2.1':['Toutes ces expériences', 'Et parfois aussi…', 'De ce que nous aimons.'],
    '2.2':['Peut-être consiste-t-elle'],
    '2.3':['Alors peut-être pouvons-nous', 'Sans précipiter la suite.', 'Simplement laisser un peu'],
    '2.4':['Et peut-être encore davantage'],
    '2.5':['De dire non', 'D’accueillir ses fragilités', 'D’avancer sans avoir besoin'],
    '3.1':['Parfois très doucement.', 'Mais suffisamment'],
    '3.2':['« Et si une part de moi', 'Cette question ne demande', 'Et parfois…'],
    '3.3':['Notre force, parfois.', 'Et parfois… quelque chose', 'Quelque chose qui naît'],
    '3.4':['Et pourtant…', 'La vie n’a pas disparu.', 'Peut-être le silence', 'Sans que nous ayons besoin'],
    '3.5':['Le vivant ne semble', 'Des équilibres eux-mêmes'],
    '3.6':['Parfois, nous reconnaissons.', 'Et le chemin continue.'],
    '4.1':['Alors nous remplissons.', 'Un son en appelle', 'Et parfois, sans même'],
    '4.2':['Dans une émotion', 'Alors, pendant quelques instants', 'Une sensation.'],
    '4.3':["Elle est une manière", "Une manière d'habiter"],
    '4.4':['Et il existe aussi', 'Le silence dont il est question', 'À nous-mêmes.'],
    '4.5':['Le courage de rencontrer', "D'accueillir une peur.", 'Simplement en restant là.'],
    '5.1':['Le corps est là.', 'Et pourtant, une part', 'Nous passons souvent', 'Beaucoup moins à la vivre'],
    '5.2':['Dans un souffle qui change.', 'Dans ces variations'],
    '5.3':['Comme une lumière', 'Car les plus belles rencontres', 'Elles nous révèlent'],
    '5.4':['Et s’il s’agissait parfois'],
    '5.5':['Une ride peut porter', 'Une voix légèrement tremblante', 'La beauté n’efface pas', 'Elle ne nie ni la fragilité…'],
    '6.1':['Un moment où le souffle', 'Et soudain…', 'Le ciel est là.'],
    '6.2':['C’est regarder avec', 'Sans vouloir le posséder.', 'Simplement…'],
    '6.3':['Dans cette capacité', 'À laisser le monde'],
    '6.4':['Nous remarquons une lumière', 'Le silence entre deux mots.', 'Comme si la présence'],
    '6.5':['Qu’un instant peut', 'Comme si ce qui était', 'Et parfois, le corps', 'Et peut-être alors…', 'Pendant un instant, nous sommes'],
    '7.1':['Son regard change.', 'Et, presque toujours…', 'Le simple désir', 'Comme si quelque chose'],
    '7.2':['Quelque chose qui se fait sentir', 'Apprendre à vivre', 'À laisser parfois la vie'],
    '7.3':['Un regard.', 'Nous ne savons pas encore pourquoi.', 'Comme si le vivant'],
    '7.4':['Accueillir sa lumière', 'Non pas pour s’y résigner…', 'À force de vouloir'],
    '7.5':['Mais de pouvoir laisser', 'Car la sensibilité', 'Une manière d’accueillir']
  };
  // Coupures de ligne de la carte qui a servi de modèle.
  const lignesDuTemps = ['À produire.', 'À chercher des résultats.', 'Le vivant ne semble',
    'les naissances et les fins,', 'les floraisons et les repos,', 'les certitudes et les métamorphoses.',
    'un ralentissement est peut-être', 'une maturation invisible.'];
  function decouper(texteSource, debuts) {
    for (const debut of debuts) texteSource = texteSource.replace(' '+debut, '\n'+debut);
    return texteSource.split(/\n+/).filter(Boolean);
  }
  function composerStrophes(route) {
    page.classList.toggle('carte-breve', route.fragment.length < 280);
    for (const strophe of decouper(route.fragment, debutsDeStrophes[route.id] || [])) {
      const p = document.createElement('p');
      if (route.id === '1.3') {
        for (const ligne of decouper(strophe, lignesDuTemps)) {
          const vers = document.createElement('span');
          vers.textContent = ligne;
          p.append(vers, ' ');
        }
      } else {
        p.textContent = strophe;
      }
      texte.append(p);
    }
  }
  function placerLecture() {
    if (matchMedia('(max-width:680px)').matches) {
      // Centrer le papier et son action ensemble, hors de la barre mobile.
      const hauteur = window.visualViewport?.height || innerHeight;
      const reserve = parseFloat(getComputedStyle(lecture).paddingBottom);
      const bloc = entrer.getBoundingClientRect().bottom - indication.getBoundingClientRect().top;
      const libre = hauteur - reserve - bloc;
      const entete = document.querySelector('.site-header').offsetHeight;
      const garderEntete = libre >= entete + 24;
      section.classList.toggle('lecture-plein-ecran', !garderEntete);
      const limite = garderEntete ? entete : 0;
      const haut = limite + Math.max(4, (libre - limite) / 2);
      window.scrollBy({top:indication.getBoundingClientRect().top - haut,behavior:'instant'});
      return;
    }
    const marge = (document.querySelector('.site-header')?.getBoundingClientRect().height || 0) + 18;
    const espaceIndication = indication.hidden ? 0 : indication.offsetHeight;
    const libre = innerHeight - marge - espaceIndication - 20;
    const haut = marge + espaceIndication + Math.max(0,(libre - page.offsetHeight) / 2);
    window.scrollBy({top:page.getBoundingClientRect().top - haut,behavior:'instant'});
  }
  async function retourner(bouton, ouvrir, avecMouvement = true) {
    if (occupe) return;
    occupe = true;
    const tour = ++sequence;
    roue.stopper();
    if (ouvrir) {
      mandala.figer();
      mandala.memoriser();
    }
    const origine = (ouvrir ? bouton : page).getBoundingClientRect();
    const animer = avecMouvement && !motion.matches && !!page.animate;
    const url = new URL(location.href);
    if (ouvrir) url.searchParams.set('fragment', bouton.dataset.fragment);
    else url.searchParams.delete('fragment');
    history.replaceState(history.state, '', url);
    if (ouvrir) {
      source = bouton;
      depart = scrollY;
      const route = window.NOVA_ROUTE_DATA.routes[bouton.dataset.fragment];
      titre.textContent = bouton.querySelector('.carte-titre').textContent;
      lecture.style.setProperty('--papier',bouton.style.getPropertyValue('--papier'));
      texte.replaceChildren();
      composerStrophes(route);
      entrer.dataset.routeChoice = route.id;
    }
    const cible = ouvrir ? lecture : bouton;
    try {
      if (animer && ouvrir) {
        const fondus = Array.from(cercle.children).filter(el=>el!==bouton).map(el=>
          el.animate([{opacity:getComputedStyle(el).opacity},{opacity:0}],{duration:150,easing:'ease-in',fill:'forwards'}));
        await Promise.allSettled(fondus.map(animation=>animation.finished));
        fondus.forEach(animation=>animation.cancel());
        if (sequence !== tour) return;
      }
      mandala.arreter();
      choix.hidden = ouvrir;
      lecture.hidden = !ouvrir;
      if (ouvrir) {
        placerLecture();
        if (!avecMouvement) {
          // Un lien direct arrive avant le chargement des polices et le saut à l’ancre.
          const interaction = new AbortController();
          const annuler = () => interaction.abort();
          for (const type of ['pointerdown', 'keydown', 'wheel', 'touchstart']) {
            window.addEventListener(type, annuler, {once:true, passive:true, signal:interaction.signal});
          }
          const apresChargement = document.readyState === 'complete' ? Promise.resolve() :
            new Promise(resolve => window.addEventListener('pageshow', resolve, {once:true}));
          Promise.all([apresChargement, document.fonts.ready]).then(() => requestAnimationFrame(() => {
            if (!interaction.signal.aborted && sequence === tour && !lecture.hidden) placerLecture();
            annuler();
          }));
        }
      } else {
        section.classList.remove('lecture-plein-ecran');
        window.scrollTo({top:depart,behavior:'instant'});
        if (animer && !motion.matches) {
          for (const autre of cercle.children) {
            if (autre !== bouton) autre.animate([{opacity:0},{opacity:1}], {duration:420,delay:170,fill:'backwards',easing:'ease-out'});
          }
        }
      }
      const fin = (ouvrir ? page : bouton).getBoundingClientRect();
      if (animer && !motion.matches) {
        cible.style.visibility = 'hidden';
        vol = document.createElement('div');
        vol.className = 'mandala-vol';
        vol.inert = true;
        vol.setAttribute('aria-hidden','true');
        section.append(vol);
        await mandala.deployer(vol, bouton, page, origine, fin, ouvrir);
      }
    } finally {
      if (sequence === tour) {
        vol?.remove();
        vol = null;
        cible.style.visibility = '';
        (ouvrir ? titre : bouton).focus({preventScroll:true});
        occupe = false;
      }
    }
  }
  // L'indication reste hors du papier pour préserver la carte et sa composition.
  const indication = document.createElement('button');
  indication.type = 'button';
  indication.id = 'indication-retour';
  indication.textContent = 'Touchez à nouveau la carte pour la refermer.';
  page.before(indication);
  const refermer = () => {
    if (source && !lecture.hidden && !occupe) retourner(source, false);
  };
  indication.addEventListener('click', refermer);

  // Laisser le navigateur gérer le défilement, le zoom et la sélection native.
  let appui = null;
  const selectionActive = () => window.getSelection()?.isCollapsed === false;
  function annulerAppui() { appui = null; }
  page.addEventListener('pointerdown', e => {
    annulerAppui();
    if (occupe || !e.isPrimary || e.button !== 0 ||
        selectionActive() || e.target.closest('button, a, input, textarea, select')) return;
    appui = {id:e.pointerId, x:e.clientX, y:e.clientY, debut:e.timeStamp, haut:scrollY};
  });
  function verifierAppui(e) {
    if (!appui) return;
    if (e.pointerId !== appui.id || Math.hypot(e.clientX-appui.x, e.clientY-appui.y) > 8 ||
        Math.abs(scrollY-appui.haut) > 2 || selectionActive()) annulerAppui();
  }
  window.addEventListener('pointermove', verifierAppui, {passive:true});
  window.addEventListener('pointerup', e => {
    verifierAppui(e);
    if (!appui || e.timeStamp-appui.debut > 450 || !page.contains(e.target)) return annulerAppui();
    appui.fin = e.timeStamp;
  });
  window.addEventListener('pointercancel', annulerAppui);
  window.addEventListener('blur', annulerAppui);
  page.addEventListener('contextmenu', annulerAppui);
  document.addEventListener('selectionchange', () => { if (appui && selectionActive()) annulerAppui(); });
  page.addEventListener('click', e => {
    const simple = appui?.fin != null && e.timeStamp-appui.fin < 550 &&
      Math.abs(scrollY-appui.haut) <= 2 && !selectionActive() && !e.defaultPrevented;
    annulerAppui();
    if (simple) refermer();
  });

  const revoir = choix.querySelector('.revoir-ronde');
  mandala.observer();
  const roue = creerRondeLibre(cercle, motion, () => !occupe && lecture.hidden && !mandala.enAnimation(), () => mandala.arreter());
  revoir.addEventListener('click', () => {
    if (occupe || motion.matches) return;
    roue.reinitialiser();
    mandala.rejouer();
  });
  lecture.querySelector('.cartes-retour').addEventListener('click',()=>retourner(source,false));
  espace.addEventListener('keydown',e=>{ if(e.key==='Escape' && source && !lecture.hidden) retourner(source,false); });
  function afficher() {
    roue.placer();
    const question = cercle.querySelector('.cartes-question').getBoundingClientRect();
    const visible = Math.min(innerHeight, question.bottom) - Math.max(0, question.top);
    if (question.height && visible >= .6 * question.height) mandala.reveler();
  }
  function ouvrirFragment(id) {
    const graine = cercle.querySelector('[data-fragment="'+CSS.escape(id)+'"]');
    if (graine && lecture.hidden) retourner(graine, true, false);
  }
  return {configurer,reinitialiser,afficher,ouvrirFragment};
})();

const parcoursReveles = new Set();
let terminerRevelation;

function preparerRevelation(symbole, parcours) {
  terminerRevelation?.();
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (!window.IntersectionObserver || !symbole.animate || parcoursReveles.has(parcours)) return;
  const ailes = symbole.querySelector('title')?.textContent.trim() === 'S’ouvrir';
  const animations = [];
  function terminer() {
    observer.disconnect();
    for (const animation of animations) animation.cancel();
    symbole.classList.remove('en-attente');
    motion.removeEventListener('change', preference);
  }
  function preference() {
    if (motion.matches) terminer();
  }
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting && entry.intersectionRatio >= .12)) return;
    parcoursReveles.add(parcours);
    observer.disconnect();
    if (motion.matches) { terminer(); return; }
    let trait = 0;
    try {
      for (const node of symbole.querySelectorAll('ellipse, circle, path')) {
        const fill = node.getAttribute('fill') ?? node.parentElement.getAttribute('fill');
        const stroke = node.getAttribute('stroke') ?? node.parentElement.getAttribute('stroke');
        const halo = ['url(#amb)','url(#halo)','url(#pink)'].includes(fill);
        const ligne = stroke && (fill === 'none' || stroke === 'url(#starlines)');
        const or = fill === 'url(#gold)';
        const opacity = Number(node.getAttribute('opacity') ?? 1);
        let frames = [{opacity:0},{opacity}];
        let delay = halo ? 0 : or ? 600 : 1450;
        let duration = halo ? 1450 : or ? 1800 : 1550;
        if (ligne) {
          const length = node.getTotalLength() + 2;
          delay = 500 + Math.min(trait++, 3) * 135;
          duration = 1690;
          frames = [{strokeDasharray:length,strokeDashoffset:length,opacity:0},
            {opacity,offset:.18},{strokeDasharray:length,strokeDashoffset:0,opacity}];
        }
        if (ailes && node.closest('g') && node.tagName === 'path') {
          delay = 250;
          duration = 2100;
          frames = [{clipPath:'inset(0 0 100% 0)',opacity:0},
            {opacity,offset:.35},{clipPath:'inset(0 0 0% 0)',opacity}];
        } else if (ailes && node === symbole.lastElementChild) {
          delay = 2200;
          duration = 800;
          frames = [{opacity:0,filter:'brightness(1)'},{opacity,filter:'brightness(1.19)',offset:.7},
            {opacity,filter:'brightness(1)'}];
        }
        animations.push(node.animate(frames,{delay,duration,easing:'ease-in-out',fill:'backwards'}));
      }
      Promise.allSettled(animations.map(animation => animation.finished)).then(terminer);
    } finally {
      symbole.classList.remove('en-attente');
    }
  }, {threshold:.12});
  terminerRevelation = terminer;
  motion.addEventListener('change', preference);
  if (!motion.matches) symbole.classList.add('en-attente');
  observer.observe(symbole);
}

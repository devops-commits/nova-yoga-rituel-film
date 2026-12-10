(() => {
  const art = [...document.querySelectorAll('svg[data-nv-drawing]')];
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (motion.matches || !window.IntersectionObserver || !Element.prototype.animate) return;

  const playing = new Map();
  function showComplete(svg) {
    svg.dataset.traceState = 'complete';
    const animations = playing.get(svg) || [];
    playing.delete(svg);
    animations.forEach(animation => animation.cancel());
  }

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const svg = entry.target;
      if (!entry.isIntersecting || entry.intersectionRatio < .15 ||
          svg.dataset.traceState !== 'waiting' || svg.closest('details:not([open])')) continue;
      observer.unobserve(svg);
      const animations = [];
      playing.set(svg, animations);
      try {
        svg.dataset.traceState = 'drawing';
        for (const line of svg.querySelectorAll('[data-nv-trace]')) {
          animations.push(line.animate(
            [{strokeDashoffset:'1'}, {strokeDashoffset:'0'}],
            {duration:2000, easing:'ease-in-out', fill:'both'}
          ));
        }
        Promise.all(animations.map(a => a.finished)).then(
          () => showComplete(svg),
          () => showComplete(svg)
        );
      } catch {
        showComplete(svg);
      }
    }
  }, {threshold:[.15], rootMargin:'-8% 0px 0px 0px'});

  try {
    for (const svg of art) {
      svg.querySelectorAll('[data-nv-trace]').forEach(line => line.setAttribute('pathLength','1'));
      svg.dataset.traceState = 'waiting';
      observer.observe(svg);
    }
    motion.addEventListener('change', event => {
      if (!event.matches) return;
      observer.disconnect();
      art.forEach(showComplete);
    });
  } catch {
    observer.disconnect();
    art.forEach(showComplete);
  }
})();

(() => {
  const section = document.querySelector('.appuis-chemin');
  if (!section || !('IntersectionObserver' in window) || !CSS.supports('position', 'sticky')) return;
  const scene = section.querySelector('.appuis-scene');
  const plans = [...scene.querySelectorAll('.appui-plan')];
  const header = document.querySelector('.site-header');
  const animated = matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 520px)');
  let frame = 0;
  let visible = false;

  function ease(value) {
    const t = Math.max(0, Math.min(1, value));
    return t * t * (3 - 2 * t);
  }
  function paint() {
    frame = 0;
    if (!visible || !animated.matches || !section.offsetHeight) return;
    const distance = Math.max(1, section.offsetHeight - scene.offsetHeight);
    const top = parseFloat(getComputedStyle(scene).top);
    const progress = (top - section.getBoundingClientRect().top) / distance;
    const blend = .26;
    // Le plan précédent reste opaque sous l’image entrante.
    plans.forEach((plan, index) => {
      const start = index / plans.length - blend / 2;
      const end = (index + 1) / plans.length - blend / 2;
      const incoming = index === 0 ? 1 : ease((progress - start) / blend);
      const outgoing = index === plans.length - 1 ? 0 : ease((progress - end) / blend);
      const text = ease((incoming - .42) / .42) * (1 - ease(outgoing / .49));
      plan.style.setProperty('--photo', incoming.toFixed(3));
      plan.style.setProperty('--texte', text.toFixed(3));
    });
  }
  function schedule() {
    if (visible && animated.matches && !frame) frame = requestAnimationFrame(paint);
  }
  function configure() {
    section.classList.toggle('with-motion', animated.matches);
    if (header?.offsetHeight) section.style.setProperty('--appuis-top', header.offsetHeight + 'px');
    schedule();
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }).observe(section);
  if (header && 'ResizeObserver' in window) new ResizeObserver(configure).observe(header);
  animated.addEventListener('change', configure);
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', configure, { passive: true });
  configure();
})();

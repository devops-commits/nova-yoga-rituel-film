(() => {
  if (!document.documentElement.classList.contains('introduction-accueil')) return;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  if (reducedMotion.matches || !('IntersectionObserver' in window) || !Element.prototype.animate) return;

  const introduction = document.querySelector('#accueil .welcome-copy');
  const paragraphs = [...introduction.querySelectorAll('.introduction-paragraph')];
  const groups = [
    [introduction.querySelector('.introduction-lead')],
    [introduction.querySelector('.breath')],
    paragraphs,
    [introduction.querySelector('.introduction-invitation')]
  ];
  const byGroupStart = new Map(groups.map(group => [group[0], group]));
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      if (reducedMotion.matches) continue;
      const group = byGroupStart.get(entry.target);
      if (group.some(element => element.contains(document.activeElement))) continue;
      for (const element of group) {
        element.animate(
          [{ opacity: .68, transform: 'translateY(7px)' }, { opacity: 1, transform: 'none' }],
          { duration: 450, easing: 'ease-out' }
        );
      }
    }
  }, { threshold: .12 });

  for (const [first] of groups) observer.observe(first);
})();

(() => {
  const footer = document.querySelector('footer.footer');
  const slogan = footer.querySelector('.jade-devise');
  footer.querySelector('details').hidden = new URLSearchParams(location.search).get('mode') !== 'edition';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches || !('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();
    slogan.classList.remove('en-attente');
    if (!reduced.matches) slogan.classList.add('respiration');
  }, {threshold:.35});
  const finish = () => {
    observer.disconnect();
    slogan.classList.remove('en-attente','respiration');
    reduced.removeEventListener('change',finish);
  };
  reduced.addEventListener('change',finish);
  slogan.lastElementChild.addEventListener('animationend',finish,{once:true});
  slogan.classList.add('en-attente');
  observer.observe(slogan);
})();

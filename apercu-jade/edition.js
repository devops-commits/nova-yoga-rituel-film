NovaCollection.paginate(document.querySelector('#carnet > .pilot-book'));

(() => {
  const preview = document.querySelector('.nv-apercu');
  if (!preview) return;
  const pages = Array.from(preview.querySelectorAll('.nv-apercu-page'));
  const nav = preview.querySelector('nav');
  const [previous, next] = nav.querySelectorAll('button');
  const status = nav.querySelector('[aria-live]');
  let current = 0;

  function show(index, focus = false) {
    current = Math.max(0, Math.min(index, pages.length - 1));
    pages.forEach((page, i) => { page.hidden = i !== current; });
    previous.disabled = current === 0;
    next.disabled = current === pages.length - 1;
    next.textContent = current === 0 ? 'Feuilleter l’aperçu →' : 'Page suivante →';
    status.textContent = (current + 1) + ' sur ' + pages.length;
    if (focus) {
      pages[current].querySelector('h3').focus({preventScroll: true});
      preview.scrollIntoView({block: 'start'});
    }
  }

  previous.addEventListener('click', () => show(current - 1, true));
  next.addEventListener('click', () => show(current + 1, true));
  window.addEventListener('hashchange', () => {
    if (location.hash === '#le-carnet-du-chemin') show(0);
  });
  nav.hidden = false;
  show(0);
})();

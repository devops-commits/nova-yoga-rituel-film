(() => {
  if (new URLSearchParams(location.search).get('navigation') !== 'essai') return;

  const header = document.querySelector('.site-header');
  const nav = header.querySelector('.main-nav');
  const primary = Array.from(nav.querySelectorAll('button[data-go]'));
  const contact = document.createElement('a');
  contact.className = 'ny-header-contact';
  contact.href = '#rencontrer';
  contact.dataset.go = 'rencontrer';
  contact.textContent = 'Rencontrer Jade';
  header.insertBefore(contact, nav);

  const more = document.createElement('details');
  more.className = 'ny-menu-plus';
  const summary = document.createElement('summary');
  summary.textContent = 'Plus';
  summary.setAttribute('aria-label', 'Plus de rubriques');
  const list = document.createElement('div');
  list.className = 'ny-menu-rubriques';
  more.append(summary, list);

  const mobile = matchMedia('(max-width: 46rem)');
  const narrow = matchMedia('(max-width: 32rem)');
  function arrangeMenu() {
    const visible = mobile.matches ? (narrow.matches ? 2 : 3) : primary.length;
    more.open = false;
    primary.forEach((button, index) => (index < visible ? nav : list).append(button));
    if (visible < primary.length) nav.append(more);
    else more.remove();
  }

  function dismissMenu(returnFocus = false) {
    if (!more.open) return;
    more.open = false;
    if (returnFocus) summary.focus({preventScroll: true});
  }

  document.addEventListener('click', event => {
    if (!more.contains(event.target)) dismissMenu();
    else if (event.target.closest('[data-go]')) dismissMenu(true);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && more.open) {
      event.preventDefault();
      dismissMenu(true);
    }
  });
  more.addEventListener('focusout', event => {
    if (event.relatedTarget && !more.contains(event.relatedTarget)) dismissMenu();
  });
  window.addEventListener('popstate', () => dismissMenu());
  mobile.addEventListener('change', arrangeMenu);
  narrow.addEventListener('change', arrangeMenu);
  header.classList.add('ny-nav-essai');
  arrangeMenu();
})();

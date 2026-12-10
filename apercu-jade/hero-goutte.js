(() => {
  const hero = document.querySelector('#hero');
  const film = hero.querySelector('.hero-film');
  const video = film.querySelector('video');
  const movement = hero.querySelector('#hero-movement');
  const still = hero.querySelector('#hero-still');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const source = video.dataset.src;
  const labels = {
    still: 'Voir l’animation',
    loading: 'Annuler la lecture',
    playing: 'Mettre en pause',
    paused: 'Reprendre l’animation',
    ended: 'Rejouer l’animation'
  };
  let mode = 'still';
  let request = 0;
  let localSource;
  let inView = false;
  let automatic = !preference.matches && !navigator.connection?.saveData;

  function update(next) {
    mode = next;
    film.dataset.mode = mode;
    movement.textContent = labels[mode];
    still.hidden = mode === 'still' || mode === 'loading';
  }

  function showStill(returnFocus = false) {
    request++;
    video.pause();
    film.dataset.visible = 'false';
    update('still');
    if (returnFocus) movement.focus({ preventScroll: true });
  }

  // A local blob supports seeking even when the host only serves the entire MP4.
  function prepareSource() {
    if (!localSource) {
      localSource = fetch(source).then(async response => {
        if (!response.ok) throw new Error('Film indisponible');
        return URL.createObjectURL(await response.blob());
      }).catch(() => {
        localSource = undefined;
        return source;
      });
    }
    return localSource;
  }

  async function playClip(restart) {
    const current = ++request;
    update('loading');
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    if (!video.hasAttribute('src') || video.error) {
      const url = location.protocol === 'file:' ? source : await prepareSource();
      if (current !== request) return;
      video.src = url;
      video.load();
    }
    try {
      if (restart && video.readyState >= 1) video.currentTime = 0;
      await video.play();
    } catch {
      if (current === request) showStill();
    }
  }

  video.addEventListener('playing', () => {
    if (mode === 'loading') {
      film.dataset.visible = 'true';
      update('playing');
    }
  });
  video.addEventListener('ended', () => update('ended'));
  video.addEventListener('error', () => {
    if (mode !== 'still') showStill();
  });

  function onVisibilityChange() {
    if (inView && !document.hidden) {
      if (automatic && !preference.matches) {
        automatic = false;
        playClip(mode !== 'paused');
      }
    } else if (mode === 'loading' || mode === 'playing') {
      automatic = !preference.matches && !navigator.connection?.saveData;
      if (mode === 'loading') showStill();
      else {
        video.pause();
        update('paused');
      }
    }
  }

  still.addEventListener('click', () => {
    automatic = false;
    showStill(true);
  });
  movement.addEventListener('click', () => {
    automatic = false;
    if (mode === 'loading') showStill();
    else if (mode === 'playing') {
      video.pause();
      update('paused');
    } else playClip(mode !== 'paused');
  });
  preference.addEventListener('change', event => {
    if (event.matches) {
      automatic = false;
      showStill(document.activeElement === still);
    }
  });
  movement.hidden = false;
  document.addEventListener('visibilitychange', onVisibilityChange);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      onVisibilityChange();
    }).observe(hero);
  } else {
    inView = true;
    onVisibilityChange();
  }
})();

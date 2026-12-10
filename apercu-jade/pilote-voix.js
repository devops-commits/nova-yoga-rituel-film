(() => {
  const player = document.querySelector('.pilote-player');
  const audio = player.querySelector('audio');
  const play = player.querySelector('button');
  const timeline = player.querySelector('.pilote-timeline');
  const range = timeline.querySelector('input');
  const duration = player.querySelector('.pilote-duree');
  const [elapsed, end] = timeline.querySelectorAll('.pilote-temps span');

  function clock(time) {
    const seconds = Math.floor(time);
    return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
  }

  function syncTime() {
    if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
    range.disabled = false;
    range.max = audio.duration;
    range.value = audio.currentTime;
    range.setAttribute('aria-valuetext', clock(audio.currentTime) + ' sur ' + clock(audio.duration));
    timeline.style.setProperty('--progression', (100 * audio.currentTime / audio.duration) + '%');
    elapsed.textContent = clock(audio.currentTime);
    end.textContent = clock(audio.duration);
    duration.textContent = Math.floor(audio.duration) + ' secondes';
  }

  function syncPlay() {
    const playing = !audio.paused && !audio.ended;
    play.classList.toggle('en-lecture', playing);
    play.setAttribute('aria-label', playing ? 'Mettre en pause' : 'Écouter avec la voix de Jade');
  }

  function nativeControls() {
    play.hidden = true;
    timeline.hidden = true;
    audio.hidden = false;
    audio.controls = true;
  }

  play.addEventListener('click', () => {
    if (audio.paused || audio.ended) audio.play().catch(error => { if (error.name !== 'AbortError') nativeControls(); });
    else audio.pause();
  });
  range.addEventListener('input', () => {
    if (Number.isFinite(audio.duration)) audio.currentTime = Number(range.value);
    syncTime();
  });
  for (const event of ['loadedmetadata', 'durationchange', 'timeupdate', 'seeked']) audio.addEventListener(event, syncTime);
  for (const event of ['play', 'pause', 'ended']) audio.addEventListener(event, syncPlay);
  audio.addEventListener('emptied', () => {
    range.disabled = true;
    range.value = 0;
    range.removeAttribute('aria-valuetext');
    elapsed.textContent = '0:00';
    end.textContent = duration.textContent = '';
    timeline.style.setProperty('--progression', '0%');
    syncPlay();
    play.hidden = timeline.hidden = false;
    audio.hidden = true;
    audio.controls = false;
  });
  audio.addEventListener('error', nativeControls);
  if (audio.error) return;
  audio.controls = false;
  audio.hidden = true;
  play.hidden = false;
  timeline.hidden = false;
  syncTime();
  syncPlay();
})();

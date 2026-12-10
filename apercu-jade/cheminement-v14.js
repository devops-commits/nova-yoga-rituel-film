(() => {
  const chapter = document.getElementById('cheminement');
  const continuation = document.getElementById('cheminement-suite');
  const summary = continuation.querySelector('summary');
  const closeButton = document.getElementById('cheminement-replier');

  closeButton.hidden = false;
  closeButton.addEventListener('click', () => {
    continuation.open = false;
    summary.focus({preventScroll:true});
    summary.scrollIntoView({behavior:'instant', block:'center'});
  });
  chapter.addEventListener('toggle', () => {
    if (!chapter.open) continuation.open = false;
  });
})();

// Les quatre paragraphes éditoriaux approuvés pour le fragment 4.2.
const paragraphesApresLeFroid = Array.from(document.querySelectorAll('.pilote-fragment blockquote p'), p => p.textContent);

function afficherDirection(route, porte, titrePratique, sourceAudio) {
  const page = document.getElementById('pilote-42');
  if (page.dataset.parcours === route.id) return;
  page.dataset.parcours = route.id;
  const chercher = selector => page.querySelector(selector);
  const composition = compositionsNova[route.directionName];
  const symbole = document.getElementById('symbole-' + composition.slug).content.firstElementChild.cloneNode(true);
  chercher('.pilote-revelation > svg').replaceWith(symbole);
  preparerRevelation(symbole, route.id);
  chercher('.pilote-revelation h1').textContent = composition.name;
  chercher('.pilote-revelation p').textContent = composition.subtitle;
  chercher('.pilote-commun').style.backgroundColor = composition.pale;
  chercher('.pilote-commun h2').textContent = composition.phrase;
  chercher('.pilote-commun p').textContent = composition.body;

  function remplir(selector, tag, textes) {
    chercher(selector).replaceChildren(...textes.map(texte => {
      const element = document.createElement(tag);
      element.textContent = texte;
      return element;
    }));
  }
  remplir('.pilote-fragment blockquote', 'p', route.id === '4.2' ? paragraphesApresLeFroid : route.fragment.split(/\n+/));
  remplir('.pilote-miroir', 'p', route.mirror);
  remplir('.pilote-appuis ol', 'li', route.supports);
  chercher('.pilote-appuis blockquote').textContent = route.opening;
  page.querySelectorAll('.pilote-cards article').forEach((card, i) => {
    card.querySelector('h3').textContent = route.tools[i].title;
    card.querySelector('p').textContent = route.tools[i].description;
  });
  const art = chercher('.pilote-audio-art');
  art.src = porte.image;
  art.alt = porte.alt;
  const lecture = chercher('#pilote-silence');
  lecture.querySelectorAll('p').forEach(p => p.remove());
  for (const texte of route.experience) {
    const p = document.createElement('p');
    p.textContent = texte;
    lecture.append(p);
  }
  const audio = chercher('#pilote-audio');
  audio.pause();
  if (sourceAudio) audio.src = sourceAudio;
  else audio.removeAttribute('src');
  audio.load();
  chercher('.pilote-player').hidden = !sourceAudio;
  chercher('.pilote-voice > p').textContent = sourceAudio ? 'Vous pouvez écouter ma voix, lire en silence ou simplement passer à la suite.' : 'Vous pouvez lire en silence ou simplement passer à la suite.';
  const onde = (ondesNova[route.id] || []).map((h,i) => 'M'+(i*4+2)+','+(16-h/2).toFixed(1)+'v'+h);
  chercher('#pilote-trace').setAttribute('d', onde.join(' '));
  chercher('.lettre-pratique em').textContent = '« ' + titrePratique + ' »';
  preparerApparitionLettre(chercher('.pilote-paper'), route.id);
  chercher('input[name="parcours"]').value = route.id;
}

const lettresApparues = new Set();
let observationLettre;
function preparerApparitionLettre(papier, parcours) {
  observationLettre?.disconnect();
  papier.classList.remove('lettre-apparue');
  if (!window.IntersectionObserver || lettresApparues.has(parcours)) return;
  observationLettre = new IntersectionObserver(entrees => {
    if (!entrees.some(entree => entree.isIntersecting)) return;
    lettresApparues.add(parcours);
    observationLettre.disconnect();
    if (matchMedia('(prefers-reduced-motion:no-preference)').matches) {
      papier.classList.add('lettre-apparue');
    }
  }, {threshold:.08});
  observationLettre.observe(papier);
}

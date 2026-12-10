/* The printed edition, email and interactive pages share the route identifier. */
window.NovaCollection = (() => {
  const screen = document.getElementById('carnet');
  const original = screen.querySelector('.pilot-book');
  const book = screen.querySelector('.collection-book');
  const draft = new Map();
  const sheetNames = [
    ['couverture', 'Couverture'], ['seuil', 'Le commencement'], ['direction', 'La direction'],
    ['voix', 'L’expérience guidée'], ['pratique', 'La Pratique à garder'],
    ['regard', 'Un regard'], ['trace', 'Ma page personnelle'], ['suite', 'Le chemin reste ouvert']
  ];
  const directions = {
    'REVENIR': ['revenir', 'M64 19 A20 20 0 1 0 64 43 M59 23 A13 13 0 1 0 59 39 M54 27 A6 6 0 1 0 54 34'],
    'SE DÉPOSER': ['deposer', 'M12 36 Q48 69 84 36 M22 31 Q48 51 74 31 M48 9 Q39 22 48 25 Q57 22 48 9Z'],
    'RETROUVER L’ÉLAN': ['elan', 'M18 49 Q42 46 69 14 M35 40 Q27 23 40 23 Q47 30 35 40 M49 31 Q62 29 71 19'],
    'VOIR PLUS CLAIR': ['voir', 'M12 40 H84 M29 39 A19 19 0 0 1 67 39 M48 9 V3 M24 19 L17 13 M72 19 L79 13'],
    'RESSENTIR': ['ressentir', 'M12 40 Q22 41 31 30 T48 30 T65 31 T84 24 M18 47 Q33 45 41 39 T59 39'],
    'TRAVERSER': ['traverser', 'M18 43 Q18 16 38 16 Q55 17 56 37 M41 40 Q44 12 65 12 Q81 14 81 35 M11 44 Q35 53 56 42 T85 40'],
    'S’ACCUEILLIR': ['accueillir', 'M15 20 Q17 45 48 49 Q78 43 81 20 M27 16 Q31 35 48 41 Q64 36 71 17 M48 12 Q41 23 48 31 Q55 23 48 12Z']
  };
  const escape = value => String(value).replace(/[&<>"']/g, c => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
  })[c]);
  const paras = list => list.map(s => '<p>' + escape(s) + '</p>').join('');
  const image = (url, alt) => '<img src="' + escape(url) + '" alt="' + escape(alt) + '" decoding="async">';
  const label = s => '<div class="folio-label">' + escape(s) + '</div>';
  const title = s => '<h2 tabindex="-1">' + escape(s) + '</h2>';
  const inner = body => '<div class="folio-inner">' + body + '</div>';
  const fold = (summary, body) => '<details class="folio-fold"><summary>' + escape(summary) + '</summary><div>' + body + '</div></details>';
  function sheet(index, styles, body) {
    const [key, name] = sheetNames[index];
    return '<section class="folio-page ' + styles + '" data-folio="' + key + '" aria-label="' + name + '"' + (index ? ' hidden' : '') + '>' + body + '</section>';
  }
  function paginate(container) {
    const pages = Array.from(container.querySelectorAll('[data-folio]'));
    const menu = container.querySelector('.folio-menu details');
    const choices = Array.from(menu.querySelectorAll('button'));
    const previous = container.querySelector('[data-folio-step="-1"]');
    const next = container.querySelector('[data-folio-step="1"]');
    const position = container.querySelector('.folio-nav output');
    let current = 0;
    function show(index, focus = true) {
      if (index < 0 || index >= pages.length) return;
      if (index !== current) pages[current].querySelector('audio')?.pause();
      current = index;
      pages.forEach((page, i) => {
        page.hidden = i !== current;
        choices[i].setAttribute('aria-current', i === current ? 'page' : 'false');
      });
      previous.disabled = current === 0;
      next.disabled = current === pages.length - 1;
      position.textContent = (current + 1) + ' / ' + pages.length;
      menu.open = false;
      if (focus) {
        pages[current].querySelector('h2').focus({preventScroll: true});
        container.querySelector('.folio-menu').scrollIntoView({block:'start', behavior:'instant'});
      }
    }
    // A collection volume reuses its container when the reader changes routes.
    container.onclick = event => {
      const button = event.target.closest('[data-folio-to],[data-folio-step]');
      if (!button) return;
      const index = button.dataset.folioTo
        ? pages.findIndex(page => page.dataset.folio === button.dataset.folioTo)
        : current + Number(button.dataset.folioStep);
      show(index);
    };
    show(0, false);
  }

  function personalPage(id) {
    const field = book.querySelector('textarea');
    const status = book.querySelector('.trace-status');
    const key = 'nova-yoga.carnet.v1.' + id;
    let saved = '';
    try { saved = localStorage.getItem(key) || ''; } catch {}
    field.value = draft.get(id) ?? saved;
    if (saved && field.value === saved) status.textContent = 'Votre note enregistrée sur cet appareil est ouverte.';
    field.oninput = () => {
      draft.set(id, field.value);
      status.textContent = 'Modifications en cours. Vous pouvez enregistrer ou télécharger vos mots.';
    };
    book.querySelector('[data-note-save]').onclick = () => {
      try {
        if (field.value) localStorage.setItem(key, field.value);
        else localStorage.removeItem(key);
        status.textContent = field.value ? 'Vos mots sont enregistrés dans ce navigateur.' : 'La note enregistrée a été effacée.';
      } catch { status.textContent = 'L’enregistrement est indisponible ici. Vous pouvez télécharger vos mots.'; }
    };
    book.querySelector('[data-note-export]').onclick = () => {
      if (!field.value.trim()) { field.focus(); return; }
      const url = URL.createObjectURL(new Blob([field.value], {type:'text/plain;charset=utf-8'}));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'Nova-Yoga-Mes-mots-' + id + '.txt';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    };
  }

  function open(id) {
    const route = window.NovaCarnetsData[id];
    const pilot = id === '1.1';
    screen.classList.add('is-edition');
    original.hidden = !pilot;
    book.hidden = pilot;
    screen.querySelectorAll('audio').forEach(audio => audio.pause());
    if (pilot || !route) return;
    const [theme, path] = directions[route.direction];
    book.dataset.direction = theme;
    book.dataset.layout = route.layout;
    book.dataset.route = id;
    const p = route.practice;
    const art = image(route.image, route.imageAlt);
    const motif = '<svg class="direction-mark" width="96" height="60" viewBox="0 0 96 60" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="' + path + '"/></svg>';
    const download = '<a class="folio-link" href="carnets/' + id + '.pdf" download>Télécharger le carnet en PDF ↓</a>';
    const top = '<div class="folio-top"><button class="folio-link" data-go="email2">← Mon e-mail</button>' + download + '</div>';
    const menu = '<nav class="folio-menu" aria-label="Sommaire du carnet"><details><summary>Sommaire du carnet</summary><div>' + sheetNames.map(([key, name]) => '<button data-folio-to="' + key + '">' + name + '</button>').join('') + '</div></details></nav>';
    const cover = sheet(0, 'folio-cover', '<div class="folio-cover-pic">' + art + '</div><div class="folio-cover-paper">' + label('Nova Yoga · Parcours ' + id) + motif + '<h2 tabindex="-1">Mon Carnet<br><i>du chemin</i></h2><div class="folio-rule"></div><p class="collection-title">' + escape(p.title) + '</p><p class="folio-dir">Entrée ' + route.door + ' · ' + escape(route.directionName) + '</p><button class="folio-primary" data-folio-to="seuil">Ouvrir mon carnet</button></div>');
    const seuil = sheet(1, 'folio-threshold', '<div class="folio-door">' + image(route.doorImage,route.doorAlt) + '</div>' + inner(label('Entrée ' + route.door + ' · Le commencement') + title(route.doorTitle) + '<p class="folio-sub">' + escape(route.threshold) + '</p><hr><h3>Ces mots ont retenu votre attention</h3><p class="collection-fragment">' + escape(route.fragment) + '</p><p class="fragment-source">' + escape(route.source) + '</p>'));
    const tools = route.tools.map(t => '<h4>' + escape(t.title) + '</h4><p>' + escape(t.description) + '</p>').join('');
    const direction = sheet(2, 'folio-direction', '<div class="folio-poem">' + label(route.directionName) + motif + title(route.opening) + '</div>' + inner('<h3>' + escape(route.directionLabel) + '</h3>' + paras(route.mirror) + fold('Ce que cette direction peut soutenir','<ul>' + route.supports.map(s => '<li>' + escape(s) + '</li>').join('') + '</ul>') + fold('Quelques outils possibles',tools)));
    const audio = route.audio ? '<div class="folio-audio"><h3>Avec la voix de Jade</h3><audio controls preload="none" src="' + escape(route.audio) + '"></audio><a href="' + escape(route.audio) + '">Ouvrir le fichier audio</a></div>' : '';
    const voice = sheet(3, 'folio-voice', inner(label('Une expérience à retrouver') + title('L’expérience guidée') + audio + fold('Lire l’expérience en silence',paras(route.experience))));
    const practiceText = p.paragraphs.map(s => p.emphasis.includes(s) ? '<p class="practice-accent"><strong>' + escape(s) + '</strong></p>' : '<p>' + escape(s) + '</p>').join('');
    const keep = p.keep.length ? '<aside class="folio-keep"><h3>À garder avec vous</h3>' + paras(p.keep) + '</aside>' : '';
    const practice = sheet(4, 'folio-practice', '<figure class="collection-plate">' + art + '</figure>' + inner(label('La Pratique à garder') + title(p.title) + '<p>' + escape(p.intro) + '</p>' + (p.status === 'provisional' ? '<p>Texte provisoire</p>' : '') + practiceText + keep));
    const regard = sheet(5, 'folio-reflection', inner(label('Un regard sur ce que vous traversez') + title('Un regard pour prolonger') + paras(route.regard.paragraphs) + '<blockquote>' + escape(route.regard.question) + '</blockquote>'));
    const trace = sheet(6, 'folio-trace', inner(label('Votre trace') + title('Quelque chose à conserver, peut-être') + '<p>Un mot, une sensation, une phrase, une image, une question… ou simplement l’espace de cette page.</p><label class="folio-label" for="collection-note">Mes mots</label><textarea id="collection-note" rows="6" aria-describedby="collection-note-info"></textarea><p id="collection-note-info">Si vous choisissez d’enregistrer vos mots, ils resteront dans ce navigateur, sur cet appareil. Pour en garder une copie personnelle, vous pouvez aussi les télécharger.</p><div class="note-actions"><button class="folio-primary" data-note-save>Enregistrer sur cet appareil</button><button class="folio-link" data-note-export>Télécharger mes mots</button></div><p class="trace-status" aria-live="polite"></p>'));
    const end = sheet(7, 'folio-end', inner(label('Le chemin reste ouvert') + title('Continuer, revenir, conserver') + '<p>Vous pouvez refermer ce carnet et le garder près de vous. Vous pouvez revenir à cette Direction, choisir une autre Entrée, ou poursuivre seul avec ce qui vous accompagne déjà.</p><p>Si un accompagnement commence un jour avec Jade, il pourra ouvrir un nouveau chapitre dans ce même carnet, sans modifier les pages déjà traversées.</p><div class="folio-actions"><button class="folio-link" data-go="le-carnet-du-chemin">Les deux points de départ du carnet</button><button class="folio-link" data-go="rencontrer">Rencontrer Jade</button></div><div class="folio-actions">' + download + '<button class="folio-link" data-go="email2">Revenir à mon e-mail</button></div>'));
    const nav = '<nav class="folio-nav" aria-label="Feuilleter le carnet"><button data-folio-step="-1" aria-label="Page précédente">← Précédente</button><output aria-live="polite"></output><button data-folio-step="1" aria-label="Page suivante">Suivante →</button></nav>';
    book.innerHTML = '<div class="folio-frame">' + top + menu + cover + seuil + direction + voice + practice + regard + trace + end + nav + '</div>';
    personalPage(id);
    paginate(book);
  }
  return {open, paginate};
})();

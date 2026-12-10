const premiereLettre = (() => {
  const lettre = document.getElementById('lettre-jade');
  const trouver = selecteur => lettre.querySelector(selecteur);
  const formulaire = trouver('#pl-echange');
  const bouton = trouver('#pl-ouvrir');
  const livre = trouver('#pl-livre');
  const directions = JSON.parse(document.getElementById('directions-des-lettres').textContent);
  const destinations = {'lettre-pratique':'pl-livre','lettre-video':'pl-video','lettre-echange':'pl-echange'};

  function element(balise, texte, classe) {
    const noeud = document.createElement(balise);
    noeud.textContent = texte;
    if (classe) noeud.className = classe;
    return noeud;
  }

  function deplier(ouvert) {
    livre.hidden = !ouvert;
    bouton.setAttribute('aria-expanded',String(ouvert));
    bouton.textContent = ouvert ? 'Replier la pratique' : 'Découvrir ma pratique';
  }

  function sequences(pratique, paragraphes, parcours) {
    const zone = trouver('.pl-sequences');
    zone.replaceChildren();
    if (parcours === '1.1') {
      const invitation = document.querySelector('#email1-practice .practice-aside').cloneNode(true);
      invitation.className = 'pl-preface';
      zone.append(invitation);
    }
    let section;
    let numero = 0;
    for (const texte of paragraphes) {
      if (!section || pratique.emphasis.includes(texte)) {
        section = document.createElement('section');
        section.className = 'pl-sequence';
        section.append(element('div', String(++numero).padStart(2,'0'), 'pl-num'), element('h3',texte));
        zone.append(section);
      } else {
        section.append(element('p',texte));
      }
    }
  }

  function ouvrir(contenu, paragraphes) {
    const direction = directions[contenu.directionName];
    const pratique = contenu.practice;
    const code = contenu.id.replace('.','-');
    const entete = trouver('.pl-entete');
    entete.style.setProperty('--lueur',contenu.id === '4.2' ? '#f9eee7' : 'color-mix(in srgb,' + direction.couleur + ' 52%,#faf7f1)');
    const symbole = trouver('.pl-entete img');
    symbole.src = direction.image;
    symbole.alt = 'Symbole de la direction « ' + direction.nom + ' »';
    trouver('.pl-entete h1').textContent = direction.nom;
    trouver('.pl-poeme').textContent = direction.phrase;
    trouver('.pl-bonjour + p').textContent = 'Au fil des mots qui vous ont parlé, vous avez rencontré une direction : ' + direction.nom + '.';
    trouver('.pl-soutiens h2').textContent = 'Dans ce chemin précis, ' + direction.nom.toLocaleLowerCase('fr') + ' peut soutenir :';
    trouver('.pl-soutiens ul').replaceChildren(...contenu.supports.map(texte => element('li',texte)));
    trouver('.pl-soutiens blockquote').textContent = contenu.opening;
    const photo = trouver('.pl-photo');
    photo.src = contenu.image;
    photo.alt = contenu.imageAlt;
    trouver('.pl-cadeau h2').textContent = pratique.title;
    trouver('.pl-cadeau .pl-filet + p').textContent = pratique.intro;
    sequences(pratique, paragraphes, contenu.id);
    const fin = trouver('.pl-garder');
    fin.querySelectorAll('p').forEach(p => p.remove());
    fin.append(...pratique.keep.map(texte => element('p',texte)));
    const pdf = trouver('.pl-download a');
    pdf.href = contenu.id === '4.2' ? 'pratiques/apres-le-froid.pdf' : 'pratiques/pratique-' + code + '.pdf';
    pdf.download = 'Nova Yoga - ' + pratique.title + '.pdf';
    formulaire.elements.parcours.value = contenu.id;
    for (const lien of lettre.querySelectorAll('.pl-apercu a')) lien.href = pageAddress(lien.dataset.go,contenu.id).href;
    deplier(false);
  }

  bouton.addEventListener('click', () => deplier(livre.hidden));
  formulaire.addEventListener('submit', event => event.preventDefault());
  return {
    destinations, ouvrir,
    nouvelleRencontre(prenom) {
      formulaire.reset();
      trouver('.pl-bonjour').textContent = prenom ? 'Bonjour ' + prenom + ',' : 'Bonjour,';
    },
    rejoindre(ancre) {
      if (ancre === 'lettre-pratique') deplier(true);
      document.getElementById(destinations[ancre]).scrollIntoView({block:'start',behavior:'instant'});
    }
  };
})();

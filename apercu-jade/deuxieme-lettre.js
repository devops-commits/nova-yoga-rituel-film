const deuxiemeLettre = (() => {
  const lettre = document.getElementById('deuxieme-lettre-jade');
  const trouver = selecteur => lettre.querySelector(selecteur);
  const directions = JSON.parse(document.getElementById('directions-des-lettres').textContent);
  const rythmes = JSON.parse(document.getElementById('rythme-deuxiemes-lettres').textContent);
  const voiles = trouver('.dl-voiles').cloneNode();
  const titreRevenir = document.querySelector('#email2-pilot h2').textContent;
  let parcoursAffiche;

  function creer(balise, classe, texte) {
    const noeud = document.createElement(balise);
    if (classe) noeud.className = classe;
    if (texte) noeud.textContent = texte;
    return noeud;
  }

  function composerTexte(parcours) {
    const essai = trouver('.dl-essai');
    const {sauge, oracle} = rythmes[parcours.id];
    const paragraphes = parcours.regard.paragraphs;
    let colonne = creer('div','dl-colonne');
    essai.replaceChildren(colonne);
    if (parcours.id === '1.1') colonne.append(creer('h2','dl-intertitre',titreRevenir));
    paragraphes.forEach((texte, index) => {
      if (index === sauge) {
        const pause = creer('div','dl-sauge');
        const trait = creer('span','dl-trait');
        trait.setAttribute('aria-hidden','true');
        pause.append(trait,creer('p','',texte));
        colonne = creer('div','dl-colonne');
        essai.append(pause,colonne);
      } else {
        let classe = '';
        if (index === 0) classe = 'dl-incipit';
        if (index === paragraphes.length - 1) classe = 'dl-finale';
        if (index === oracle) {
          classe = 'dl-oracle';
          colonne.append(voiles.cloneNode());
        }
        colonne.append(creer('p',classe,texte));
      }
    });
  }

  function ouvrir(id) {
    trouver('#dl-bonjour').textContent = document.getElementById('pl-bonjour').textContent;
    if (id === parcoursAffiche) return;
    const parcours = window.NovaCarnetsData[id];
    const direction = directions[parcours.directionName];
    const symbole = trouver('.dl-symbole');
    symbole.src = direction.image;
    symbole.alt = 'Symbole de la direction ' + direction.nom;
    trouver('.dl-direction').textContent = direction.nom + ' · ' + direction.phrase;
    lettre.style.setProperty('--lueur',direction.nom === 'Se déposer' ? '#f7eae1' : 'color-mix(in srgb,' + direction.couleur + ' 55%,#faf7f1)');
    composerTexte(parcours);

    const question = parcours.regard.question.replace(/^Et vous…\s*/u,'');
    trouver('.dl-question h2').textContent = question.charAt(0).toLocaleUpperCase('fr') + question.slice(1);
    const couverture = trouver('.dl-carnet img');
    couverture.src = id === '4.2' ? 'lettres/illustrations/couverture-apres-le-froid.jpg' : 'lettres/illustrations/couvertures/' + id + '.jpg';
    couverture.alt = 'Couverture de Mon Carnet du chemin · ' + direction.nom + (id === '1.1' ? '' : ' · ' + parcours.practice.title);
    trouver('.dl-carnet a').href = pageAddress('carnet',id).href;
    trouver('.dl-nav [data-go=email1]').href = pageAddress('email1',id).href;
    parcoursAffiche = id;
  }
  return {ouvrir};
})();

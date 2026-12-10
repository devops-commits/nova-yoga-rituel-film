(() => {
  'use strict';
  const invitations = {
  "1.2": {
    "image": "lettres/illustrations/1.2.jpg",
    "width": 50,
    "alt": "La lumière dessine des reflets dans un bol, sous des feuillages.",
    "tint": "#e3e8e4"
  },
  "1.3": {
    "image": "lettres/illustrations/1.3.jpg",
    "width": 49,
    "alt": "Une théière et une tasse parmi les fleurs du jardin.",
    "tint": "#e3e8e4"
  },
  "1.4": {
    "image": "lettres/illustrations/1.4.jpg",
    "width": 48,
    "alt": "La lune au-dessus des toits, vue depuis une fenêtre entrouverte.",
    "tint": "#e3e8e4"
  },
  "1.5": {
    "image": "lettres/illustrations/1.5.jpg",
    "width": 52,
    "alt": "Un fil de lumière relie le ciel à la terre au crépuscule.",
    "tint": "#eee1dd"
  },
  "2.1": {
    "image": "lettres/illustrations/2.1.jpg",
    "width": 132,
    "alt": "Une portée dorée flotte dans une brume de lumière sauge.",
    "tint": "#e4e9df"
  },
  "2.2": {
    "image": "lettres/illustrations/2.2.jpg",
    "width": 132,
    "alt": "Une étoffe bleu pétrole repose dans un écrin en bois ouvert.",
    "tint": "#e6e7da"
  },
  "2.3": {
    "image": "lettres/illustrations/2.3.jpg",
    "width": 132,
    "alt": "Le soleil traverse une porte entrouverte et éclaire le seuil en pierre.",
    "tint": "#efe0da"
  },
  "2.4": {
    "image": "lettres/illustrations/2.4.jpg",
    "width": 132,
    "alt": "Un passage rocheux s’ouvre sur un chemin, des oliviers et les collines de Provence.",
    "tint": "#efe0da"
  },
  "2.5": {
    "image": "lettres/illustrations/2.5.jpg",
    "width": 132,
    "alt": "Une plume claire flotte à la surface d’un ruisseau.",
    "tint": "#efe0da"
  },
  "3.1": {
    "image": "lettres/illustrations/3.1.jpg",
    "width": 132,
    "alt": "Une petite braise corail luit sous une fine couche de cendre.",
    "tint": "#f1e2d6"
  },
  "3.2": {
    "image": "lettres/illustrations/3.2.jpg",
    "width": 132,
    "alt": "Une lanterne éclaire les premières pierres d’un chemin au crépuscule.",
    "tint": "#f1e2d6"
  },
  "3.3": {
    "image": "lettres/illustrations/3.3.jpg",
    "width": 132,
    "alt": "Deux graines de pissenlit s’envolent au bord du chemin.",
    "tint": "#f1e2d6"
  },
  "3.4": {
    "image": "lettres/illustrations/3.4.jpg",
    "width": 132,
    "alt": "Les dernières feuilles de deux branches se frôlent presque.",
    "tint": "#f1e2d6"
  },
  "3.5": {
    "image": "lettres/illustrations/3.5.jpg",
    "width": 132,
    "alt": "Des manchots empereurs se serrent les uns contre les autres sur la banquise.",
    "tint": "#efe0da"
  },
  "3.6": {
    "image": "lettres/illustrations/3.6.jpg",
    "width": 132,
    "alt": "Une éclipse assombrit les collines et le chemin sous un ciel bordé de lumière.",
    "tint": "#efe0da"
  },
  "4.1": {
    "image": "lettres/illustrations/4.1.jpg",
    "width": 101,
    "alt": "Une trouée de ciel bleu se dessine entre les feuilles d’un tilleul.",
    "tint": "#e3e8e4"
  },
  "4.2": {
    "image": "lettres/illustrations/4.2.jpg",
    "width": 132,
    "alt": "Une vallée enneigée s’étend entre les sapins et les sommets alpins.",
    "tint": "#e3e8e4"
  },
  "4.3": {
    "image": "lettres/illustrations/4.3.jpg",
    "width": 132,
    "alt": "Le ciel et la mer se rejoignent à l’horizon.",
    "tint": "#e6e7da"
  },
  "4.4": {
    "image": "lettres/illustrations/4.4.jpg",
    "width": 132,
    "alt": "Un ciel étoilé enveloppe le paysage nocturne.",
    "tint": "#e6e7da"
  },
  "4.5": {
    "image": "lettres/illustrations/4.5.jpg",
    "width": 132,
    "alt": "Une fleur se tient dans la lumière de l’aube.",
    "tint": "#eee1dd"
  },
  "5.1": {
    "image": "lettres/illustrations/5.1.jpg",
    "width": 132,
    "alt": "Le soleil traverse une pluie fine au-dessus des herbes et des fleurs.",
    "tint": "#e4e9df"
  },
  "5.2": {
    "image": "lettres/illustrations/5.2.jpg",
    "width": 86,
    "alt": "Une onde rose et dorée se dessine sur un fond lumineux.",
    "tint": "#e4e9df"
  },
  "5.3": {
    "image": "lettres/illustrations/5.3.jpg",
    "width": 132,
    "alt": "Un ruban de lumière dorée relie deux arches aux tons ocre et bleu profond.",
    "tint": "#e4e9df"
  },
  "5.4": {
    "image": "lettres/illustrations/5.4.jpg",
    "width": 132,
    "alt": "Une touche de couleur traverse des lavis turquoise, jaunes et roses.",
    "tint": "#e6e7da"
  },
  "5.5": {
    "image": "lettres/illustrations/5.5.jpg",
    "width": 132,
    "alt": "Un livre ouvert et des fleurs séchées reposent dans la lumière.",
    "tint": "#eee1dd"
  },
  "6.1": {
    "image": "lettres/illustrations/6.1.jpg",
    "width": 132,
    "alt": "Des nappes de lumière dorée traversent une eau turquoise.",
    "tint": "#e3e8e4"
  },
  "6.2": {
    "image": "lettres/illustrations/6.2.jpg",
    "width": 132,
    "alt": "Des voiles verts et ivoire laissent paraître un cœur rose.",
    "tint": "#e6e7da"
  },
  "6.3": {
    "image": "lettres/illustrations/6.3.jpg",
    "width": 132,
    "alt": "Des formes translucides enveloppent un creux de lumière dorée.",
    "tint": "#dde8e2"
  },
  "6.4": {
    "image": "lettres/illustrations/6.4.jpg",
    "width": 132,
    "alt": "Une vague ivoire se soulève parmi des ondes vertes.",
    "tint": "#dde8e2"
  },
  "6.5": {
    "image": "lettres/illustrations/6.5.jpg",
    "width": 132,
    "alt": "Des bulles irisées flottent dans une lumière bleue et dorée.",
    "tint": "#dde8e2"
  },
  "7.1": {
    "image": "lettres/illustrations/7.1.jpg",
    "width": 132,
    "alt": "Des pétales roses aux bords dorés flottent sur un fond turquoise.",
    "tint": "#f1e2d6"
  },
  "7.2": {
    "image": "lettres/illustrations/7.2.jpg",
    "width": 132,
    "alt": "Des carrés de lumière se déploient dans des nuances de prune et de turquoise.",
    "tint": "#dde8e2"
  },
  "7.3": {
    "image": "lettres/illustrations/7.3.jpg",
    "width": 132,
    "alt": "Un fil de lumière traverse des voiles bleu profond, ocre et corail.",
    "tint": "#dde8e2"
  },
  "7.4": {
    "image": "lettres/illustrations/7.4.jpg",
    "width": 132,
    "alt": "De grands voiles colorés s’élèvent vers des points de lumière.",
    "tint": "#eee1dd"
  },
  "7.5": {
    "image": "lettres/illustrations/7.5.jpg",
    "width": 132,
    "alt": "Des rubans dorés, turquoise et pourpres se croisent dans la lumière.",
    "tint": "#eee1dd"
  }
};
  const frame = document.createElement('template');
  frame.innerHTML = "<table class=\"edition-invitation\" role=\"presentation\" width=\"100%\" cellspacing=\"0\" cellpadding=\"0\" border=\"0\" style=\"width:100%;margin:28px 0;background:#f5f1e8;border:1px solid #d4cbb9;\">\n<tr><td class=\"letter-band\" bgcolor=\"#e4e9df\" style=\"padding:18px 16px;\">\n<table role=\"presentation\" width=\"100%\" cellspacing=\"0\" cellpadding=\"0\" border=\"0\"><tr>\n<td width=\"30%\" align=\"center\" valign=\"middle\" style=\"padding-right:12px;\"><img class=\"letter-art\" width=\"96\" alt=\"\" style=\"max-width:100%;height:auto;display:block;border:0;margin:auto;\"></td>\n<td valign=\"middle\" style=\"color:#2c483e;\"><p style=\"font:normal 13px/1.5 Arial,sans-serif;letter-spacing:1px;text-transform:uppercase;margin:0 0 7px;\">Le Carnet du chemin</p><h3 style=\"font:normal 26px/1.15 Georgia,serif;color:#29483c;margin:0;\">Une trace de votre parcours <span class=\"letter-number\"></span></h3></td>\n</tr></table></td></tr>\n<tr><td style=\"padding:20px 18px 22px;font:16px/1.6 Arial,sans-serif;color:#29483c;\"><p style=\"margin:0 0 16px;\">Retrouvez l’Entrée, le fragment, la Direction, l’expérience et ce prolongement, sans résultat, sans score et sans profil.</p>\n<table role=\"presentation\" cellspacing=\"0\" cellpadding=\"0\" border=\"0\"><tr><td bgcolor=\"#304c40\" style=\"border-radius:3px;mso-padding-alt:14px 18px;\"><a class=\"letter-link\" style=\"display:inline-block;padding:14px 18px;color:#ffffff;font:bold 15px/1.4 Arial,sans-serif;text-decoration:none;\">Ouvrir mon Carnet du chemin</a></td></tr></table>\n</td></tr></table>";
  window.NovaLettres = {
    render(routeId) {
      const model = invitations[routeId];
      if (!model) return;
      const previous = document.querySelector('#email2-validated .carnet-invite');
      const card = frame.content.firstElementChild.cloneNode(true);
      card.classList.add('carnet-invite');
      const image = card.querySelector('.letter-art');
      image.src = model.image;
      image.alt = model.alt;
      image.width = model.width;
      card.querySelector('.letter-band').setAttribute('bgcolor', model.tint);
      const number = card.querySelector('.letter-number');
      number.id = 'email2-validated-carnet-id';
      number.textContent = routeId;
      const link = card.querySelector('.letter-link');
      link.href = pageAddress('carnet', routeId).href;
      link.dataset.go = 'carnet';
      previous.replaceWith(card);
    }
  };
})();

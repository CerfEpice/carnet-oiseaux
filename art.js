// Tout le dessin : portraits, icônes, fiches, oiseau qui tourne
const BASE = [
  '....................',
  '..........ooooo.....',
  '.........ohhhhho....',
  '........ohhhhehho...',
  '........ohhhccckkk..',
  '.......obbccccco....',
  '......obbbbrrrro....',
  '....oobwwwwrrrro....',
  '..ootbbwwwwwrrro....',
  'ootttoobwwwvvvo.....',
  'ooooo..oovvvvoo.....',
  '.........ooooo......',
  '..........l..l......',
  '.........ll.ll......'];
// couleurs : h calotte, c joue, b dos, w aile, r poitrine, v ventre, t queue, k bec, l pattes
const mk = (h, c, b, w, r, v, t, k = '#d9a520', l = '#b07a2a', shape = '') => ({ h, c, b, w, r, v, t, k, l, shape });
const N = '#24211f', W = '#f6f1e4', G = '#8b8f94', BR = '#8a6a45';
export const PORTRAITS = {
  'Erithacus rubecula': mk(BR, '#e0702f', BR, '#75583a', '#e0702f', W, '#6b5034', N),
  'Turdus merula': mk(N, N, N, '#35302c', N, N, N, '#f08a1c', '#5a4634'),
  'Parus major': mk(N, W, '#6f8a3a', '#56718c', '#e8cf3a', '#e8cf3a', '#46566b', N, '#566070'),
  'Cyanistes caeruleus': mk('#2f7fd0', W, '#7a9a45', '#2f6fb8', '#f0d63c', '#f0d63c', '#2f6fb8', N, '#566070'),
  'Passer domesticus': mk('#7d7f82', '#cfc8bb', '#8a5a32', '#6e4526', '#4a3c32', '#cfc8bb', '#5d4630', '#4a3c32'),
  'Fringilla coelebs': mk('#6d8097', '#c9745a', '#8a5a3a', N, '#c9745a', '#e8d3c4', '#4b4b50', '#7f8792'),
  'Columba palumbus': mk('#7f93a8', '#7f93a8', '#77889a', '#687687', '#b58590', '#d7d2cd', '#4d5660', '#e59a3c', '#c2555a', 'gros'),
  'Streptopelia decaocto': mk('#d9c8b3', '#d9c8b3', '#bda88e', '#a8937a', '#dccbb8', '#e8ddce', '#9a876f', '#3c342e', '#b5555a', 'gros'),
  'Corvus corone': mk(N, N, N, '#343438', N, N, N, '#111', '#222', 'gros'),
  'Pica pica': mk(N, N, N, '#27507a', N, W, '#1f4a45', '#111', '#222', 'longue'),
  'Garrulus glandarius': mk('#d9d0c0', '#b58a78', '#a77b68', '#3f86c9', '#b58a78', W, N, '#333', '#8a6a55', 'huppe'),
  'Sturnus vulgaris': mk('#3d3550', '#2f4a45', '#3a3346', '#4a4034', '#45365a', '#33443f', '#3a322c', '#e6c13a', '#b5655a'),
  'Dendrocopos major': mk(N, W, N, W, W, '#d5362c', N, '#555', '#666'),
  'Picus viridis': mk('#d5362c', N, '#6f8f35', '#5c7a2c', '#b9c99a', '#cfd9b0', '#d6c43a', '#666', '#777'),
  'Nannus troglodytes': mk('#7a5230', '#c9a37a', '#7a5230', '#5f3f24', '#b08a63', '#a8845f', '#5f3f24', '#5a4030', '#8a6a4a', 'dressee'),
  'Sylvia atricapilla': mk(N, '#a9aaa8', '#6f7470', '#5d615e', '#a9aaa8', '#c6c6c2', '#55595a', '#555', '#666'),
  'Chloris chloris': mk('#8fa83a', '#a9bc45', '#7f9636', '#e4cf2f', '#a9bc45', '#c3c96a', '#5b5a40', '#e3c4a5', '#c08a70'),
  'Carduelis carduelis': mk(N, '#d5362c', '#a9794a', '#f0cf2a', W, W, N, '#efd9c0', '#c59a85'),
  'Phylloscopus collybita': mk('#7f7d45', '#c9c18a', '#7f7d45', '#66653a', '#d6cd96', '#e8e2bd', '#5e5c35', '#8a6a3a', '#3c342a'),
  'Hirundo rustica': mk('#1f3566', '#b5432c', '#1f3566', '#172a52', '#1f3566', W, '#172a52', N, '#444', 'fourche'),
  // les quatre derniers : pas encore de trois quarts, ils ne tournent pas
  'Phoenicurus ochruros': mk(BR, BR, BR, BR, BR, W, BR),
  'Periparus ater': mk(BR, BR, BR, BR, BR, W, BR),
  'Apus apus': mk(BR, BR, BR, BR, BR, W, BR),
  'Prunella modularis': mk(BR, BR, BR, BR, BR, W, BR),
  'Turdus philomelos': mk(BR, BR, BR, BR, BR, W, BR),
  'Motacilla alba': mk(BR, BR, BR, BR, BR, W, BR),
  'Sitta europaea': mk(BR, BR, BR, BR, BR, W, BR),
  'Luscinia megarhynchos': mk(BR, BR, BR, BR, BR, W, BR),
  'Buteo buteo': mk(BR, BR, BR, BR, BR, W, BR),
  'Anas platyrhynchos': mk(BR, BR, BR, BR, BR, W, BR),
  'Chroicocephalus ridibundus': mk(BR, BR, BR, BR, BR, W, BR),
  'Ardea cinerea': mk(BR, BR, BR, BR, BR, W, BR),
};
// Ceux dont on a les 8 angles : les seuls qui tournent
export const TURNING = new Set(Object.keys(PORTRAITS).slice(0, 28));
const PLAIN = mk('#8d7f6c', '#a99b86', '#8d7f6c', '#766a59', '#b8ab96', '#d9cfbc', '#6e6252', '#6a5a45', '#6a5a45');

// Les portraits dessinés (planches ChatGPT détourées), chargés avant le premier affichage
const DRAWN = {};
const load = (key, file) => new Promise(done => {
  const img = new Image();
  img.onload = () => { DRAWN[key] = img; done(); }; img.onerror = done;
  img.src = `birds/${file}.png?v=19`;
});
const slug = latin => latin.toLowerCase().replace(' ', '-');
await Promise.all([...Object.keys(PORTRAITS).map(l => load(l, slug(l))), load('open', 'erithacus-rubecula-open')]);

// Oiseau vivant : œil et bec repérés sur chaque dessin (x et y de l'œil, début du bec, ligne du bec)
const FACE = {
  'Phoenicurus ochruros': [288, 88, 311, 100],
  'Periparus ater': [293, 93, 316, 102],
  'Apus apus': [293, 78, 317, 86],
  'Prunella modularis': [286, 80, 311, 88],
  'Turdus philomelos': [273, 75, 297, 84],
  'Motacilla alba': [288, 98, 318, 104],
  'Sitta europaea': [269, 108, 297, 115],
  'Luscinia megarhynchos': [289, 80, 312, 90],
  'Buteo buteo': [279, 48, 304, 62],
  'Anas platyrhynchos': [279, 52, 298, 80],
  'Chroicocephalus ridibundus': [297, 51, 322, 74],
  'Ardea cinerea': [240, 42, 258, 57, 10],
  'Carduelis carduelis': [277, 80, 305, 96], 'Chloris chloris': [279, 86, 306, 98], 'Columba palumbus': [295, 57, 318, 78],
  'Corvus corone': [285, 53, 303, 66], 'Cyanistes caeruleus': [277, 95, 318, 100], 'Dendrocopos major': [264, 45, 294, 47],
  'Erithacus rubecula': [270, 106, 302, 112], 'Fringilla coelebs': [277, 92, 309, 104], 'Garrulus glandarius': [284, 74, 314, 92],
  'Hirundo rustica': [300, 70, 328, 80], 'Nannus troglodytes': [266, 116, 298, 116], 'Parus major': [273, 87, 309, 96],
  'Passer domesticus': [286, 74, 314, 90], 'Phylloscopus collybita': [283, 118, 315, 118], 'Pica pica': [295, 58, 314, 70],
  'Picus viridis': [265, 42, 290, 50], 'Streptopelia decaocto': [299, 71, 320, 92], 'Sturnus vulgaris': [272, 75, 290, 80],
  'Sylvia atricapilla': [283, 100, 310, 107], 'Turdus merula': [270, 96, 302, 103],
};
const made = {};
function variant(latin, kind) {
  const key = `${latin} ${kind}`, img = DRAWN[latin];
  if (made[key]) return made[key];
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false;
  g.drawImage(img, 0, 0);
  const [ex, ey, bx, by, eye] = FACE[latin];
  if (kind === 'blink') {
    // la paupière prend la couleur la plus présente autour de l'œil
    const r = eye || (latin === 'Turdus merula' ? 11 : 18), seen = {};
    for (let a = 0; a < 40; a++) {
      const [R, G, B, A] = g.getImageData(Math.round(ex + (r + 6) * Math.cos(a / 40 * 2 * Math.PI)), Math.round(ey + (r + 6) * Math.sin(a / 40 * 2 * Math.PI)), 1, 1).data;
      if (A) { const k = `${R >> 4},${G >> 4},${B >> 4}`; (seen[k] ||= [0, `rgb(${R},${G},${B})`])[0]++; }
    }
    // l'œil de la sittelle est dans son masque noir
    g.fillStyle = latin === 'Sitta europaea' ? '#1c1a1f' : Object.values(seen).sort((a, b) => b[0] - a[0])[0][1];
    g.beginPath(); g.arc(ex, ey, r, 0, 2 * Math.PI); g.fill();
    g.fillStyle = '#220802'; g.fillRect(ex - r + 4, ey, r * 2 - 8, 6);
    if (latin === 'Corvus corone' || latin === 'Pica pica' || latin === 'Sylvia atricapilla') { g.fillStyle = '#8a7f8c'; g.fillRect(ex - r + 4, ey + 6, r * 2 - 8, 3); }
  } else {
    // la moitié basse du bec s'abaisse, de plus en plus vers la pointe, gorge sombre entre les deux
    const w = img.width - bx, h = 30;
    g.clearRect(bx, by, w, h);
    for (let x = 0; x < w; x += 9) {
      const drop = Math.min(14, 5 + Math.round(x / 5));
      g.drawImage(img, bx + x, by, 9, h, bx + x, by + drop, 9, h);
      if (x < 18) { g.fillStyle = '#7c2a20'; g.fillRect(bx + x, by, 9, drop); }
      if (g.getImageData(bx + x + 4, by + drop + 4, 1, 1).data[3]) { g.fillStyle = '#220802'; g.fillRect(bx + x, by + drop, 9, 3); }
    }
  }
  return made[key] = c;
}

// Il chante : il sautille et ouvre le bec ; renvoie de quoi l'arrêter
export function perform(canvas, latin) {
  let t = 0;
  canvas.classList.add('hop');
  const timer = setInterval(() => drawBird(canvas, latin, { open: ++t % 2 === 1 }), 280);
  return () => { clearInterval(timer); canvas.classList.remove('hop'); drawBird(canvas, latin); };
}
// Au repos, tous les oiseaux dessinés clignent des yeux de temps en temps
export function blink() {
  for (const c of document.querySelectorAll('canvas.bird.art:not(.hop):not(.mystery)')) {
    const latin = c.dataset.latin;
    drawBird(c, latin, { blink: true });
    setTimeout(() => { if (!c.classList.contains('hop')) drawBird(c, latin); }, 160);
  }
}
setInterval(blink, 3200);

export function drawBird(canvas, latin, { mystery = false, open = false, blink = false } = {}) {
  const p = PORTRAITS[latin] || PLAIN, c = canvas.getContext('2d');
  const img = !DRAWN[latin] || !(open || blink) ? DRAWN[latin] : variant(latin, open ? 'open' : 'blink');
  canvas.dataset.latin = latin; canvas.classList.toggle('mystery', mystery);
  canvas.classList.toggle('art', !!img);
  if (img) {
    canvas.width = img.width; canvas.height = img.height;
    c.drawImage(img, 0, 0);
    if (mystery) { c.globalCompositeOperation = 'source-in'; c.fillStyle = '#b5a488'; c.fillRect(0, 0, img.width, img.height); }
    return;
  }
  canvas.width = 20; canvas.height = 16;
  const rows = BASE.map(r => r.split(''));
  if (p.shape === 'longue') { rows[10].splice(0, 2, 't', 't'); rows[11].splice(0, 4, 't', 't', 't', 'o'); rows[12].splice(0, 2, 'o', 'o'); }
  if (p.shape === 'fourche') { rows[7].splice(0, 3, 'o', 't', 't'); rows[8][3] = 't'; rows[9][2] = '.'; rows[10].splice(0, 3, 'o', 't', 't'); }
  if (p.shape === 'dressee') { [[5,3],[6,3],[6,4],[7,4]].forEach(([y, x]) => rows[y][x] = 't'); }
  const put = (x, y, color) => { c.fillStyle = color; c.fillRect(x, y + 2, 1, 1); };
  rows.forEach((row, y) => row.forEach((k, x) => {
    if (k === '.') return;
    put(x, y, mystery ? '#b5a488' : k === 'o' ? '#3b2a1e' : k === 'e' ? '#000' : p[k]);
  }));
  if (!mystery) {
    put(13, 3, '#fff'); put(14, 3, '#000');
    if (p.shape === 'huppe') { put(11, 0, p.h); put(12, 0, p.h); put(10, -1, p.h); }
    if (p.shape === 'gros') { put(9, 5, '#fff'); put(10, 6, '#fff'); if (latin === 'Corvus corone') { put(9, 5, p.w); put(10, 6, p.w); } }
    if (open) { put(16, 5, p.k); put(17, 6, p.k); }
  }
}

// Petites icônes 9x9
const ICONS = {
  fiche: ['.........', '.xxxxxxx.', '.x.....x.', '.x.xxx.x.', '.x.....x.', '.x.xxx.x.', '.x.....x.', '.xxxxxxx.', '.........'],
  moon: ['...xxx...','..xxx....','.xxx.....','.xx......','.xx......','.xxx.....','..xxx..x.','...xxxx..','.........'],
  duo: ['.........','.xx...xx.','xxxx.xxxx','xxxx.xxxx','.xx...xx.','.xx...xx.','.x.....x.','.........','.........'],
  talk: ['.xxxxxxx.','x.......x','x.x.x.x.x','x.......x','.xxx.xxx.','...x.x...','...xx....','...x.....','.........'],
  wing: ['.........','x.......x','xx.....xx','.xxx.xxx.','..xxxxx..','...xxx...','...x.x...','..x...x..','.........'],
  seasons: ['...xxx...','..xxxxx..','.x.xxx.x.','xxx.x.xxx','xxxx.xxxx','xxx.x.xxx','.x.xxx.x.','..xxxxx..','...xxx...'],
  choir: ['.........','..xxxxxx.','..x....x.','..x....x.','..x....x.','.xx...xx.','xxx..xxx.','.x....x..','.........'],
  snow: ['....x....','.x..x..x.','..x.x.x..','...xxx...','xxxx.xxxx','...xxx...','..x.x.x..','.x..x..x.','....x....'],
  ten: ['.........','.x..xxxx.','xx..x..x.','.x..x..x.','.x..x..x.','.x..x..x.','xxx.xxxx.','.........','.........'],
  crown: ['.........','x...x...x','xx.xxx.xx','xxxxxxxxx','x.xxxxx.x','xxxxxxxxx','xxxxxxxxx','.........','.........'],
  brush: ['.......xx','......xxx','.....xxx.','....xxx..','...xxx...','..xx.....','.xxx.....','xxxx.....','xx.......'],
  flame: ['....x....','...xx....','...xxx.x.','.x.xxxxx.','.xxxx.xx.','xxxx..xxx','xxx....xx','.xx...xx.','..xxxxx..'],
  cal: ['.x.....x.','xxxxxxxxx','x.......x','xxxxxxxxx','x.x.x.x.x','x.......x','x.x.x.x.x','x.......x','xxxxxxxxx'],
  cup: ['xxxxxxxxx','x.xxxxx.x','x.xxxxx.x','.xxxxxxx.','...xxx...','....x....','....x....','..xxxxx..','.xxxxxxx.'],
  goals: ['...xxx...','..x...x..','.x..x..x.','x..xxx..x','x.xxxxx.x','x..xxx..x','.x.x.x.x.','..x...x..','...xxx...'],
  sun: ['....x....','.x.....x.','...xxx...','..xxxxx..','x.xxxxx.x','..xxxxx..','...xxx...','.x.....x.','....x....'],
  leaf: ['......xxx','....xxxxx','..xxxxxxx','.xxxx.xx.','.xxx.xxx.','.xx.xxx..','.x.xxx...','.xxx.....','x........'],
  pin: ['...xxx...','..xxxxx..','.xx...xx.','.xx...xx.','..xxxxx..','...xxx...','....x....','....x....','..xxxxx..'],
  wood: ['...xxxx..','..xxxxxx.','..xxx.xxx','..xxxxx..','..xxx....','.xxxx....','.xxxx....','..xx.....','.xx......'],
  gear: ['...xxx...','.x.xxx.x.','.xxxxxxx.','xxx...xxx','xxx...xxx','xxx...xxx','.xxxxxxx.','.x.xxx.x.','...xxx...'],
  listen: ['...xxx...','...xxx...','...xxx...','.x.xxx.x.','.x.xxx.x.','.x.....x.','..xxxxx..','....x....','..xxxxx..'],
  book: ['.........','xxx...xxx','x..x.x..x','x.x.x.x.x','x...x...x','x.x.x.x.x','x...x...x','xxxx.xxxx','....x....'],
  labo: ['..xxxxx..','...x.x...','...x.x...','...x.x...','..x...x..','.x.....x.','.xxxxxxx.','.xxxxxxx.','..xxxxx..'],
  note: ['....xxx..','....xxxx.','....x..x.','....x....','....x....','..xxx....','.xxxx....','.xxxx....','..xx.....'],
};
export function icon(name, color = '#fff') {
  const c = document.createElement('canvas'); c.width = c.height = 9; c.className = 'icon';
  const g = c.getContext('2d'); g.fillStyle = color;
  ICONS[name].forEach((r, y) => [...r].forEach((p, x) => p === 'x' && g.fillRect(x, y, 1, 1)));
  return c;
}

// Fiches des 20 oiseaux les plus familiers : taille, où le voir, à l'oreille
export const FICHES = {
  'Erithacus rubecula': ['14 cm', 'Jardins, sous-bois, haies.', 'Phrases claires et un peu mélancoliques, même en hiver.'],
  'Turdus merula': ['25 cm', 'Pelouses, parcs, forêts.', 'Chant flûté et posé, souvent à l\'aube et au soir.'],
  'Parus major': ['14 cm', 'Jardins, parcs, mangeoires.', 'Un refrain sonore à deux notes, répété.'],
  'Cyanistes caeruleus': ['11 cm', 'Jardins et bois de feuillus.', 'Notes aiguës suivies d\'un trille.'],
  'Passer domesticus': ['15 cm', 'Villes et villages.', 'Des « tchip » bavards, en bande.'],
  'Fringilla coelebs': ['15 cm', 'Bois, parcs, jardins.', 'Cascade de notes finie par une fioriture.'],
  'Columba palumbus': ['40 cm', 'Parcs, champs, villes.', 'Roucoulement grave à cinq syllabes.'],
  'Streptopelia decaocto': ['32 cm', 'Villages et jardins.', 'Trois « hou-HOU-hou » répétés.'],
  'Corvus corone': ['47 cm', 'Partout, des champs aux villes.', 'Croassements secs, souvent par séries.'],
  'Pica pica': ['45 cm', 'Villes, haies, campagne.', 'Jacassement rapide et râpeux.'],
  'Garrulus glandarius': ['34 cm', 'Forêts et grands parcs.', 'Cri rauque et brutal, en alerte.'],
  'Sturnus vulgaris': ['21 cm', 'Villes, pelouses, vergers.', 'Babil grinçant plein d\'imitations.'],
  'Dendrocopos major': ['23 cm', 'Forêts et parcs arborés.', 'Un « kik » sec et des tambourinages brefs.'],
  'Picus viridis': ['33 cm', 'Vergers, parcs, pelouses.', 'Un grand éclat de rire.'],
  'Nannus troglodytes': ['10 cm', 'Buissons et tas de bois.', 'Chant très puissant avec des trilles.'],
  'Sylvia atricapilla': ['14 cm', 'Bois, haies, jardins.', 'Gazouillis qui finit en flûte claire.'],
  'Chloris chloris': ['15 cm', 'Jardins, parcs, haies.', 'Trilles et un long « djuiii » nasal.'],
  'Carduelis carduelis': ['12 cm', 'Friches, vergers, jardins.', 'Babil vif et tintant.'],
  'Phylloscopus collybita': ['11 cm', 'Bois et buissons.', 'Il répète « tsip-tsap » comme son nom anglais.'],
  'Hirundo rustica': ['19 cm', 'Fermes et campagne, à la belle saison.', 'Gazouillis continu avec un grincement.'],
  'Phoenicurus ochruros': ['14 cm', 'Toits, murs, rochers.', 'Strophes avec un bruit de papier froissé.'],
  'Periparus ater': ['11 cm', 'Forêts de conifères, grands parcs.', 'Un « ti-tu ti-tu » vif et aigu.'],
  'Apus apus': ['17 cm', 'Dans le ciel des villes, l\'été.', 'Cris stridents en vol, par bandes.'],
  'Prunella modularis': ['14 cm', 'Haies et buissons, au sol.', 'Petit gazouillis rapide et aigu.'],
  'Turdus philomelos': ['22 cm', 'Bois, parcs, jardins.', 'Chaque motif répété deux ou trois fois.'],
  'Motacilla alba': ['18 cm', 'Parkings, pelouses, bords d\'eau.', 'Un « tsi-lip » sec en vol.'],
  'Sitta europaea': ['14 cm', 'Vieux arbres, forêts et parcs.', 'Sifflets forts et répétés.'],
  'Luscinia megarhynchos': ['16 cm', 'Fourrés épais, près de l\'eau.', 'Chant riche et puissant, même la nuit.'],
  'Buteo buteo': ['52 cm', 'Campagne et lisières, sur un poteau.', 'Un miaulement aigu en vol.'],
  'Anas platyrhynchos': ['55 cm', 'Mares, lacs, rivières.', 'Le « coin-coin » vient surtout de la femelle.'],
  'Chroicocephalus ridibundus': ['38 cm', 'Rivières, lacs, villes, côtes.', 'Cris rauques et criards.'],
  'Ardea cinerea': ['95 cm', 'Bords d\'eau et prés humides.', 'Un « fraaank » rauque en vol.'],
};

export const LOOKS = {"Erithacus rubecula": "Rond, face et poitrine orange.", "Turdus merula": "Mâle noir au bec orange, femelle brune.", "Parus major": "Tête noire, joues blanches, ventre jaune barré de noir.", "Cyanistes caeruleus": "Calotte bleue, ventre jaune.", "Passer domesticus": "Brun et trapu ; le mâle a une bavette noire.", "Fringilla coelebs": "Mâle à poitrine rosée et calotte bleu-gris.", "Columba palumbus": "Gros pigeon gris avec une tache blanche au cou.", "Streptopelia decaocto": "Beige clair, fin collier noir.", "Corvus corone": "Entièrement noire, bec épais.", "Pica pica": "Noire et blanche, longue queue à reflets.", "Garrulus glandarius": "Brun rosé, aile à miroir bleu.", "Sturnus vulgaris": "Noir à reflets, piqueté en hiver.", "Dendrocopos major": "Noir et blanc, bas-ventre rouge.", "Picus viridis": "Vert, calotte rouge, croupion jaune.", "Nannus troglodytes": "Minuscule boule brune, queue dressée.", "Sylvia atricapilla": "Grise ; calotte noire (mâle) ou rousse (femelle).", "Chloris chloris": "Vert olive, barre jaune sur l'aile.", "Carduelis carduelis": "Face rouge, large bande jaune sur l'aile.", "Phylloscopus collybita": "Petit, brun olive, sans cesse en mouvement.", "Hirundo rustica": "Dos bleu nuit, gorge rousse, queue fourchue.", 'Phoenicurus ochruros': 'Gris sombre, queue rousse qui tremble.', 'Periparus ater': 'Petite, tête noire et joues blanches.', 'Apus apus': 'Brun-noir, longues ailes en faux.', 'Prunella modularis': 'Brun rayé, tête et gorge grises.', 'Turdus philomelos': 'Dos brun, poitrine mouchetée.', 'Motacilla alba': 'Noir, blanc et gris, longue queue.', 'Sitta europaea': 'Dos bleu-gris, masque noir, ventre orangé.', 'Luscinia megarhynchos': 'Brun uni, queue rousse.', 'Buteo buteo': 'Grand rapace brun, poitrine tachée.', 'Anas platyrhynchos': 'Mâle à tête verte et bec jaune.', 'Chroicocephalus ridibundus': 'Blanche et grise, bec et pattes rouges.', 'Ardea cinerea': 'Très grand, gris, long bec jaune.'};

// L'oiseau qui tourne : 5 dessins (face, 3/4, profil, 3/4 dos, dos), les 3 autres angles en miroir
export function turnBird(latin) {
  const canvas = document.createElement('canvas'); canvas.width = 480; canvas.height = 320; canvas.className = 'volume';
  const g = canvas.getContext('2d'), sheet = new Image();
  let angle = 1, last = null, moved = 0, touched = false, spin;
  function paint() {
    const i = ((angle % 8) + 8) % 8, mirror = i > 4;
    g.clearRect(0, 0, 480, 320);
    g.save();
    if (mirror) { g.translate(480, 0); g.scale(-1, 1); }
    g.drawImage(sheet, (mirror ? 8 - i : i) * 480, 0, 480, 320, 0, 0, 480, 320);
    g.restore();
    canvas.dataset.angle = i;
  }
  sheet.onload = () => { paint(); spin = setInterval(() => { if (!touched && canvas.isConnected) { angle++; paint(); } }, 600); };
  sheet.onerror = () => canvas.replaceWith(Object.assign(document.createElement('small'), { textContent: 'Image indisponible.' }));
  sheet.src = `birds/turn/${latin.toLowerCase().replace(' ', '-')}.png?v=19`;
  canvas.onpointerdown = e => { last = e.clientX; moved = 0; touched = true; canvas.setPointerCapture(e.pointerId); };
  // un cran tous les 30 points de glissement
  canvas.onpointermove = e => {
    if (last == null) return;
    moved += e.clientX - last; last = e.clientX;
    const steps = Math.trunc(moved / 30);
    if (steps) { angle += steps; moved -= steps * 30; paint(); }
  };
  canvas.onpointerup = canvas.onpointercancel = () => last = null;
  canvas.stop = () => clearInterval(spin);
  return canvas;
}

// Tout le dessin : portraits, icônes, fiches, rouge-gorge en volume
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
  'Troglodytes troglodytes': mk('#7a5230', '#c9a37a', '#7a5230', '#5f3f24', '#b08a63', '#a8845f', '#5f3f24', '#5a4030', '#8a6a4a', 'dressee'),
  'Sylvia atricapilla': mk(N, '#a9aaa8', '#6f7470', '#5d615e', '#a9aaa8', '#c6c6c2', '#55595a', '#555', '#666'),
  'Chloris chloris': mk('#8fa83a', '#a9bc45', '#7f9636', '#e4cf2f', '#a9bc45', '#c3c96a', '#5b5a40', '#e3c4a5', '#c08a70'),
  'Carduelis carduelis': mk(N, '#d5362c', '#a9794a', '#f0cf2a', W, W, N, '#efd9c0', '#c59a85'),
  'Phylloscopus collybita': mk('#7f7d45', '#c9c18a', '#7f7d45', '#66653a', '#d6cd96', '#e8e2bd', '#5e5c35', '#8a6a3a', '#3c342a'),
  'Hirundo rustica': mk('#1f3566', '#b5432c', '#1f3566', '#172a52', '#1f3566', W, '#172a52', N, '#444', 'fourche'),
};
const PLAIN = mk('#8d7f6c', '#a99b86', '#8d7f6c', '#766a59', '#b8ab96', '#d9cfbc', '#6e6252', '#6a5a45', '#6a5a45');

// Les portraits dessinés (planches ChatGPT détourées), chargés avant le premier affichage
const DRAWN = {};
const load = (key, file) => new Promise(done => {
  const img = new Image();
  img.onload = () => { DRAWN[key] = img; done(); }; img.onerror = done;
  img.src = `birds/${file}.png?v=10`;
});
const slug = latin => latin.toLowerCase().replace(' ', '-');
await Promise.all([...Object.keys(PORTRAITS).map(l => load(l, slug(l))), load('open', 'erithacus-rubecula-open')]);

export function drawBird(canvas, latin, { mystery = false, open = false } = {}) {
  const p = PORTRAITS[latin] || PLAIN, c = canvas.getContext('2d');
  const img = open && latin === 'Erithacus rubecula' ? DRAWN.open : DRAWN[latin];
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
  'Troglodytes troglodytes': ['10 cm', 'Buissons et tas de bois.', 'Chant très puissant avec des trilles.'],
  'Sylvia atricapilla': ['14 cm', 'Bois, haies, jardins.', 'Gazouillis qui finit en flûte claire.'],
  'Chloris chloris': ['15 cm', 'Jardins, parcs, haies.', 'Trilles et un long « djuiii » nasal.'],
  'Carduelis carduelis': ['12 cm', 'Friches, vergers, jardins.', 'Babil vif et tintant.'],
  'Phylloscopus collybita': ['11 cm', 'Bois et buissons.', 'Il répète « tsip-tsap » comme son nom anglais.'],
  'Hirundo rustica': ['19 cm', 'Fermes et campagne, à la belle saison.', 'Gazouillis continu avec un grincement.'],
};

export const LOOKS = {"Erithacus rubecula": "Rond, face et poitrine orange.", "Turdus merula": "Mâle noir au bec orange, femelle brune.", "Parus major": "Tête noire, joues blanches, ventre jaune barré de noir.", "Cyanistes caeruleus": "Calotte bleue, ventre jaune.", "Passer domesticus": "Brun et trapu ; le mâle a une bavette noire.", "Fringilla coelebs": "Mâle à poitrine rosée et calotte bleu-gris.", "Columba palumbus": "Gros pigeon gris avec une tache blanche au cou.", "Streptopelia decaocto": "Beige clair, fin collier noir.", "Corvus corone": "Entièrement noire, bec épais.", "Pica pica": "Noire et blanche, longue queue à reflets.", "Garrulus glandarius": "Brun rosé, aile à miroir bleu.", "Sturnus vulgaris": "Noir à reflets, piqueté en hiver.", "Dendrocopos major": "Noir et blanc, bas-ventre rouge.", "Picus viridis": "Vert, calotte rouge, croupion jaune.", "Troglodytes troglodytes": "Minuscule boule brune, queue dressée.", "Sylvia atricapilla": "Grise ; calotte noire (mâle) ou rousse (femelle).", "Chloris chloris": "Vert olive, barre jaune sur l'aile.", "Carduelis carduelis": "Face rouge, large bande jaune sur l'aile.", "Phylloscopus collybita": "Petit, brun olive, sans cesse en mouvement.", "Hirundo rustica": "Dos bleu nuit, gorge rousse, queue fourchue."};

// Rouge-gorge en petits cubes
function voxels() {
  const list = [], inside = (x, y, z, cx, cy, cz, rx, ry, rz) => ((x-cx)/rx)**2 + ((y-cy)/ry)**2 + ((z-cz)/rz)**2 <= 1;
  for (let x = -9; x <= 9; x++) for (let y = -8; y <= 9; y++) for (let z = -5; z <= 5; z++) {
    const body = inside(x, y, z, 0, 0, 0, 5.6, 4.6, 4.4), head = inside(x, y, z, 3, 4.5, 0, 3.6, 3.4, 3.4);
    let col = null;
    if (body || head) {
      col = '#8a6a45';
      if (x >= 2 && y >= -1 && y <= 5) col = '#e0702f';
      if (y < -1 && x > -3) col = '#efe3cc';
      if (body && Math.abs(z) >= 3 && x < 2 && y >= -2 && y <= 2) col = '#6b5034';
      if (head && x === 5 && y === 5 && Math.abs(z) >= 2) col = '#111111';
    }
    if (!col && x >= 7 && x <= 8 && y === 4 && z === 0) col = '#d9a520';
    if (!col && x <= -5 && x >= -9 && y === Math.round(-x / 3) - 1 && Math.abs(z) <= 1) col = '#6b5034';
    if (!col && Math.abs(z) === 2 && ((x === 0 && y <= -5 && y >= -7) || (y === -8 && x >= 0 && x <= 2))) col = '#b07a2a';
    if (col) list.push([x, y, z, col]);
  }
  return list;
}
const FACES = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
export function robin3d() {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 120; canvas.className = 'volume';
  const g = canvas.getContext('2d'), cubes = voxels(), used = new Set(cubes.map(v => v.slice(0, 3).join()));
  const faces = [];
  cubes.forEach(([x, y, z, col]) => FACES.forEach(n => {
    if (used.has([x + n[0], y + n[1], z + n[2]].join())) return;
    const [u, v] = [0, 1, 2].filter(i => !n[i]);
    const pts = [[-1,-1],[1,-1],[1,1],[-1,1]].map(([a, b]) => { const p = [x + n[0]/2, y + n[1]/2, z + n[2]/2]; p[u] += a/2; p[v] += b/2; return p; });
    faces.push({ n, pts, col: [1, 3, 5].map(i => parseInt(col.slice(i, i + 2), 16)) });
  }));
  let yaw = -0.6, drag = null, touched = false;
  const tilt = 0.32, S = 5.4;
  function paint() {
    const cy = Math.cos(yaw), sy = Math.sin(yaw), ct = Math.cos(tilt), st = Math.sin(tilt);
    const turn = ([x, y, z]) => { const X = x*cy + z*sy, Z = -x*sy + z*cy; return [X, y*ct - Z*st, y*st + Z*ct]; };
    g.clearRect(0, 0, 120, 120);
    faces.map(f => ({ f, n: turn(f.n), q: f.pts.map(turn) })).filter(o => o.n[2] > 0.01)
      .sort((a, b) => a.q.reduce((s, p) => s + p[2], 0) - b.q.reduce((s, p) => s + p[2], 0))
      .forEach(({ f, n, q }) => {
        const light = 0.62 + 0.38 * Math.max(0, n[0]*-0.3 + n[1]*0.7 + n[2]*0.65);
        g.fillStyle = g.strokeStyle = `rgb(${f.col.map(c => Math.min(255, c * light) | 0).join()})`;
        g.beginPath(); q.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](60 + p[0]*S, 62 - p[1]*S)); g.closePath(); g.fill(); g.stroke();
      });
  }
  canvas.onpointerdown = e => { drag = e.clientX; touched = true; canvas.setPointerCapture(e.pointerId); };
  canvas.onpointermove = e => { if (drag != null) { yaw += (e.clientX - drag) * 0.02; drag = e.clientX; paint(); } };
  canvas.onpointerup = canvas.onpointercancel = () => drag = null;
  paint();
  const spin = setInterval(() => { if (touched || !canvas.isConnected) return; yaw += 0.08; paint(); }, 80);
  canvas.stop = () => clearInterval(spin);
  return canvas;
}

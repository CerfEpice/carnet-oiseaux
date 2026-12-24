// Le classeur : couverture, anneaux, une page par oiseau, CD du chant, déco et timbres
import { icon, perform } from './art.js?v=19';
import { DECOR, MONTHS } from './seasons.js?v=19';
const KEY = 'carnet-deco';
const COLORS = { r: '#a8442f', g: '#4f7a3a', b: '#2f6f8f', y: '#e0ac2b', p: '#d9819b', w: '#fff6e0', k: '#3b2a1e', n: '#8a5a32' };
const STICKERS = {
  fleur: ['..ppp....', '.ppppp...', 'ppp.pppp.', 'pp.y.pppp', 'ppp.pppp.', '.pppppp..', '...ppp...', '....g....', '...gg....'],
  feuille: ['......ggg', '....ggggg', '..ggggkgg', '.ggggkggg', '.gggkggg.', '.ggkggg..', '.gkggg...', '.kggg....', 'k........'],
  soleil: ['....y....', '.y.....y.', '...yyy...', '..yyyyy..', 'y.yyyyy.y', '..yyyyy..', '...yyy...', '.y.....y.', '....y....'],
  coeur: ['.rr...rr.', 'rrrr.rrrr', 'rwrrrrrrr', 'rrrrrrrrr', 'rrrrrrrrr', '.rrrrrrr.', '..rrrrr..', '...rrr...', '....r....'],
  champi: ['...rrr...', '..rwrrr..', '.rrrrrwr.', 'rwrrrrrrr', 'rrrrwrrrr', '...www...', '...www...', '..wwwww..', '.........'],
  etoile: ['....y....', '...yyy...', '...yyy...', 'yyyyyyyyy', '.yyyyyyy.', '..yyyyy..', '.yyy.yyy.', '.yy...yy.', 'y.......y'],
  trefle: ['..gg.gg..', '.gggggg..', '..ggkgg..', '.ggkkkgg.', 'gggkgkggg', '.gg.k.gg.', '....k....', '....kk...', '.........'],
  gland: ['....k....', '..nnnnn..', '.nknknkn.', '.nnnnnnn.', '..yyyyy..', '..yyyyy..', '..yyyyy..', '...yyy...', '....y....'],
  nuage: ['.........', '...ww....', '..wwww.w.', '.wwwwwwww', 'wwwwwwwww', 'wbwwwwwbw', '.bbbbbbb.', '.........', '.........'],
  goutte: ['....b....', '....b....', '...bbb...', '..bbbbb..', '.bwbbbbb.', '.bwbbbbb.', '.bbbbbbb.', '..bbbbb..', '.........'],
  lune: ['...yyy...', '..yyy....', '.yyy.....', '.yy......', '.yy......', '.yyy.....', '..yyy..y.', '...yyyy..', '.........'],
  pomme: ['....n.gg.', '....ngg..', '.rrrnrrr.', 'rwrrrrrrr', 'rwrrrrrrr', 'rrrrrrrrr', '.rrrrrrr.', '..rr.rr..', '.........'],
  papillon: ['bb.....bb', 'bbb.k.bbb', 'bwbbkbbwb', 'bbbbkbbbb', '.bbbkbbb.', '.ppbkbpp.', 'pppp.pppp', 'pp.....pp', '.........'],
  coccinelle: ['...k.k...', '....k....', '..kkkkk..', '.rrrkrrr.', 'rkrrkrrkr', 'rrrrkrrrr', 'rrkrkrkrr', '.rrrkrrr.', '..rr.rr..'],
  abeille: ['..ww.ww..', '.wwwwwww.', '..wwkww..', '.ykykyk..', 'yykykykyk', 'yykykykkk', '.ykykyk..', '.........', '.........'],
  escargot: ['.........', '..nnn....', '.nyyyn...', 'nynnnyn.k', 'nynyynnyk', 'nynnnynyy', '.nyyynyyy', 'yyyyyyyy.', '.........'],
  grenouille: ['.gg...gg.', 'gwkg.gwkg', 'ggggggggg', 'ggggggggg', 'gpgkkkgpg', 'ggggggggg', '.ggwwwgg.', 'gg.....gg', '.........'],
  chat: ['k.......k', 'kk.....kk', 'kkkkkkkkk', 'kkkkkkkkk', 'kykkkkkyk', 'kkkkpkkkk', 'kwkwkwkwk', '.kkkkkkk.', '.........'],
  poisson: ['.........', '...yyy...', 'y.yyyyy..', 'yyyyyyky.', 'yyywyyyyy', 'yyyyyyyy.', 'y.yyyyy..', '...yyy...', '.........'],
  plume: ['......bbb', '....bbbkb', '...bbbkbb', '..bbbkbb.', '..bbkbbb.', '.bbkbbb..', '.bkbb....', '.k.......', 'k........'],
  nid: ['.........', '..ww.ww..', '.wwwwwww.', '.wwwwwww.', 'nnwwnwwnn', 'nynnynnyn', '.nnynnyn.', '..nnnnn..', '.........'],
  patte: ['..kk.kk..', '..kk.kk..', 'kk.....kk', 'kk.kkk.kk', '..kkkkk..', '.kkkkkkk.', '.kkkkkkk.', '..kk.kk..', '.........'],
  note: ['...kkkkk.', '...kkkkk.', '...k...k.', '...k...k.', '...k...k.', '.kkk.kkk.', 'kkkkkkkk.', '.kk..kk..', '.........'],
  flocon: ['....b....', '.b..b..b.', '..b.b.b..', '...bbb...', 'bbbbwbbbb', '...bbb...', '..b.b.b..', '.b..b..b.', '....b....'],
  maison: ['....r....', '...rrr...', '..rrrrr..', '.rrrrrrr.', 'rrrrrrrrr', '.wwwwwww.', '.wbwwnww.', '.wwwwnww.', '.........'],
};
const NATURE = ['fleur', 'feuille', 'trefle', 'champi', 'gland', 'pomme', 'soleil', 'lune', 'etoile', 'nuage', 'goutte', 'coeur'];
const BETES = ['papillon', 'coccinelle', 'abeille', 'escargot', 'grenouille', 'chat', 'poisson', 'plume', 'nid', 'patte', 'note', 'maison'];
// couleur et motif : carreaux, rayures, pois
const TAPES = ['#2f6f8f', '#a8442f', '#4f7a3a', '#e0ac2b', '#d9819b', '#6b4a8a'].flatMap((c, i) => [[c, 'check'], [c, i % 2 ? 'dots' : 'stripes']]);
function tape(k) {
  // les trois premiers numéros gardent leurs anciens rubans à carreaux
  const [color, motif] = k < 3 ? TAPES[k * 2] : TAPES[k - 3];
  const t = el('div', { className: `tape ${motif}` }); t.style.setProperty('--c', color); return t;
}
const TAPE_KEYS = TAPES.map((_, i) => i + 3);
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids.filter(Boolean)); return n; };
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };

function sticker(name) {
  const rows = STICKERS[name], c = el('canvas', { width: 11, height: 11, className: 'sticker' }), g = c.getContext('2d');
  // liseré blanc, comme un autocollant découpé
  for (const [color, off] of [['#fff', [[-1, 0], [1, 0], [0, -1], [0, 1]]], [null, [[0, 0]]]])
    for (const [dx, dy] of off) rows.forEach((row, y) => [...row].forEach((ch, x) => {
      if (ch === '.') return;
      g.fillStyle = color || COLORS[ch]; g.fillRect(x + 1 + dx, y + 1 + dy, 1, 1);
    }));
  return c;
}
function disc() {
  const c = el('canvas', { width: 32, height: 32 }), g = c.getContext('2d');
  const hues = ['#cfd6e4', '#e9c9dc', '#f3e6b8', '#c6e6d2', '#bfd8f0', '#d8ccee'];
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    const dx = x - 15.5, dy = y - 15.5, d = Math.hypot(dx, dy);
    if (d > 16 || d < 2.5) continue;
    g.fillStyle = d > 14.8 || d < 3.8 ? '#3b2a1e' : d < 6.5 ? '#f4f1ea' : hues[Math.floor((Math.atan2(dy, dx) + Math.PI) / (2 * Math.PI) * 12) % 6];
    g.fillRect(x, y, 1, 1);
  }
  return c;
}
// Une image réduite à 40 × 50 gros pixels ; zoom et position (-1 à 1) choisissent le cadrage
export function pixelate(img, zoom = 1, ox = 0, oy = 0, c = el('canvas', { width: 40, height: 50 })) {
  const g = c.getContext('2d');
  const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height, s = Math.max(40 / w, 50 / h) * zoom;
  g.drawImage(img, -(w * s - 40) * (ox + 1) / 2, -(h * s - 50) * (oy + 1) / 2, w * s, h * s);
  const d = g.getImageData(0, 0, 40, 50);
  for (let i = 0; i < d.data.length; i++) if (i % 4 < 3) d.data[i] = Math.round(d.data[i] / 36) * 36;
  g.putImageData(d, 0, 0);
  return c.toDataURL();
}
function sample() {
  const c = el('canvas', { width: 40, height: 50 }), g = c.getContext('2d');
  const box = (color, x, y, w, h) => { g.fillStyle = color; g.fillRect(x, y, w, h); };
  box('#9fd0ee', 0, 0, 40, 50); box('#fff6c2', 27, 6, 7, 7); box('#fff', 5, 10, 14, 4); box('#4f7a3a', 0, 34, 40, 16);
  box('#8a5a32', 9, 26, 4, 14); box('#3f6b30', 3, 17, 16, 12); box('#c9b48a', 22, 38, 7, 12);
  return c;
}

export function createAlbum({ root, found, birds, extra, sprite, fiche, popup, button, loadSound, playSound, stopSound, decorating }) {
  let saved = read(), demo, demoDeco, month, still, page = 0, editing = false, picked, family = 'Nature';
  const list = () => demo || [...extra, ...birds].filter(b => found[b[2]]).map(b => [b, found[b[2]]]);
  const items = latin => (demo ? demoDeco : saved)[latin] ||= [];
  const save = () => { if (demo) return true; try { localStorage.setItem(KEY, JSON.stringify(saved)); return true; } catch { return false; } };

  const stage = el('div', { className: 'binder' }), bar = el('div', { className: 'albumbar' });
  const tabs = el('div', { className: 'tabs' }, ...['#e0ac2b', '#2f6f8f', '#d9819b', '#4f7a3a', '#a8442f'].map(c => { const t = el('i'); t.style.background = c; return t; }));
  root.replaceChildren(el('div', { className: 'book' }, tabs, stage), bar);

  const now = () => month ?? new Date().getMonth();
  const corners = from => DECOR[now()].slice(1).slice(from).map((k, i) => { const s = sticker(k); s.classList.add('season', `s${from + i}`); return s; });

  function cover() {
    const n = list().length, leaf = el('div', { className: 'leaf cover', onclick: () => turn(1) },
      el('div', { className: 'label' }, el('b', { textContent: 'Mes oiseaux' }), el('small', { textContent: `${n} page${n > 1 ? 's' : ''}` }), el('small', { textContent: MONTHS[now()] })),
      el('div', { className: 'emblem' }, sprite('Erithacus rubecula')), el('i', { className: 'strap' }), n && el('small', { className: 'hint', textContent: 'Touche pour ouvrir' }), ...corners(0));
    leaf.style.setProperty('--cover', DECOR[now()][0]);
    return leaf;
  }

  function place(node, item, leaf) {
    node.classList.add('item');
    const at = () => { node.style.left = `${item.x}px`; node.style.top = `${item.y}px`; node.style.transform = `translate(-50%,-50%) rotate(${item.r || 0}deg)`; };
    at();
    node.onpointerdown = e => {
      if (!editing) return;
      e.preventDefault(); e.stopPropagation();
      pick(item, node);
      const sx = e.clientX - item.x, sy = e.clientY - item.y;
      node.setPointerCapture(e.pointerId);
      node.onpointermove = m => {
        item.x = Math.max(40, Math.min(leaf.clientWidth - 20, m.clientX - sx));
        item.y = Math.max(20, Math.min(leaf.clientHeight - 20, m.clientY - sy));
        at();
      };
      node.onpointerup = node.onpointercancel = () => { node.onpointermove = null; save(); };
    };
    return node;
  }
  function pick(item, node) {
    stage.querySelectorAll('.picked').forEach(n => n.classList.remove('picked'));
    picked = item; node.classList.add('picked');
  }
  function decoNode(item) {
    if (item.type === 'sticker') return sticker(item.k);
    if (item.type === 'tape') return tape(item.k);
    if (item.type === 'word') return el('div', { className: 'word-note', textContent: item.text });
    return el('div', { className: 'timbre' }, el('img', { src: item.src, alt: '', draggable: false }));
  }

  function tunes(leaf, cd) {
    let i = 0;
    const colors = ['#a8442f', '#2f6f8f', '#4f7a3a', '#8a2f5a'];
    const fly = () => {
      if (!cd.isConnected || !cd.classList.contains('spin')) return clearInterval(timer);
      const n = icon('note', colors[i % 4]); n.classList.add('tune');
      n.style.left = `${cd.offsetLeft + 20 + (i * 37) % 60}px`; n.style.top = `${cd.offsetTop + 10}px`;
      n.style.setProperty('--dx', `${i % 2 ? 26 : -30}px`); i++;
      leaf.append(n); setTimeout(() => n.remove(), 1400);
    };
    const timer = setInterval(fly, 320);
    fly();
  }

  function birdPage([bird, visits]) {
    const [, name, latin] = bird, v = visits.at(-1);
    const leaf = el('div', { className: 'leaf' });
    leaf.append(...corners(0).slice(0, 2));
    leaf.append(el('b', { className: 'title', textContent: name }),
      el('div', { className: 'portrait', onclick: () => { if (!editing) fiche(bird, visits); } }, sprite(latin)),
      el('button', { className: 'to-fiche', ariaLabel: 'Voir la fiche', onclick: () => { if (!editing) fiche(bird, visits); } }, icon('fiche', '#fff6e0')));
    const cd = el('button', { className: 'cd' }, disc(), el('small', { textContent: 'Écouter' })), label = cd.querySelector('small');
    cd.onclick = async () => {
      if (editing) return;
      if (cd.classList.contains('spin')) return stopSound();
      try {
        // la rencontre la plus récente qui a gardé un son
        let data;
        for (const x of [...visits].reverse()) if (data = await loadSound(x)) break;
        if (!data) { label.textContent = 'Pas de son'; return; }
        stopSound(); cd.classList.add('spin'); label.textContent = 'Stop'; tunes(leaf, cd);
        still = perform(leaf.querySelector('.portrait .bird'), latin);
        await playSound(data, () => { still?.(); still = null; cd.classList.remove('spin'); label.textContent = 'Écouter'; });
      } catch { cd.classList.remove('spin'); label.textContent = 'Illisible'; }
    };
    leaf.append(cd, el('div', { className: 'when' }, el('p', { textContent: v.date }), el('p', { textContent: v.lieu || '' })));
    for (const item of items(latin)) leaf.append(place(decoNode(item), item, leaf));
    return leaf;
  }

  function current() {
    const all = list();
    page = Math.min(page, all.length);
    if (page === 0) return cover();
    return birdPage(all[page - 1]);
  }

  function render(direction = 0) {
    stopSound();
    stage.querySelectorAll('.turning').forEach(n => n.remove());
    const old = stage.querySelector('.leaf'), next = current();
    if (!direction || !old) stage.replaceChildren(next);
    else if (direction > 0) { stage.prepend(next); old.classList.add('turning', 'out'); old.onanimationend = () => old.remove(); }
    else { stage.append(next); next.classList.add('in'); next.onanimationend = () => { next.classList.remove('in'); old.remove(); }; }
    // un nom long rétrécit pour tenir sur une ligne à côté du bouton
    const title = next.querySelector('.title');
    if (title) for (let s = 23; s > 12 && title.scrollWidth > title.clientWidth; s--) title.style.fontSize = `${s - 1}px`;
    stage.classList.toggle('open', page > 0);
    controls();
  }
  function turn(step) {
    const to = page + step;
    if (editing || to < 0 || to > list().length) return;
    page = to; render(step);
  }

  function add(item) {
    const bird = list()[page - 1][0], all = items(bird[2]);
    if (all.length >= 25) return;
    const n = all.length % 5;
    all.push(Object.assign({ x: 150 + n * 24, y: 190 + n * 18, r: 0 }, item));
    if (!save()) { all.pop(); return; }
    render();
    const node = [...stage.querySelectorAll('.item')].pop();
    pick(all.at(-1), node);
  }

  // Machine à timbres : on glisse la photo pour la cadrer, le curseur zoome
  function machine(example) {
    let photo = example ? sample() : null, ox = 0, oy = 0, last;
    const view = el('canvas', { width: 40, height: 50 }), input = el('input', { type: 'file', accept: 'image/*', hidden: true });
    const zoom = el('input', { type: 'range', min: 1, max: 4, step: .05, value: 1, ariaLabel: 'Zoom' });
    const help = el('p', { textContent: 'Glisse la photo pour la cadrer.' });
    const zoomRow = el('label', { className: 'zoom' }, el('span', { textContent: 'Zoom' }), zoom);
    const draw = () => photo && pixelate(photo, +zoom.value, ox, oy, view);
    const glue = button('Coller sur la page', 'green', () => { if (!photo) return; const src = draw(); w.close(); add({ type: 'timbre', src, r: -4 }); });
    const show = () => { draw(); glue.disabled = !photo; help.hidden = zoomRow.hidden = !photo; };
    zoom.oninput = draw;
    view.onpointerdown = e => { last = [e.clientX, e.clientY]; view.setPointerCapture(e.pointerId); };
    view.onpointerup = view.onpointercancel = () => last = null;
    view.onpointermove = e => {
      if (!last || !photo) return;
      // le doigt entraîne l'image : on convertit le déplacement selon ce qui dépasse du cadre
      const k = view.clientWidth / 40, pw = photo.naturalWidth || photo.width, ph = photo.naturalHeight || photo.height;
      const sc = Math.max(40 / pw, 50 / ph) * +zoom.value, ex = (pw * sc - 40) * k, ey = (ph * sc - 50) * k;
      if (ex > 1) ox = Math.max(-1, Math.min(1, ox - 2 * (e.clientX - last[0]) / ex));
      if (ey > 1) oy = Math.max(-1, Math.min(1, oy - 2 * (e.clientY - last[1]) / ey));
      last = [e.clientX, e.clientY]; draw();
    };
    input.onchange = () => {
      const file = input.files[0];
      if (!file) return;
      const next = new Image(), url = URL.createObjectURL(file);
      next.onload = () => { photo = next; ox = oy = 0; zoom.value = 1; show(); URL.revokeObjectURL(url); };
      next.src = url;
    };
    const w = popup(el('b', { className: 'name', textContent: 'Machine à timbres' }),
      el('div', { className: 'machine' }, el('div', { className: 'timbre big-timbre' }, view)), help, zoomRow, input,
      button('Choisir une photo', 'blue', () => input.click()), glue, button('Fermer', 'brown', () => w.close()));
    show();
  }

  function word() {
    const input = el('input', { placeholder: 'Ex. : matin frais', maxLength: 40 });
    const w = popup(el('b', { className: 'name', textContent: 'Petit mot' }), input,
      button('Coller', 'green', () => { const text = input.value.trim(); w.close(); if (text) add({ type: 'word', text, r: -3 }); }),
      button('Annuler', 'brown', () => w.close()));
    input.focus();
  }

  function setEditing(on) {
    const was = editing;
    editing = on; picked = null;
    if (!demo && was !== on) decorating(on);
    document.body.classList.toggle('decorating', on);
    render();
  }

  function controls() {
    const n = list().length;
    if (editing) {
      const tool = (child, onclick, label) => el('button', { className: 'tool', onclick, ariaLabel: label }, child);
      const tab = name => button(name, family === name ? 'brown' : 'brown dim', () => { family = name; controls(); });
      const choices = family === 'Rubans'
        ? TAPE_KEYS.map(k => tool(tape(k), () => add({ type: 'tape', k, r: -8 }), `Ruban ${k - 2}`))
        : (family === 'Nature' ? NATURE : BETES).map(k => tool(sticker(k), () => add({ type: 'sticker', k }), k));
      bar.replaceChildren(
        el('div', { className: 'row' }, tab('Nature'), tab('Bêtes'), tab('Rubans'), button('Mot', 'plum', word), button('Timbre', 'blue', () => machine())),
        el('div', { className: 'choices' }, ...choices),
        el('div', { className: 'row' },
          button('Tourner', 'teal', () => { if (!picked) return; picked.r = ((picked.r || 0) + 15) % 360; const node = stage.querySelector('.picked'); node.style.transform = `translate(-50%,-50%) rotate(${picked.r}deg)`; save(); }),
          button('Retirer', 'red', () => { if (!picked) return; const all = items(list()[page - 1][0][2]); all.splice(all.indexOf(picked), 1); picked = null; save(); render(); }),
          button('Terminé', 'green', () => setEditing(false))));
      return;
    }
    if (page === 0) {
      bar.replaceChildren(el('p', { textContent: n ? '' : 'Ton premier oiseau aura sa page ici.' }));
      return;
    }
    const prev = button('<', 'brown', () => turn(-1)), next = button('>', 'brown', () => turn(1));
    prev.ariaLabel = 'Page précédente'; next.ariaLabel = 'Page suivante'; next.disabled = page >= n;
    bar.replaceChildren(el('div', { className: 'row' }, prev, button('Décorer', 'plum', () => setEditing(true)), next),
      el('p', { textContent: `${demo ? 'Exemple, ' : ''}page ${page} / ${n}` }));
  }

  let startX;
  stage.onpointerdown = e => startX = e.clientX;
  stage.onpointerup = e => { if (startX != null && Math.abs(e.clientX - startX) > 50) turn(e.clientX < startX ? 1 : -1); startX = null; };

  render();
  return {
    render: () => render(),
    month(m) { month = m; page = 0; render(); },
    leave() { if (editing) setEditing(false); month = undefined; if (demo) { demo = null; page = 0; } stopSound(); render(); },
    example(pages, { decorate, stamp } = {}) {
      if (editing) setEditing(false);
      demo = pages; page = 1;
      demoDeco = { [pages[0][0][2]]: [{ type: 'tape', k: 0, x: 90, y: 92, r: -35 }, { type: 'sticker', k: 'fleur', x: 292, y: 120, r: 10 }, { type: 'word', text: 'un matin au parc', x: 118, y: 250, r: -4 }] };
      render();
      if (decorate || stamp) setEditing(true);
      if (stamp) machine(true);
    },
    reset() { saved = {}; save(); page = 0; render(); },
  };
}

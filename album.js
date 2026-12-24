// Le classeur : couverture, anneaux, une page par oiseau, CD du chant, déco et timbres
const KEY = 'carnet-deco';
const COLORS = { r: '#a8442f', g: '#4f7a3a', b: '#2f6f8f', y: '#e0ac2b', p: '#d9819b', w: '#fff6e0', k: '#3b2a1e', n: '#8a5a32' };
const STICKERS = {
  fleur: ['..ppp....', '.ppppp...', 'ppp.pppp.', 'pp.y.pppp', 'ppp.pppp.', '.pppppp..', '...ppp...', '....g....', '...gg....'],
  feuille: ['......ggg', '....ggggg', '..ggggkgg', '.ggggkggg', '.gggkggg.', '.ggkggg..', '.gkggg...', '.kggg....', 'k........'],
  soleil: ['....y....', '.y.....y.', '...yyy...', '..yyyyy..', 'y.yyyyy.y', '..yyyyy..', '...yyy...', '.y.....y.', '....y....'],
  coeur: ['.rr...rr.', 'rrrr.rrrr', 'rwrrrrrrr', 'rrrrrrrrr', 'rrrrrrrrr', '.rrrrrrr.', '..rrrrr..', '...rrr...', '....r....'],
  champi: ['...rrr...', '..rwrrr..', '.rrrrrwr.', 'rwrrrrrrr', 'rrrrwrrrr', '...www...', '...www...', '..wwwww..', '.........'],
  etoile: ['....y....', '...yyy...', '...yyy...', 'yyyyyyyyy', '.yyyyyyy.', '..yyyyy..', '.yyy.yyy.', '.yy...yy.', 'y.......y'],
};
const TAPES = ['#2f6f8f', '#a8442f', '#4f7a3a'];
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
// Une image réduite à 40 × 50 gros pixels, en couleurs limitées
export function pixelate(img) {
  const c = el('canvas', { width: 40, height: 50 }), g = c.getContext('2d');
  const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height, s = Math.max(40 / w, 50 / h);
  g.drawImage(img, (40 - w * s) / 2, (50 - h * s) / 2, w * s, h * s);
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

export function createAlbum({ root, found, birds, extra, sprite, fiche, popup, button, loadSound, playSound, stopSound }) {
  let saved = read(), demo, demoDeco, page = 0, editing = false, picked;
  const list = () => demo || [...extra, ...birds].filter(b => found[b[2]]).map(b => [b, found[b[2]]]);
  const items = latin => (demo ? demoDeco : saved)[latin] ||= [];
  const save = () => { if (demo) return true; try { localStorage.setItem(KEY, JSON.stringify(saved)); return true; } catch { return false; } };

  const stage = el('div', { className: 'binder' }), bar = el('div', { className: 'albumbar' });
  root.replaceChildren(stage, bar);

  function cover() {
    const n = list().length;
    return el('div', { className: 'leaf cover', onclick: () => turn(1) },
      el('div', { className: 'label' }, el('b', { textContent: 'Mes oiseaux' }), el('small', { textContent: `${n} page${n > 1 ? 's' : ''}` })),
      sticker('feuille'), n && el('small', { className: 'hint', textContent: 'Touche pour ouvrir' }));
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
    if (item.type === 'tape') { const t = el('div', { className: 'tape' }); t.style.setProperty('--c', TAPES[item.k]); return t; }
    if (item.type === 'word') return el('div', { className: 'word-note', textContent: item.text });
    return el('div', { className: 'timbre' }, el('img', { src: item.src, alt: '', draggable: false }));
  }

  function birdPage([bird, visits]) {
    const [, name, latin] = bird, v = visits.at(-1);
    const leaf = el('div', { className: 'leaf' });
    leaf.append(el('b', { className: 'title', textContent: name }),
      el('div', { className: 'portrait', onclick: () => { if (!editing) fiche(bird, visits); } }, sprite(latin), el('small', { textContent: 'Voir la fiche' })));
    const cd = el('button', { className: 'cd' }, disc(), el('small', { textContent: 'Écouter' })), label = cd.querySelector('small');
    cd.onclick = async () => {
      if (editing) return;
      if (cd.classList.contains('spin')) return stopSound();
      try {
        // la rencontre la plus récente qui a gardé un son
        let data;
        for (const x of [...visits].reverse()) if (data = await loadSound(x)) break;
        if (!data) { label.textContent = 'Pas de son'; return; }
        stopSound(); cd.classList.add('spin'); label.textContent = 'Stop';
        await playSound(data, () => { cd.classList.remove('spin'); label.textContent = 'Écouter'; });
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

  function machine(example) {
    let src = example ? pixelate(sample()) : null;
    const img = el('img', { alt: '' }), input = el('input', { type: 'file', accept: 'image/*', hidden: true });
    const glue = button('Coller sur la page', 'green', () => { if (!src) return; w.close(); add({ type: 'timbre', src, r: -4 }); });
    const show = () => { if (src) img.src = src; img.hidden = !src; glue.disabled = !src; };
    input.onchange = () => {
      const file = input.files[0];
      if (!file) return;
      const photo = new Image(), url = URL.createObjectURL(file);
      photo.onload = () => { src = pixelate(photo); URL.revokeObjectURL(url); show(); };
      photo.src = url;
    };
    const w = popup(el('b', { className: 'name', textContent: 'Machine à timbres' }),
      el('div', { className: 'machine' }, el('div', { className: 'timbre big-timbre' }, img)), input,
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
    editing = on; picked = null;
    document.body.classList.toggle('decorating', on);
    render();
  }

  function controls() {
    const n = list().length;
    if (editing) {
      const tool = (child, onclick, label) => el('button', { className: 'tool', onclick, ariaLabel: label }, child);
      bar.replaceChildren(
        el('div', { className: 'row' }, ...Object.keys(STICKERS).map(k => tool(sticker(k), () => add({ type: 'sticker', k }), k))),
        el('div', { className: 'row' }, ...TAPES.map((c, k) => { const t = el('div', { className: 'tape' }); t.style.setProperty('--c', c); return tool(t, () => add({ type: 'tape', k, r: -8 }), 'Ruban'); }),
          button('Mot', 'plum', word), button('Timbre', 'blue', () => machine())),
        el('div', { className: 'row' },
          button('Tourner', 'brown', () => { if (!picked) return; picked.r = ((picked.r || 0) + 15) % 360; const node = stage.querySelector('.picked'); node.style.transform = `translate(-50%,-50%) rotate(${picked.r}deg)`; save(); }),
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
    leave() { if (editing) setEditing(false); if (demo) { demo = null; page = 0; } stopSound(); render(); },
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

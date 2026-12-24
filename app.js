const $ = s => document.querySelector(s);
const SR = 32000, MAX_SECONDS = 30, KEY = 'carnet-oiseaux';
const birds = await (await fetch('birds.json')).json();   // [index, nom, latin, poids, score géo]

// Oiseau du chant d'essai (américain) : hors liste de France, il ne compte pas dans le total
const TEST = [4229, "Roselin familier (essai)", "Haemorhous mexicanus", 1, 0];
let pool = birds;

// Oiseau pixel : o contour, b dos, r poitrine, w ventre, e œil, y bec
const SPRITE = [
  '................','.......ooo......','......obbbo.....','.....obbbebo....','.....obbrrroyy..',
  '....obbrrrro....','..oobbbrrrro....','oobbbbbrrrwo....','.oobbbbbwwwo....','...oobbwwwo.....',
  '.....ooooo......','......y..y......','.....yy.yy......'];
const COLORS = { o:'#3b2a1e', b:'#8a6a45', r:'#e0702f', w:'#efe3cc', e:'#111', y:'#d9a520' };
function draw(canvas, mystery) {
  const c = canvas.getContext('2d');
  SPRITE.forEach((row, y) => [...row].forEach((p, x) => {
    if (p === '.') return;
    c.fillStyle = mystery ? '#b5a488' : COLORS[p];
    c.fillRect(x, y, 1, 1);
  }));
}
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const sprite = mystery => { const c = el('canvas', { className: 'bird', width: 16, height: 13 }); draw(c, mystery); return c; };
draw($('.big'));

// Carnet (reste sur le téléphone)
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
let found = load();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(found)); } catch {} };
function renderBook() {
  const have = birds.filter(b => found[b[2]]), rest = birds.filter(b => !found[b[2]]);
  const extra = found[TEST[2]] ? [TEST] : [];
  $('#count').textContent = `${have.length} / ${birds.length} oiseaux`;
  $('#grid').replaceChildren(...[...extra, ...have, ...rest].map(b => found[b[2]]
    ? el('div', { className: 'cell' }, sprite(), el('b', { textContent: b[1] }), el('small', { textContent: found[b[2]] }))
    : el('div', { className: 'cell' }, sprite(true), el('b', { textContent: '???' }))));
}
renderBook();

document.querySelectorAll('nav button').forEach(btn => btn.onclick = () => {
  document.querySelectorAll('nav button').forEach(b => b.classList.toggle('on', b === btn));
  document.querySelectorAll('section').forEach(s => s.hidden = s.id !== btn.dataset.tab);
  scrollTo(0, 0);
});
$('#reset').onclick = () => { if (confirm('Effacer tous les oiseaux du carnet ?')) { found = {}; save(); renderBook(); } };

// Moteur d'écoute
const status = t => $('#status').textContent = t;
const bar = v => { $('#bar').hidden = v == null; if (v != null) $('#bar').value = v; };
let worker, busy = false;
function setBusy(b) { busy = b; $('#rec').disabled = $('#test').disabled = b; }
function fail(message) { setBusy(false); bar(null); status(message); worker?.terminate(); worker = null; }
function analyse(pcm) {
  if (!worker) {
    worker = new Worker('worker.js', { type: 'module' });
    worker.onerror = () => fail('Le moteur a planté. Réessaie.');
    worker.onmessage = ({ data }) => {
      if (data.error) return fail('Erreur : ' + data.error);
      if (data.loading != null) { status(`Je charge l'oreille (une seule fois) : ${Math.round(data.loading * 100)} %`); bar(data.loading); }
      if (data.progress != null) { status('J\'écoute attentivement...'); bar(data.progress); }
      if (data.results) show(data.results);
    };
  }
  worker.postMessage({ pcm, birds: pool }, [pcm.buffer]);
}

function show(results) {
  setBusy(false); bar(null);
  const box = $('#results');
  if (!results.length) return status('Je n\'ai reconnu aucun oiseau. Rapproche-toi et réessaie.');
  status('Lequel as-tu entendu ?');
  box.replaceChildren(...results.map(([i, score]) => {
    const b = pool[i];
    const ok = el('button', { textContent: 'C\'est lui !' });
    ok.onclick = () => {
      found[b[2]] ||= new Date().toLocaleDateString('fr-FR');
      save(); renderBook(); box.replaceChildren(); status(`${b[1]} est dans ton carnet !`);
    };
    return el('div', { className: 'card' }, el('b', { textContent: b[1] }), el('i', { textContent: b[2] }),
      el('span', { textContent: `Confiance : ${Math.round(score * 100)} %` }), ok);
  }));
  const none = el('button', { id: 'none', textContent: 'Aucun des trois' });
  if (results.length < 3) none.textContent = 'Ce n\'est pas ça';
  none.onclick = () => { box.replaceChildren(); status('Rien d\'ajouté. On réessaie quand tu veux.'); };
  box.append(none);
}

// Son -> mono 32 kHz
async function toPcm(buffer) {
  const ac = new (window.AudioContext || window.webkitAudioContext)();
  const audio = await ac.decodeAudioData(buffer);
  ac.close();
  const off = new OfflineAudioContext(1, Math.ceil(audio.duration * SR), SR);
  const src = off.createBufferSource();
  src.buffer = audio; src.connect(off.destination); src.start();
  return (await off.startRendering()).getChannelData(0).slice();
}
async function process(blobOrResponse) {
  setBusy(true); status('Je prépare le son...');
  try { analyse(await toPcm(await blobOrResponse.arrayBuffer())); }
  catch { fail('Je n\'arrive pas à lire ce son. Réessaie.'); }
}

let recorder, timer;
$('#rec').onclick = async () => {
  if (recorder?.state === 'recording') return recorder.stop();
  if (busy) return;
  pool = birds;
  $('#rec').disabled = true;
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
  } catch { $('#rec').disabled = false; return status('Micro refusé ou indisponible. Autorise-le dans Safari.'); }
  const chunks = [];
  recorder = new MediaRecorder(stream);
  recorder.ondataavailable = e => chunks.push(e.data);
  recorder.onstop = () => {
    clearInterval(timer);
    stream.getTracks().forEach(t => t.stop());
    $('#rec').textContent = 'Enregistrer'; $('#rec').classList.remove('live');
    process(new Blob(chunks, { type: recorder.mimeType }));
  };
  recorder.start();
  $('#results').replaceChildren();
  $('#rec').disabled = false; $('#test').disabled = true;
  $('#rec').textContent = 'Arrêter'; $('#rec').classList.add('live');
  let s = 0;
  status('J\'enregistre : 0 s');
  timer = setInterval(() => { status(`J'enregistre : ${++s} s`); if (s >= MAX_SECONDS) recorder.stop(); }, 1000);
};

$('#test').onclick = async () => {
  document.querySelector('[data-tab=listen]').click();
  $('#results').replaceChildren();
  pool = [...birds, TEST];
  process(await fetch('test.mp3'));
};

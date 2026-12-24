import { drawBird, icon, robin3d, PORTRAITS, FICHES } from './art.js?v=3';
const $ = s => document.querySelector(s);
const SR = 32000, MAX_SECONDS = 30, KEY = 'carnet-oiseaux';
const birds = await (await fetch('birds.json')).json();   // [index, nom, latin, poids, score géo]

// Oiseau du chant d'essai (américain) : hors liste de France, il ne compte pas dans le total
const TEST = [4229, "Roselin familier (essai)", "Haemorhous mexicanus", 1, 0];
let pool = birds;

const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const sprite = (latin, mystery) => { const c = el('canvas', { className: 'bird' }); drawBird(c, latin, { mystery }); return c; };
const hero = $('.big'), HERO = 'Erithacus rubecula';
drawBird(hero, HERO);
document.querySelectorAll('nav button').forEach(b => b.prepend(icon(b.dataset.tab)));

// Pendant l'écoute : l'oiseau sautille, ouvre le bec, des notes s'envolent
let singing;
function sing(on) {
  if (!!singing === on) return;
  clearInterval(singing); singing = null;
  hero.classList.toggle('hop', on);
  drawBird(hero, HERO);
  if (!on) return;
  let t = 0;
  singing = setInterval(() => {
    drawBird(hero, HERO, { open: ++t % 2 === 1 });
    if (t % 2) {
      const n = icon('note', '#a8442f'); n.classList.add('note');
      n.style.left = `${55 + Math.random() * 20}%`;
      $('#stage').append(n); setTimeout(() => n.remove(), 1300);
    }
  }, 280);
}

// Fenêtres en pixels
function popup(...kids) {
  const close = () => { veil.querySelectorAll('.volume').forEach(c => c.stop()); veil.remove(); };
  const box = el('div', { className: 'window' }, ...kids);
  const veil = el('div', { className: 'veil' }, box);
  document.body.append(veil);
  return { box, close };
}
const button = (text, className, onclick) => el('button', { textContent: text, className, onclick });
function celebrate(bird) {
  const w = popup(el('b', { className: 'name', textContent: 'Nouvel oiseau\u00a0!' }), sprite(bird[2]), el('b', { textContent: bird[1] }));
  w.box.classList.add('party');
  const colors = ['#a8442f', '#4f7a3a', '#2f6f8f', '#d9a520'];
  for (let i = 0; i < 24; i++) {
    const d = el('span', { className: 'confetti' });
    d.style.cssText = `left:${Math.random() * 96}%;background:${colors[i % 4]};animation-delay:${Math.random() * .6}s`;
    w.box.append(d);
  }
  w.box.append(button('Super', 'green', w.close));
}
function fiche(bird, when) {
  const [, name, latin] = bird, f = FICHES[latin];
  const w = popup(el('b', { className: 'name', textContent: name }), el('i', { textContent: latin }),
    latin === HERO ? robin3d() : sprite(latin));
  if (latin === HERO) w.box.append(el('small', { textContent: 'Fais-le tourner avec ton doigt.' }));
  if (when) w.box.append(el('small', { textContent: `Découvert le ${when}` }));
  if (f) w.box.append(el('p', { textContent: `Taille\u00a0: ${f[0]}` }), el('p', { textContent: f[1] }), el('p', { textContent: f[2] }));
  else w.box.append(el('p', { textContent: 'Sa fiche est encore à écrire.' }));
  w.box.append(el('a', { textContent: 'Écouter son chant (xeno-canto)', target: '_blank', rel: 'noopener',
    href: `https://xeno-canto.org/species/${latin.replace(/ /g, '-')}` }), button('Fermer', 'brown', w.close));
}

// Carnet (reste sur le téléphone)
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
let found = load();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(found)); } catch {} };
function renderBook() {
  const have = birds.filter(b => found[b[2]]), rest = birds.filter(b => !found[b[2]]);
  const extra = found[TEST[2]] ? [TEST] : [];
  $('#count').textContent = `${have.length} / ${birds.length} oiseaux`;
  $('#grid').replaceChildren(...[...extra, ...have, ...rest].map(b => found[b[2]]
    ? el('button', { className: 'cell', onclick: () => fiche(b, found[b[2]]) }, sprite(b[2]), el('b', { textContent: b[1] }), el('small', { textContent: found[b[2]] }))
    : el('div', { className: 'cell' }, sprite(b[2], true), el('b', { textContent: '???' }))));
}
renderBook();

document.querySelectorAll('nav button').forEach(btn => btn.onclick = () => {
  document.querySelectorAll('nav button').forEach(b => b.classList.toggle('on', b === btn));
  sample.pause();
  document.querySelectorAll('section').forEach(s => s.hidden = s.id !== btn.dataset.tab);
  scrollTo(0, 0);
});
$('#reset').onclick = () => {
  const w = popup(el('p', { textContent: 'Effacer tous les oiseaux du carnet\u00a0?' }));
  w.box.append(button('Effacer', 'plum', () => { found = {}; save(); renderBook(); w.close(); }), button('Garder', 'green', () => w.close()));
};

// Moteur d'écoute
const status = t => $('#status').textContent = t;
const bar = v => { $('#bar').hidden = v == null; if (v != null) [...$('#bar').children].forEach((c, i) => c.classList.toggle('full', i < v * 14)); };
$('#bar').append(...Array.from({ length: 14 }, () => el('span')));
let worker, busy = false;
function setBusy(b) { busy = b; sing(b); $('#rec').disabled = $('#test').disabled = b; }
function fail(message) { setBusy(false); bar(null); status(message); worker?.terminate(); worker = null; }
function analyse(pcm) {
  if (!worker) {
    worker = new Worker('worker.js', { type: 'module' });
    worker.onerror = () => fail('Le moteur a planté. Réessaie.');
    worker.onmessage = ({ data }) => {
      if (data.error) return fail('Erreur : ' + data.error);
      if (data.loading != null) { status(`Je charge l'oreille\u00a0: ${Math.round(data.loading * 100)}\u00a0%`); bar(data.loading); }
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
  const [i, score] = results[0], bird = pool[i];
  status(score >= 0.6 ? 'J\'ai trouvé\u00a0!' : 'Je ne suis pas sûr, mais je pense à\u00a0:');
  const add = el('button', { textContent: 'Ajouter à mon carnet' });
  add.onclick = () => {
    const fresh = !found[bird[2]];
    found[bird[2]] ||= new Date().toLocaleDateString('fr-FR');
    save(); renderBook(); if (fresh) celebrate(bird); add.disabled = true; add.textContent = 'Dans ton carnet';
  };
  box.replaceChildren(el('div', { className: 'card' }, el('b', { className: 'name', textContent: bird[1] }),
    el('i', { textContent: bird[2] }), el('span', { textContent: `Confiance\u00a0: ${Math.round(score * 100)}\u00a0%` }), add));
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
  recorder.start(); sing(true);
  $('#results').replaceChildren();
  $('#rec').disabled = false; $('#test').disabled = true;
  $('#rec').textContent = 'Arrêter'; $('#rec').classList.add('live');
  let s = 0;
  status('J\'enregistre\u00a0: 0\u00a0s');
  timer = setInterval(() => { status(`J'enregistre\u00a0: ${++s}\u00a0s`); if (s >= MAX_SECONDS) recorder.stop(); }, 1000);
};

$('#test').onclick = async () => {
  document.querySelector('[data-tab=listen]').click();
  $('#results').replaceChildren();
  pool = [...birds, TEST];
  process(await fetch('test.mp3'));
};

// LABO
const sample = new Audio('test.mp3');
const playLabel = () => $('#play').textContent = sample.paused ? 'Écouter le chant d\'essai' : 'Stop';
sample.onplay = sample.onpause = playLabel;
$('#play').onclick = () => { if (sample.paused) { sample.currentTime = 0; sample.play(); } else sample.pause(); };
const robinEntry = () => birds.find(b => b[2] === HERO);
$('#try-sing').onclick = () => { document.querySelector('[data-tab=listen]').click(); if (busy) return; sing(true); setTimeout(() => { if (!busy && recorder?.state !== 'recording') sing(false); }, 4000); };
$('#try-new').onclick = () => celebrate(robinEntry());
$('#try-3d').onclick = () => fiche(robinEntry());
$('#try-all').onclick = () => {
  const list = Object.keys(PORTRAITS).map(l => birds.find(b => b[2] === l)).filter(Boolean);
  const w = popup(el('b', { className: 'name', textContent: 'Les portraits' }),
    el('div', { className: 'gallery' }, ...list.map(b => el('button', { className: 'cell', onclick: () => fiche(b) }, sprite(b[2]), el('b', { textContent: b[1] })))));
  w.box.append(button('Fermer', 'brown', w.close));
};

import { drawBird, icon, turnBird, perform, blink, PORTRAITS, TURNING, FICHES, LOOKS } from './art.js?v=16';
import { found, saveFound, settings, saveSettings, keepSound, getSound, clearSounds, playSound, stopSound, map } from './store.js?v=16';
import { handwrite, finishWriting } from './write.js?v=16';
import { createAlbum } from './album.js?v=16';
import { SEASONS, MONTHS } from './seasons.js?v=16';
import { register, isReady, prepare } from './offline.js?v=16';
const $ = s => document.querySelector(s);
const TEST_SOUND = 'test.mp3?v=16';
const SR = 32000, MAX_SECONDS = 30;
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
  const close = () => { finishWriting(); stopSound(); veil.querySelectorAll('.volume').forEach(c => c.stop()); veil.remove(); };
  // le titre et « Retour » restent en haut pendant qu'on fait défiler
  if (kids[0]?.className === 'name') kids[0] = el('div', { className: 'winhead' }, button('Retour', 'back brown', () => close()), kids[0]);
  const box = el('div', { className: 'window' }, ...kids);
  const veil = el('div', { className: 'veil' }, box);
  document.body.append(veil);
  return { box, close };
}
const button = (text, className, onclick) => el('button', { textContent: text, className, onclick });
function celebrate(bird, then) {
  const w = popup(el('b', { className: 'name', textContent: 'Nouvel oiseau\u00a0!' }), sprite(bird[2]), el('b', { textContent: bird[1] }));
  w.box.classList.add('party');
  const colors = ['#a8442f', '#4f7a3a', '#2f6f8f', '#d9a520'];
  for (let i = 0; i < 24; i++) {
    const d = el('span', { className: 'confetti' });
    d.style.cssText = `left:${Math.random() * 96}%;background:${colors[i % 4]};animation-delay:${Math.random() * .6}s`;
    w.box.append(d);
  }
  w.box.append(button('Super', 'green', () => { w.close(); then?.(); }));
}
const listen = (btn, label, load) => btn.onclick = async () => {
  if (btn.textContent === 'Stop') return stopSound();
  try {
    const data = await load();
    if (!data) { btn.textContent = 'Pas de son gardé'; return; }
    btn.textContent = 'Stop';
    await playSound(data, () => btn.textContent = label);
  } catch { btn.textContent = 'Lecture impossible'; }
};
function fiche(bird, visits = found[bird[2]] || []) {
  const [, name, latin] = bird, f = FICHES[latin];
  const about = el('div', { className: 'page' }), mine = el('div', { className: 'page', hidden: true });
  about.append(TURNING.has(latin) ? turnBird(latin) : sprite(latin));
  if (TURNING.has(latin)) about.append(el('small', { textContent: 'Fais-le tourner avec ton doigt.' }));
  if (f) about.append(el('p', { textContent: LOOKS[latin] }), el('p', { textContent: `Taille\u00a0: ${f[0].replace(' ', '\u00a0')}` }), el('p', { textContent: `Où\u00a0: ${f[1]}` }), el('p', { textContent: f[2] }));
  else about.append(el('p', { textContent: 'Sa description est encore à écrire.' }));
  const notes = () => [...about.querySelectorAll('p')];
  about.onclick = finishWriting; mine.onclick = finishWriting;
  about.append(el('a', { textContent: 'Autres chants (xeno-canto)', target: '_blank', rel: 'noopener', href: `https://xeno-canto.org/species/${latin.replace(/ /g, '-')}` }));

  // Une rencontre à la fois, pour que tout tienne à l'écran
  let k = visits.length - 1;
  function renderVisit() {
    stopSound();
    const v = visits[k];
    if (!v) { mine.replaceChildren(el('p', { textContent: 'Pas encore de rencontre.' })); if (!mine.hidden) handwrite(mine.querySelectorAll('p')); return; }
    const play = button('Réécouter', 'green');
    listen(play, 'Réécouter', async () => v.demo ? (await fetch(TEST_SOUND)).arrayBuffer() : getSound(v.id));
    mine.replaceChildren(el('p', { textContent: `Entendu le ${v.date}` }), el('p', { textContent: v.lieu || 'Lieu non noté' }), play);
    if (v.lat != null) mine.append(map(v.lat, v.lon), el('small', { textContent: 'Touche la carte pour l\'ouvrir dans Plans.' }));
    if (visits.length > 1) mine.append(el('div', { className: 'row' },
      button('<', 'brown', () => { k = (k + visits.length - 1) % visits.length; renderVisit(); }),
      el('b', { textContent: `${k + 1} / ${visits.length}` }),
      button('>', 'brown', () => { k = (k + 1) % visits.length; renderVisit(); })));
    if (!mine.hidden) handwrite(mine.querySelectorAll('p'));
  }
  const when = el('div', { className: 'page', hidden: true }), s = SEASONS[latin];
  when.onclick = finishWriting;
  if (s) {
    const month = new Date().getMonth() + 1;
    when.append(sprite(latin), el('div', { className: 'months' }, ...MONTHS.map((m, i) => el('span', { textContent: m.slice(0, m.startsWith('Jui') ? 4 : 3), className: `${s[0].includes(i + 1) ? 'on' : ''}${i + 1 === month ? ' now' : ''}` }))),
      el('p', { textContent: s[1] }), el('p', { textContent: s[0].includes(month) ? 'En ce moment, tends l\'oreille\u00a0!' : 'En ce moment, il se fait discret.' }));
  } else when.append(el('p', { textContent: 'Sa saison est encore à écrire.' }));
  const tabs = [[button('Portrait', 'blue'), about], [button('Rencontres', 'plum dim'), mine], [button('Saisons', 'teal dim'), when]];
  tabs.forEach(([tab, page]) => tab.onclick = () => {
    tabs.forEach(([t, p]) => { p.hidden = p !== page; t.classList.toggle('dim', p !== page); });
    stopSound(); handwrite(page.querySelectorAll('p'));
  });
  const w = popup(el('b', { className: 'name', textContent: name }), el('i', { textContent: latin }),
    el('div', { className: 'row fiche-tabs' }, ...tabs.map(t => t[0])), about, mine, when);
  renderVisit();
  w.box.append(button('Fermer', 'brown', w.close));
  handwrite(notes());
}

// Noter une rencontre : lieu écrit et épingle, tous deux facultatifs
function meet(bird, sound, done) {
  const input = el('input', { type: 'text', placeholder: 'Ex. : parc de Sceaux', maxLength: 80 });
  let spot;
  const pin = button('Épingler ma position', 'blue');
  pin.onclick = () => {
    pin.textContent = 'Je cherche...';
    navigator.geolocation.getCurrentPosition(
      p => { spot = { lat: +p.coords.latitude.toFixed(5), lon: +p.coords.longitude.toFixed(5) }; pin.textContent = 'Position épinglée'; },
      () => pin.textContent = 'Position indisponible', { enableHighAccuracy: true, timeout: 10000 });
  };
  const ok = button('Enregistrer', 'green'), no = button('Annuler', 'brown');
  const w = popup(el('b', { className: 'name', textContent: bird[1] }), el('p', { textContent: 'Où l\'as-tu entendu\u00a0?' }), input, pin, ok, no);
  no.onclick = w.close;
  ok.onclick = async () => {
    ok.disabled = true;
    const id = `${Date.now()}`, fresh = !found[bird[2]], before = progress();
    try { if (sound) await keepSound(id, sound); } catch { alert('Le son n\'a pas pu être gardé sur ce téléphone.'); }
    (found[bird[2]] ||= []).push({ id, date: new Date().toLocaleDateString('fr-FR'), lieu: input.value.trim(), ...spot });
    saveFound(); renderBook(); renderGoals(); w.close(); done();
    const won = wonSince(before);
    if (fresh) celebrate(bird, () => awardAll(won)); else awardAll(won);
  };
}

// Objectifs : calculés à partir des rencontres (l'oiseau d'essai ne compte pas)
const visitsOf = m => m.flatMap(([, v]) => v);
const when = v => new Date(+v.id);
const day = d => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
const has = (m, ...latins) => m.filter(([l]) => latins.includes(l)).length;
const any = (m, test) => visitsOf(m).some(v => test(when(v))) ? 1 : 0;
// Jours d'affilée : la série en cours, ou la meilleure si elle a déjà atteint le but
function streak(m, max) {
  const days = [...new Set(visitsOf(m).map(v => day(when(v))))].sort((a, b) => a - b);
  let run = 0, best = 0;
  days.forEach((d, i) => { run = i && d === days[i - 1] + 1 ? run + 1 : 1; best = Math.max(best, run); });
  return best >= max ? max : days.length && day(new Date()) - days.at(-1) <= 1 ? run : 0;
}
const decorated = () => { try { return Object.values(JSON.parse(localStorage.getItem('carnet-deco')) || {}).some(a => a.length) ? 1 : 0; } catch { return 0; } };
const GOALS = [
  // Oiseaux
  ['listen', 'Premier chant', 'Ton premier oiseau', 1, m => m.length],
  ['leaf', 'Le jardin', '5 oiseaux familiers', 5, m => m.filter(([l]) => FICHES[l]).length],
  ['ten', 'Collectionneur', '10 espèces', 10, m => m.length],
  ['crown', 'Les vingt', '20 oiseaux illustrés', 20, m => m.filter(([l]) => PORTRAITS[l]).length],
  ['wood', 'Toc toc', 'Pic épeiche et pic vert', 2, m => has(m, 'Dendrocopos major', 'Picus viridis')],
  ['duo', 'Famille mésange', 'La bleue et la charbonnière', 2, m => has(m, 'Parus major', 'Cyanistes caeruleus')],
  // Moments
  ['sun', 'Lève-tôt', 'Un chant avant 8 h', 1, m => any(m, d => d.getHours() < 8)],
  ['moon', 'Oiseau de nuit', 'Un chant après 21 h', 1, m => any(m, d => d.getHours() >= 21)],
  ['wing', 'Beaux jours', 'Hirondelle ou pouillot', 1, m => has(m, 'Hirundo rustica', 'Phylloscopus collybita') ? 1 : 0],
  ['snow', 'Courage d\'hiver', 'Un rougegorge en hiver', 1, m => any(m.filter(([l]) => l === HERO), d => [11, 0, 1].includes(d.getMonth()))],
  ['seasons', 'Quatre saisons', 'Un chant par saison', 4, m => new Set(visitsOf(m).map(v => Math.floor((when(v).getMonth() + 1) % 12 / 3))).size],
  ['choir', 'Grand chœur', '3 espèces le même jour', 3, m => {
    const days = {};
    for (const [l, v] of m) for (const x of v) (days[day(when(x))] ||= new Set()).add(l);
    return Math.max(0, ...Object.values(days).map(s => s.size));
  }],
  // Habitudes
  ['pin', 'Explorateur', '3 lieux différents', 3, m => new Set(visitsOf(m).map(x => x.lieu?.toLowerCase() || (x.lat != null ? `${x.lat.toFixed(2)},${x.lon.toFixed(2)}` : '')).filter(Boolean)).size],
  ['talk', 'Le bavard', 'Le même oiseau 5 fois', 5, m => Math.max(0, ...m.map(([, v]) => v.length))],
  ['brush', 'Artiste', 'Décorer une page', 1, decorated],
  ['flame', 'Petite série', '3 jours d\'affilée', 3, m => streak(m, 3)],
  ['cal', 'Belle semaine', '7 jours d\'affilée', 7, m => streak(m, 7)],
  ['cup', 'Grande série', '30 jours d\'affilée', 30, m => streak(m, 30)],
];
const GROUPS = [['Oiseaux', 'green'], ['Moments', 'blue'], ['Habitudes', 'plum']];
const progress = () => { const mine = Object.entries(found).filter(([l]) => l !== TEST[2]); return GOALS.map(g => Math.min(g[3], g[4](mine))); };
const wonSince = before => { const after = progress(); return GOALS.filter((g, i) => before[i] < g[3] && after[i] >= g[3]); };
const awardAll = won => { const g = won.shift(); if (g) award(g, () => awardAll(won)); };
const stamp = (name, won) => el('span', { className: won ? 'stamp won' : 'stamp' }, icon(name, won ? '#a8442f' : '#a99d85'));
let group = 0;
function renderGoals() {
  const p = progress();
  $('#goals').replaceChildren(
    el('div', { className: 'row goal-tabs' }, ...GROUPS.map(([label, color], i) => button(label, i === group ? color : `${color} dim`, () => { group = i; renderGoals(); }))),
    ...GOALS.map(([ic, name, text, max], i) => el('div', { className: 'goal' }, stamp(ic, p[i] >= max),
      el('div', {}, el('b', { textContent: name }), el('small', { textContent: text })), el('em', { textContent: `${p[i]}/${max}` }))).slice(group * 6, group * 6 + 6));
}
function award([ic, name, text], then) {
  const w = popup(el('b', { className: 'name', textContent: 'Tampon gagné\u00a0!' }), stamp(ic, true), el('b', { textContent: name }), el('p', { textContent: text }));
  w.box.classList.add('party');
  w.box.append(button('Super', 'green', () => { w.close(); then?.(); }));
}

let beforeDeco;
const album = createAlbum({ decorating: on => {
    if (on) beforeDeco = progress(); else { renderGoals(); if (beforeDeco) awardAll(wonSince(beforeDeco)); beforeDeco = null; }
  }, root: $('#book'), found, birds, extra: [TEST], sprite, fiche, popup, button, playSound, stopSound,
  loadSound: async v => v.demo ? (await fetch(TEST_SOUND)).arrayBuffer() : getSound(v.id) });
function renderBook() {
  $('#count').textContent = `${Object.keys(found).filter(l => l !== TEST[2]).length} / ${birds.length} oiseaux`;
  album.render();
}
renderBook();
renderGoals();

document.querySelectorAll('nav button').forEach(btn => btn.onclick = () => {
  document.querySelectorAll('nav button').forEach(b => b.classList.toggle('on', b === btn));
  stopSound();
  if (btn.dataset.tab !== 'book') album.leave();
  document.querySelectorAll('section').forEach(s => s.hidden = s.id !== btn.dataset.tab);
  scrollTo(0, 0);
});
$('#reset').onclick = () => {
  const w = popup(el('p', { textContent: 'Effacer tous les oiseaux du carnet\u00a0?' }));
  w.box.append(button('Effacer', 'plum', () => { for (const k in found) delete found[k]; saveFound(); clearSounds(); album.reset(); renderBook(); renderGoals(); w.close(); }), button('Garder', 'green', () => w.close()));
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
  add.onclick = () => meet(bird, lastSound, () => { add.disabled = true; add.textContent = 'Dans ton carnet'; });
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
let lastSound;
async function process(blobOrResponse) {
  setBusy(true); status('Je prépare le son...'); stopSound();
  try {
    lastSound = blobOrResponse instanceof Blob ? blobOrResponse : await blobOrResponse.blob();
    analyse(await toPcm(await lastSound.arrayBuffer()));
  }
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
    stopSound();
    if (navigator.audioSession) navigator.audioSession.type = 'play-and-record';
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
  process(await fetch(TEST_SOUND));
};

// Sans réseau
const DRAWN_BIRDS = Object.keys(PORTRAITS);
register();
function offlinePanel() {
  const state = el('p', { textContent: 'Je vérifie...' }), go = button('Préparer (83\u00a0Mo)', 'teal');
  const check = async () => {
    const ready = await isReady(DRAWN_BIRDS);
    state.textContent = ready ? 'Prêt\u00a0: tu peux écouter sans réseau.' : 'Pas encore prêt. Fais-le en Wi-Fi.';
    go.textContent = ready ? 'Mettre à jour' : 'Préparer (83\u00a0Mo)';
  };
  go.onclick = async () => {
    go.disabled = true;
    try { await prepare(DRAWN_BIRDS, p => go.textContent = `${Math.round(p * 100)}\u00a0%`); await check(); }
    catch { state.textContent = 'Ça a coupé. Réessaie avec du réseau.'; go.textContent = 'Réessayer'; }
    go.disabled = false;
  };
  check();
  return [el('p', { textContent: 'Sans réseau' }), state, go];
}

// LABO
$('#try-offline').onclick = () => {
  const w = popup(el('b', { className: 'name', textContent: 'Hors connexion' }), ...offlinePanel(), el('small', { textContent: 'Essai\u00a0: mode avion, puis rouvre l\'appli.' }));
  w.box.append(button('Fermer', 'brown', w.close));
};
$('#try-alive').onclick = () => {
  let k = DRAWN_BIRDS.indexOf(HERO), still, timer;
  const stage = el('div', { className: 'alive' }), name = el('b');
  const stop = () => { still?.(); still = null; clearTimeout(timer); sound.textContent = 'Chanter'; };
  const step = d => { stop(); k = (k + d + DRAWN_BIRDS.length) % DRAWN_BIRDS.length; stage.replaceChildren(sprite(DRAWN_BIRDS[k])); name.textContent = birds.find(b => b[2] === DRAWN_BIRDS[k])?.[1] || DRAWN_BIRDS[k]; };
  const sound = button('Chanter', 'green', () => { if (still) return stop(); still = perform(stage.firstChild, DRAWN_BIRDS[k]); sound.textContent = 'Stop'; timer = setTimeout(stop, 5000); });
  const w = popup(el('b', { className: 'name', textContent: 'Oiseau vivant' }), stage, name,
    el('div', { className: 'row' }, button('<', 'brown', () => step(-1)), button('Cligner', 'blue', () => { stop(); blink(); }), button('>', 'brown', () => step(1))), sound);
  w.box.append(button('Fermer', 'brown', () => { stop(); w.close(); }));
  step(0);
};
$('#try-month').onclick = () => {
  const w = popup(el('b', { className: 'name', textContent: 'Quel mois\u00a0?' }), el('div', { className: 'month-pick' },
    ...MONTHS.map((m, i) => button(m, 'brown', () => { w.close(); document.querySelector('[data-tab=book]').click(); album.month(i); }))));
  w.box.append(button('Fermer', 'blue', w.close));
};
const PLAY = 'Chant d\'essai';
listen($('#play'), PLAY, async () => (await fetch(TEST_SOUND)).arrayBuffer());
const robinEntry = () => birds.find(b => b[2] === HERO);
$('#try-sing').onclick = () => { document.querySelector('[data-tab=listen]').click(); if (busy) return; sing(true); setTimeout(() => { if (!busy && recorder?.state !== 'recording') sing(false); }, 4000); };
$('#try-new').onclick = () => celebrate(robinEntry());
$('#try-visit').onclick = () => { fiche(robinEntry(), [{ demo: true, date: '24/12/2026', lieu: 'Jardin du Luxembourg (exemple)', lat: 48.8462, lon: 2.3372 }]); document.querySelector('.veil .plum').click(); };
$('#try-stamp').onclick = () => {
  const w = popup(el('b', { className: 'name', textContent: 'Les tampons' }), el('div', { className: 'gallery' },
    ...GOALS.map(g => el('button', { className: 'cell', onclick: () => award(g) }, stamp(g[0], true), el('b', { textContent: g[1] })))));
};
$('#try-write').onclick = () => fiche(birds.find(b => b[2] === 'Turdus merula'));
const demoPages = () => [['Erithacus rubecula', 'Jardin du Luxembourg'], ['Turdus merula', 'Parc de Sceaux']]
  .map(([latin, lieu]) => [birds.find(b => b[2] === latin), [{ demo: true, date: '24/12/2026', lieu: `${lieu} (exemple)` }]]);
const showAlbum = options => { document.querySelector('[data-tab=book]').click(); album.example(demoPages(), options); };
$('#try-album').onclick = () => showAlbum();
$('#try-deco').onclick = () => showAlbum({ decorate: true });
$('#try-timbre').onclick = () => showAlbum({ stamp: true });
$('#try-3d').onclick = () => fiche(robinEntry());
$('#try-all').onclick = () => {
  const list = Object.keys(PORTRAITS).map(l => birds.find(b => b[2] === l)).filter(Boolean);
  const w = popup(el('b', { className: 'name', textContent: 'Les portraits' }),
    el('div', { className: 'gallery' }, ...list.map(b => el('button', { className: 'cell', onclick: () => fiche(b) }, sprite(b[2]), el('b', { textContent: b[1] })))));
  w.box.append(button('Fermer', 'brown', w.close));
};

// Réglages : jour ou nuit, volume des écoutes
const applyTheme = () => { document.documentElement.classList.toggle('night', settings.night); };
applyTheme();
$('#gear').append(icon('gear', '#fff'));
$('#gear').onclick = () => {
  const row = (label, choices, key) => {
    const buttons = choices.map(([text, value]) => button(text, settings[key] === value ? 'green' : 'brown dim', () => {
      settings[key] = value; saveSettings(); applyTheme();
      buttons.forEach((b, i) => b.className = choices[i][1] === value ? 'green' : 'brown dim');
    }));
    return [el('p', { textContent: label }), el('div', { className: 'row' }, ...buttons)];
  };
  const test = button('Essayer le son', 'blue');
  listen(test, 'Essayer le son', async () => (await fetch(TEST_SOUND)).arrayBuffer());
  const w = popup(el('b', { className: 'name', textContent: 'Réglages' }),
    ...row('Affichage', [['Jour', false], ['Nuit', true]], 'night'),
    ...row('Volume des écoutes', [['Doux', 0.3], ['Moyen', 0.6], ['Fort', 1]], 'volume'),
    ...row('Son du crayon', [['Oui', true], ['Non', false]], 'pencil'), test, ...offlinePanel());
  w.box.append(button('Fermer', 'brown', w.close));
};

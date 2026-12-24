// Carnet, sons, lecture, carte : tout reste sur le téléphone
const KEY = 'carnet-oiseaux', SET = 'carnet-reglages';
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };

// found[latin] = liste des rencontres { id, date, lieu, lat, lon }
export const found = read(KEY, {});
for (const [k, v] of Object.entries(found)) if (typeof v === 'string') found[k] = [{ id: k, date: v }];
export const saveFound = () => write(KEY, found);
export const settings = read(SET, { night: false, volume: 1 });
settings.pencil ??= true;
export const saveSettings = () => write(SET, settings);

let db;
const open = () => db ||= new Promise((ok, ko) => {
  const r = indexedDB.open('carnet-sons', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('sons');
  r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error);
});
async function tx(mode, run) {
  const t = (await open()).transaction('sons', mode), r = run(t.objectStore('sons'));
  return new Promise((ok, ko) => { t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => ko(t.error); });
}
// En ArrayBuffer : plus fiable que les Blob dans Safari
export const keepSound = async (id, blob) => { const data = await blob.arrayBuffer(); return tx('readwrite', s => s.put(data, id)); };
export const getSound = id => tx('readonly', s => s.get(id));
export const clearSounds = () => tx('readwrite', s => s.clear()).catch(() => {});

// Lecture : le son est remonté au maximum propre, puis réglé par le volume choisi
let ac, source, onEnd;
export function stopSound() { const s = source; source = null; s?.stop(); onEnd?.(); onEnd = null; }
export async function playSound(arrayBuffer, ended) {
  stopSound();
  if (navigator.audioSession) navigator.audioSession.type = 'playback';
  ac ||= new (window.AudioContext || window.webkitAudioContext)();
  await ac.resume();
  const buffer = await ac.decodeAudioData(arrayBuffer);
  let peak = 0;
  for (let c = 0; c < buffer.numberOfChannels; c++) for (const v of buffer.getChannelData(c)) peak = Math.max(peak, Math.abs(v));
  const gain = ac.createGain();
  gain.gain.value = Math.min(12, 0.95 / (peak || 1)) * settings.volume;
  source = ac.createBufferSource(); source.buffer = buffer;
  source.connect(gain).connect(ac.destination);
  onEnd = ended;
  const mine = source;
  source.onended = () => { if (source === mine) stopSound(); };
  source.start();
}

// Carte OpenStreetMap centrée sur l'épingle
export function map(lat, lon) {
  const Z = 14, n = 2 ** Z, W = 320, H = 130;
  const x = (lon + 180) / 360 * n * 256, y = (1 - Math.asinh(Math.tan(lat * Math.PI / 180)) / Math.PI) / 2 * n * 256;
  const box = document.createElement('a');
  box.className = 'map'; box.target = '_blank'; box.rel = 'noopener';
  box.href = `https://maps.apple.com/?ll=${lat},${lon}&q=Oiseau`;
  for (let tx = Math.floor((x - W / 2) / 256); tx <= Math.floor((x + W / 2) / 256); tx++)
    for (let ty = Math.floor((y - H / 2) / 256); ty <= Math.floor((y + H / 2) / 256); ty++) {
      const img = document.createElement('img');
      img.alt = ''; img.referrerPolicy = 'origin'; img.onerror = () => img.remove();
      img.src = `https://tile.openstreetmap.org/${Z}/${tx}/${ty}.png`;
      img.style.cssText = `left:${Math.round(tx * 256 - x + W / 2)}px;top:${Math.round(ty * 256 - y + H / 2)}px`;
      box.append(img);
    }
  box.insertAdjacentHTML('beforeend', '<span class="pin"></span><small>© OpenStreetMap</small>');
  return box;
}

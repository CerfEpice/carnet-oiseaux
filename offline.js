// Tout ce qu'il faut garder sur le téléphone pour reconnaître un chant sans réseau
import { TURNING } from './art.js?v=16';
const APP = 'carnet-app', EAR = 'oreille-v3';
const MODEL = [0, 1, 2, 3].map(p => `model/part0${p}`);
const slug = latin => latin.toLowerCase().replace(' ', '-');
const files = latins => ['./', 'style.css', 'app.js', 'art.js', 'album.js', 'store.js', 'write.js', 'offline.js', 'seasons.js', 'worker.js',
  'birds.json', 'icon.png', 'test.mp3', 'vendor/ort.wasm.min.mjs', 'vendor/ort-wasm-simd-threaded.mjs', 'vendor/ort-wasm-simd-threaded.wasm',
  ...['digits', 'latin-400', 'latin-700', 'latin-ext-400', 'latin-ext-700', 'main'].map(f => `fonts/${f}.woff2`),
  ...latins.flatMap(l => [`birds/${slug(l)}.png`, ...(TURNING.has(l) ? [`birds/turn/${slug(l)}.png`] : [])]), 'birds/erithacus-rubecula-open.png'];

export const register = () => navigator.serviceWorker?.register('sw.js').catch(() => {});

export async function isReady(latins) {
  try {
    const app = await caches.open(APP), ear = await caches.open(EAR);
    for (const f of files(latins)) if (!await app.match(new URL(f, location.href).href)) return false;
    for (const f of MODEL) if (!await ear.match(f)) return false;
    return !!navigator.serviceWorker?.controller;
  } catch { return false; }
}

export async function prepare(latins, progress) {
  await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready;
  navigator.storage?.persist?.();
  const app = await caches.open(APP), ear = await caches.open(EAR);
  const all = [...files(latins).map(f => [app, new URL(f, location.href).href]), ...MODEL.map(f => [ear, f])];
  let done = 0;
  for (const [cache, url] of all) {
    if (cache !== ear || !await cache.match(url)) {
      const res = await fetch(url, { cache: 'reload' });
      if (!res.ok) throw new Error(url);
      await cache.put(url, res);
    }
    progress(++done / all.length);
  }
}

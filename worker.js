import * as ort from './vendor/ort.wasm.min.mjs';
ort.env.wasm.wasmPaths = new URL('./vendor/', import.meta.url).href;
ort.env.wasm.numThreads = 1;

const SR = 32000, WIN = 3 * SR, HOP = 1.5 * SR, MIN = 0.15, TOTAL = 68058418;
let session;

async function loadModel() {
  let cache; try { cache = await caches.open('oreille-v3'); } catch {}
  const bytes = new Uint8Array(TOTAL);
  let offset = 0;
  for (let p = 0; p < 4; p++) {
    const url = `model/part0${p}`;
    let res = await cache?.match(url);
    if (!res) {
      res = await fetch(url);
      if (!res.ok) throw new Error('téléchargement impossible, vérifie ta connexion');
      try { await cache?.put(url, res.clone()); } catch {}
    }
    const part = new Uint8Array(await res.arrayBuffer());
    bytes.set(part, offset); offset += part.length;
    postMessage({ loading: offset / TOTAL });
  }
  return ort.InferenceSession.create(bytes, { executionProviders: ['wasm'] });
}

onmessage = async ({ data: { pcm, birds } }) => {
  try {
    session ||= await loadModel();
    const best = new Float32Array(birds.length);
    const n = Math.max(1, Math.ceil((pcm.length - WIN) / HOP) + 1);
    for (let w = 0; w < n; w++) {
      postMessage({ progress: w / n });
      const clip = new Float32Array(WIN);
      clip.set(pcm.subarray(w * HOP, w * HOP + WIN));
      const out = await session.run({ input: new ort.Tensor('float32', clip, [1, WIN]) }, ['predictions']);
      const s = out.predictions.data;
      birds.forEach((b, i) => { best[i] = Math.max(best[i], s[b[0]] * b[3]); });
    }
    const results = [...best].map((v, i) => [i, v]).filter(r => r[1] >= MIN).sort((a, b) => b[1] - a[1]).slice(0, 3);
    postMessage({ results });
  } catch (e) {
    postMessage({ error: String(e.message || e) });
  }
};

// L'écriture au crayon : lettre par lettre, avec un grattement fabriqué sur place
import { settings } from './store.js?v=19';
let ac, noise;
function scratch() {
  if (!settings.pencil || !ac) return;
  const src = ac.createBufferSource(), filter = ac.createBiquadFilter(), gain = ac.createGain(), t = ac.currentTime, d = .04 + Math.random() * .05;
  src.buffer = noise; filter.type = 'bandpass'; filter.frequency.value = 2500 + Math.random() * 2500; filter.Q.value = .8;
  gain.gain.setValueAtTime(0, t); gain.gain.linearRampToValueAtTime(.22 * settings.volume, t + .01); gain.gain.linearRampToValueAtTime(0, t + d);
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start(t, Math.random() * .8, d);
}
function wake() {
  ac ||= new (window.AudioContext || window.webkitAudioContext)();
  ac.resume();
  if (noise) return;
  noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (Math.random() < .3 ? 1 : .35);
}
let stop;
// La place du texte est réservée dès le départ : rien ne bouge pendant qu'il s'écrit
export function handwrite(nodes) {
  stop?.();
  wake();
  const letters = [];
  for (const node of nodes) {
    const text = node.dataset.text ||= node.textContent;
    node.textContent = '';
    for (const word of text.split(/( )/)) {
      if (word === ' ') { node.append(' '); continue; }
      const w = document.createElement('span'); w.className = 'word';
      for (const ch of word) { const s = document.createElement('span'); s.textContent = ch; s.className = 'ink'; w.append(s); letters.push(s); }
      node.append(w);
    }
  }
  let i = 0;
  const timer = setInterval(() => {
    if (!letters[i] || !letters[i].isConnected) return stop();
    if (i % 3 === 0) scratch();
    letters[i++].classList.add('done');
  }, 28);
  stop = () => { clearInterval(timer); letters.forEach(l => l.classList.add('done')); };
  return stop;
}
export const finishWriting = () => stop?.();

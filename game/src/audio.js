// Saltwind Ledger — sound: every noise synthesized with WebAudio.
// One clear job: cannon booms, splashes, coins and clicks, with no audio
// files at all. Silent until the player first presses a key or clicks.

let audioCtx = null;
let audioMuted = false;

function ensureAudio() {
  if (audioCtx) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) audioCtx = new AC();
  } catch (e) { audioCtx = null; }
}

function tone(freq, dur, type, vol, slideTo) {
  if (!audioCtx || audioMuted) return;
  try {
    const t = audioCtx.currentTime;
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(vol || 0.15, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(audioCtx.destination);
    o.start(t);
    o.stop(t + dur + 0.02);
  } catch (e) { /* sound is decoration; never break the game */ }
}

function noiseBurst(dur, vol, lowpass) {
  if (!audioCtx || audioMuted) return;
  try {
    const t = audioCtx.currentTime;
    const len = Math.floor(audioCtx.sampleRate * dur);
    const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = audioCtx.createBufferSource();
    src.buffer = buf;
    const g = audioCtx.createGain();
    g.gain.setValueAtTime(vol || 0.3, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    let node = src;
    if (lowpass) {
      const f = audioCtx.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = lowpass;
      src.connect(f); node = f;
    }
    node.connect(g).connect(audioCtx.destination);
    src.start(t);
  } catch (e) { /* sound is decoration; never break the game */ }
}

function playCannonBoom() {
  ensureAudio();
  noiseBurst(0.5, 0.4, 320);
  tone(70, 0.45, 'sine', 0.35, 38);
}

function playSplash() {
  ensureAudio();
  noiseBurst(0.25, 0.12, 900);
}

function playCoin() {
  ensureAudio();
  tone(880, 0.09, 'triangle', 0.12);
  setTimeout(() => tone(1318, 0.14, 'triangle', 0.12), 70);
}

function playClick() {
  ensureAudio();
  tone(620, 0.05, 'square', 0.06);
}

function playHit() {
  ensureAudio();
  noiseBurst(0.2, 0.25, 500);
  tone(180, 0.2, 'sawtooth', 0.1, 90);
}

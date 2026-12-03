// Tiny WebAudio chimes for Wordclimb: a click for a tile, a rising blip for a step that lands,
// a low thud for a step the dictionary refuses, and a small arpeggio at the summit. No audio
// files: every sound is an oscillator, started lazily on the first tap (browsers insist), and
// the toggle in the top bar turns the whole set off.

let context = null;
let enabled = true;

function audio() {
  if (context === null) {
    const Ctor = window.AudioContext ?? window.webkitAudioContext;
    if (Ctor === undefined) return null;
    context = new Ctor();
  }
  if (context.state === 'suspended') void context.resume();
  return context;
}

function tone(freq, at, length, type = 'sine', gain = 0.12) {
  const ctx = audio();
  if (ctx === null || !enabled) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  const start = ctx.currentTime + at;
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(gain, start);
  amp.gain.exponentialRampToValueAtTime(0.001, start + length);
  osc.connect(amp).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + length);
}

export function playSelect() {
  tone(660, 0, 0.06, 'triangle', 0.06);
}

export function playStep() {
  tone(523, 0, 0.09, 'sine', 0.1);
  tone(784, 0.05, 0.12, 'sine', 0.1);
}

export function playRefused() {
  tone(160, 0, 0.16, 'sawtooth', 0.05);
}

export function playSummit() {
  [523, 659, 784, 1047].forEach((freq, i) => tone(freq, i * 0.09, 0.22, 'triangle', 0.11));
}

export function playOutOfRope() {
  tone(392, 0, 0.18, 'sine', 0.1);
  tone(330, 0.14, 0.26, 'sine', 0.1);
}

export function setSoundEnabled(on) {
  enabled = on;
}

export function soundEnabled() {
  return enabled;
}

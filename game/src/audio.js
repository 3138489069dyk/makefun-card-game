// Tiny WebAudio synth: no audio files, every sound is an oscillator blip.
let ctx = null;
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, slide = 0) {
  const c = ac(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.value = freq;
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), c.currentTime + dur);
  g.gain.setValueAtTime(gain, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
  o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + dur);
}
export const sfx = {
  pick: () => tone(660, 0.09, 'triangle'),
  unpick: () => tone(440, 0.09, 'triangle'),
  clash: () => { tone(180, 0.28, 'sawtooth', 0.14, -110); tone(920, 0.16, 'square', 0.05, -500); },
  hurt: () => tone(140, 0.3, 'sawtooth', 0.13, -70),
  shield: () => tone(520, 0.2, 'sine', 0.12, 260),
  nova: () => { tone(90, 0.7, 'sawtooth', 0.2, -50); tone(1200, 0.5, 'square', 0.06, -900); },
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.32, 'triangle', 0.14), i * 130)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.36, 'triangle', 0.13), i * 150)),
};

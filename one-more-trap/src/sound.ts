// Tiny synthesized sounds; no audio files to download.
let on = localStorage.getItem('omt.sound') !== '0', ac: AudioContext | null = null;
export const sound = { get on() { return on; }, set on(v: boolean) { on = v; localStorage.setItem('omt.sound', v ? '1' : '0'); } };
export function wake() { if (!on) return; try { ac ||= new AudioContext(); if (ac.state === 'suspended') void ac.resume(); } catch { /* no audio */ } }
function tone(type: OscillatorType, a: number, b: number, len: number, vol: number, delay = 0) {
  if (!on || !ac || ac.state !== 'running') return;
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + delay;
  o.type = type; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len);
}
export function play(n: string) {
  switch (n) {
    case 'jump': return tone('square', 240, 520, 0.11, 0.035);
    case 'land': return tone('sine', 140, 70, 0.07, 0.07);
    case 'spring': return tone('triangle', 200, 900, 0.22, 0.09);
    case 'pop': return tone('sawtooth', 90, 300, 0.07, 0.05);
    case 'gem': tone('triangle', 880, 900, 0.08, 0.08); return tone('triangle', 1320, 1330, 0.12, 0.08, 0.07);
    case 'floor': return tone('sine', 420, 300, 0.09, 0.05);
    case 'die': tone('sawtooth', 320, 50, 0.38, 0.09); return tone('square', 120, 40, 0.3, 0.05, 0.05);
    case 'win': return [523, 659, 784, 1046].forEach((f, i) => tone('triangle', f, f * 1.01, 0.18, 0.09, i * 0.09));
    case 'pick': return tone('square', 500, 620, 0.05, 0.03);
  }
}

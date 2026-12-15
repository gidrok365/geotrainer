import {Easing} from 'remotion';
export const FPS = 24;
export type RGB = [number, number, number];
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const sstep = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const io = Easing.bezier(0.45, 0, 0.25, 1);
const eo = Easing.bezier(0.1, 0.7, 0.2, 1);
const ei = Easing.bezier(0.5, 0, 0.9, 0.4);
// closed-form damped-spring step response, normalised to u in [0,1]
const sp = (u: number, d: number, w: number) => (u >= 1 ? 1 : 1 - Math.exp(-d * u) * Math.cos(w * u));
export function ease(e: string | undefined, u: number): number {
  u = clamp(u);
  switch (e) {
    case 'lin': return u;
    case 'in': return ei(u);
    case 'out': return eo(u);
    case 'spring': return sp(u, 5.5, 8.5);
    case 'soft': return sp(u, 7, 7);
    case 'hold': return u >= 1 ? 1 : 0;
    default: return io(u);
  }
}
export type Key = [number, number, string?]; // [seconds, value, ease]
export function T(frame: number, keys: Key[]): number {
  const t = frame / FPS;
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const a = keys[i - 1], b = keys[i];
    if (t <= b[0]) return lerp(a[1], b[1], ease(b[2], (t - a[0]) / Math.max(1e-6, b[0] - a[0])));
  }
  return keys[keys.length - 1][1];
}
export type Pose = Record<string, number>;
// partial-pose sequencing: each prop is tracked only through the keys that mention it
export function poseAt(frame: number, base: Pose, seq: [number, Pose, string?][]): Pose {
  const out: Pose = {};
  for (const p of Object.keys(base)) {
    const keys: Key[] = [[0, base[p]]];
    for (const [t, pose, e] of seq) if (pose[p] !== undefined) keys.push([t, pose[p], e]);
    keys.sort((a, b) => a[0] - b[0]);
    out[p] = T(frame, keys);
  }
  return out;
}
export const rnd = (seed: number) => { const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const mixc = (a: RGB, b: RGB, t: number): RGB => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const css = (c: RGB, a = 1) => `rgba(${Math.round(clamp(c[0], 0, 255))},${Math.round(clamp(c[1], 0, 255))},${Math.round(clamp(c[2], 0, 255))},${a})`;
export const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

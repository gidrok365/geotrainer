import {FPS, clamp} from './math';
import {sStart, line} from './stage';
// shared direction helpers: seconds on the episode clock
export const t0 = (id: string) => sStart(id) / FPS;
export const ln = (id: string) => line(id).start / FPS;
export const lend = (id: string) => line(id).end / FPS;
export const walkP = (w: number, rate = 6.3, amp = 0.85) => ({walk: w * rate, walkAmp: amp, bob: -Math.abs(Math.sin(w * rate)) * 2.2, aL1: 8 + Math.sin(w * rate) * 11, aR1: 8 - Math.sin(w * rate) * 11, lean: 2});
export const lerpV = (a: number, b: number, u: number) => a + (b - a) * clamp(u);

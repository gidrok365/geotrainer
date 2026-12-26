import tlRaw from '../data/timeline.json';
import envRaw from '../data/envelopes.json';
import {Cam} from '../engine/world';
import {FPS, T, ease, lerp, clamp} from './math';
import {noise2D} from '@remotion/noise';
export const TL: any = tlRaw; const ENV: Record<string, number[]> = envRaw as any;
const byId: Record<string, any> = {}; TL.shots.forEach((s: any) => (byId[s.id] = s));
const lineById: Record<string, any> = {}; TL.lines.forEach((l: any) => (lineById[l.id] = l));
export const shot = (id: string) => byId[id];
export const sStart = (id: string) => byId[id].start;
export const sEnd = (id: string) => byId[id].start + byId[id].dur;
export const sec = (frame: number, id: string) => (frame - byId[id].start) / FPS;   // seconds since shot start
export const inShot = (frame: number, id: string) => frame >= byId[id].start && frame < byId[id].start + byId[id].dur;
export const shotAt = (frame: number): any => TL.shots.find((s: any) => frame >= s.start && frame < s.start + s.dur) || TL.shots[TL.shots.length - 1];
export const sceneOf = (frame: number) => shotAt(frame).scene as number;
export const line = (id: string) => lineById[id];
// speech amplitude (0..1.2) for any line of the given speaker classes at this frame
export function talk(classes: string[], frame: number): number {
  for (const l of TL.lines) {
    if (l.cls === 'SYSTEM' || !classes.includes(l.cls)) continue;
    if (frame >= l.start && frame < l.end + 6) { const e = ENV[l.id]; const i = frame - l.start; return e && i >= 0 && i < e.length ? e[i] / 100 : 0; }
  }
  return 0;
}
export const speaking = (classes: string[], frame: number) => talk(classes, frame) > 0.1;
export const sysLines = (frame: number) => TL.lines.filter((l: any) => l.cls === 'SYSTEM' && frame >= l.start && frame <= l.start + Math.round(l.dur * FPS) + 4);
export type CamP = Partial<Cam>;
export const CAM0: Cam = {x: 0, y: 1.6, z: 0, f: 1500, ty: 0, roll: 0};
// one camera move per shot: lerps from->to over the shot duration. cut = hard cut at shot boundary (inherent).
export function camMove(frame: number, id: string, a: CamP, b: CamP, e = 'io', shake = 0): Cam {
  const s = byId[id]; const u = ease(e, clamp((frame - s.start) / s.dur)); const out: any = {};
  for (const k of Object.keys(CAM0)) out[k] = lerp((a as any)[k] ?? (CAM0 as any)[k], ((b as any)[k] ?? (a as any)[k]) ?? (CAM0 as any)[k], u);
  if (shake) { const t = frame / 5; out.x += noise2D('cx', t, 0) * 0.02 * shake; out.y += noise2D('cy', t, 3) * 0.015 * shake; out.roll += noise2D('cr', t, 7) * 0.12 * shake; }
  return out;
}
export function camSeq(frame: number, moves: [string, CamP, CamP?, string?][], shake = 0): Cam {
  for (const [id, a, b, e] of moves) if (inShot(frame, id)) return camMove(frame, id, a, b || a, e || 'io', shake);
  const last = moves[moves.length - 1]; return camMove(frame, last[0], last[1], last[2] || last[1], last[3] || 'io', shake);
}

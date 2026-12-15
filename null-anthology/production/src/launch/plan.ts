// Launch plan: single source of truth in plan.json (shot id + offset), also read by tools/launch_audio.py so picture and sound can't drift.
import {TL} from '../lib/stage';
import raw from './plan.json';
const P: any = raw;
export const S = (id: string) => TL.shots.find((s: any) => s.id === id).start / 24;
const at = ([id, off]: [string, number]) => S(id) + off;
export type VClip = {id: string; title: string; start: number; len: number; focus: [number, number][]; hook?: string};
export const VCLIPS: VClip[] = P.vclips.map((c: any) => ({...c, start: at(c.start)}));
export const HOOKS = P.hooks.map((h: any) => ({id: h.id, title: h.title, segs: h.segs.map(([s, l]: any) => [at(s), l] as [number, number])}));
export const TRAILER: {src: number; len: number; text?: string}[] = P.trailer.map((t: any) => ({...t, src: at(t.src)}));
export const TRAILER_TITLE_LEN: number = P.trailer_title_len;

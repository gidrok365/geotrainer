import React from 'react';
import {Env} from './world';
import {Actor} from './Actor';
import {Null, NULL_H} from '../characters/Null';
import {Eva, EVA_H} from '../characters/Eva';
import {Void} from '../characters/Void';
import {talk} from '../lib/stage';
export type Spot = {x: number; z: number; y?: number; h?: number};
const warm = (tint: any) => Object.assign(tint.map((v: number) => v * 0.4 + 0.46), {fog: tint.fog});
export const NullA = (env: Env, frame: number, s: Spot, p: any, o: any = {}) => ({z: s.z, node:
  <Actor key={'n' + (o.k || '')} id={'n' + (o.k || '')} env={env} x={s.x} y={s.y || 0} z={s.z} h={s.h || 1.85} H0={NULL_H} frame={frame} lag={o.lag ?? 10} reflect={o.reflect ?? 0.2} flip={o.flip || 1}
    render={(f, sh, tint, rim) => <Null p={p} frame={f} shadow={sh} tint={tint} rim={rim} talk={o.talk ?? talk(['NULL', 'NULL_VO'], frame)} heldL={o.heldL} heldR={o.heldR} opacity={o.opacity ?? 1} flip={o.flip || 1} />} />});
export const EvaA = (env: Env, frame: number, s: Spot, p: any, o: any = {}) => ({z: s.z, node:
  <Actor key="e" id="e" env={env} x={s.x} y={s.y || 0} z={s.z} h={s.h || 1.68} H0={EVA_H} frame={frame} lag={o.lag ?? 10} reflect={o.reflect ?? 0.15} flip={o.flip || 1}
    render={(f, sh, tint, rim) => <Eva p={p} frame={f} shadow={sh} tint={sh || o.raw ? tint : warm(tint)} rim={rim} talk={o.talk ?? talk(['EVA'], frame)} heldR={o.heldR === undefined ? 'pen' : o.heldR} heldL={o.heldL} flip={o.flip || 1} />} />});
export const VoidA = (env: Env, frame: number, s: Spot, p: any, o: any = {}) => ({z: s.z, node:
  <Actor key={'v' + (o.k || '')} id={'v' + (o.k || '')} env={env} x={s.x} y={s.y || 0} z={s.z} h={s.h || 1.5} H0={o.H0 || 152} frame={frame} lag={o.lag ?? 4} reflect={o.reflect ?? 0} cast={o.cast ?? 0.3} flip={o.flip || 1}
    render={(f, sh, tint) => <Void p={p} frame={f} shadow={sh} tint={tint} talk={o.talk ?? talk(['VOID', 'VOID_NULL', 'CROWD'], frame)} seed={o.seed || 0} flip={o.flip || 1} />} />});

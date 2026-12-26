import React from 'react';
import {Env, Slab, Box, W, H} from '../engine/world';
import {RGB, css} from '../lib/math';
export type RoomCfg = {hw: number; h: number; len: number; wall: RGB; floor: RGB; ceil: RGB; beams?: number[]; floorExtra?: number; nz?: number};
// Generic one-point-perspective room: floor, ceiling, side walls, back wall, ceiling beams; items depth-sorted far->near.
export function Room({env, cfg, items = [], decor, over}: {env: Env; cfg: RoomCfg; items?: {z: number; node: React.ReactNode}[]; decor?: React.ReactNode; over?: React.ReactNode}) {
  const {hw, h, len} = cfg; const nz = cfg.nz || Math.max(10, Math.round(len)); const sorted = [...items].sort((a, b) => b.z - a.z);
  return (
    <g>
      <rect width={W} height={H} fill={css(env.fog)} />
      <Slab env={env} o={[-hw, 0, 0]} u={[2 * hw, 0, 0]} v={[0, 0, len]} nu={12} nv={nz * 2} base={cfg.floor} n={[0, 1, 0]} extra={cfg.floorExtra || 1.15} />
      <Slab env={env} o={[-hw, h, 0]} u={[2 * hw, 0, 0]} v={[0, 0, len]} nu={6} nv={nz}  base={cfg.ceil} n={[0, -1, 0]} />
      <Slab env={env} o={[-hw, 0, 0]} u={[0, 0, len]} v={[0, h, 0]} nu={nz} nv={5} base={cfg.wall} n={[1, 0, 0]} />
      <Slab env={env} o={[hw, 0, 0]} u={[0, 0, len]} v={[0, h, 0]} nu={nz} nv={5} base={cfg.wall} n={[-1, 0, 0]} />
      <Slab env={env} o={[-hw, 0, len]} u={[2 * hw, 0, 0]} v={[0, h, 0]} nu={18} nv={8} base={cfg.wall} n={[0, 0, -1]} />
      {(cfg.beams || []).map((z) => <Box key={'bm' + z} env={env} x0={-hw} x1={hw} y0={h - 0.5} y1={h} z0={z - 0.18} z1={z + 0.18} base={[34, 42, 58]} />)}
      {decor}
      {sorted.map((it, i) => <g key={i}>{it.node}</g>)}
      {over}
    </g>
  );
}

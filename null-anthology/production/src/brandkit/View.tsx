import React from 'react';
import {ASSETS} from './Kit';
export const KitView: React.FC<{id: string; guides?: boolean}> = ({id, guides}) => {
  const a = ASSETS.find((x) => x.id === id)!;
  return (<div style={{width: a.w, height: a.h, position: 'relative'}}>{a.el()}
    {guides && a.safe && <svg width={a.w} height={a.h} style={{position: 'absolute', left: 0, top: 0}}>{a.safe.map((s, i) => <g key={i}><rect x={s.x} y={s.y} width={s.w} height={s.h} fill="rgba(255,60,60,0.07)" stroke="#ff4d4d" strokeWidth={Math.max(3, a.w / 500)} strokeDasharray="18 12" /><text x={s.x + 14} y={s.y + 34} fontFamily="Inter" fontWeight={700} fontSize={Math.max(20, a.w / 70)} fill="#ff6b6b">{s.label}</text></g>)}</svg>}</div>);
};

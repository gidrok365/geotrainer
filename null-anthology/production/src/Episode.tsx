import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Fonts} from './Fonts';
import {W, H} from './engine/world';
import {Vignette, Grain, Letterbox} from './engine/fx';
import {SysCaption} from './engine/System';
import {TL, sceneOf, sysLines, sStart, inShot} from './lib/stage';
import {clamp, FPS} from './lib/math';
import {Scene1} from './scenes/Scene1';
import {Scene2} from './scenes/Scene2';
const PLACEHOLDER = ({frame}: any) => <g><rect width={W} height={H} fill="#10151f" /><text x={960} y={540} fill="#88C0D0" fontSize={60} textAnchor="middle" fontFamily="Inter">scene {sceneOf(frame)} (todo)</text></g>;
export const Episode: React.FC<{gf?: number; grain?: number; bars?: boolean}> = ({gf, grain = 0.05, bars = true}) => {
  const f = useCurrentFrame(); const frame = gf ?? f; const sc = sceneOf(frame);
  let node: React.ReactNode;
  switch (sc) { case 1: node = <Scene1 frame={frame} />; break; case 2: node = <Scene2 frame={frame} />; break; default: node = <PLACEHOLDER frame={frame} />; }
  const title = inShot(frame, '01-009');
  const fadeIn = clamp(frame / 14); const sys = sysLines(frame).filter((l: any) => !['S004', 'S005', 'S006', 'S007'].includes(l.id));
  return (
    <AbsoluteFill style={{background: '#000'}}><Fonts />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{display: 'block'}}>
        {node}
        {!title && <Vignette k={0.62} />}
        {!title && grain > 0 && <Grain frame={frame} k={grain} />}
        {sys.map((l: any) => <SysCaption key={l.id} frame={frame} text={l.text.replace(/^CORRECTION:\s*/, '')} prefix={l.text.startsWith('CORRECTION:') ? 'CORRECTION:' : undefined} start={l.start} dur={Math.round(l.dur * FPS)} y={900} size={40} />)}
        {bars && <Letterbox ratio={2.2} />}
        <rect width={W} height={H} fill="#000" opacity={1 - fadeIn} />
      </svg>
    </AbsoluteFill>
  );
};

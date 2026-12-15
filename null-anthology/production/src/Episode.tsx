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
import {Scene3} from './scenes/Scene3';
import {Scene4, Scene5} from './scenes/Scene4';
import {Scene6} from './scenes/Scene6';
import {Scene7} from './scenes/Scene7';
import {Scene8} from './scenes/Scene8';
const PLACEHOLDER = ({frame}: any) => <g><rect width={W} height={H} fill="#10151f" /><text x={960} y={540} fill="#88C0D0" fontSize={60} textAnchor="middle" fontFamily="Inter">scene {sceneOf(frame)} (todo)</text></g>;
export const Episode: React.FC<{gf?: number; grain?: number; bars?: boolean; sys?: boolean; fade?: boolean}> = ({gf, grain = 0.05, bars = true, sys: showSys = true, fade = true}) => {
  const f = useCurrentFrame(); const frame = gf ?? f; const sc = sceneOf(frame);
  let node: React.ReactNode;
  switch (sc) { case 1: node = <Scene1 frame={frame} />; break; case 2: node = <Scene2 frame={frame} />; break; case 3: node = <Scene3 frame={frame} />; break; case 4: node = <Scene4 frame={frame} />; break; case 5: node = <Scene5 frame={frame} />; break; case 6: node = <Scene6 frame={frame} />; break; case 7: node = <Scene7 frame={frame} />; break; case 8: case 9: case 10: node = <Scene8 frame={frame} />; break; default: node = <PLACEHOLDER frame={frame} />; }
  const title = inShot(frame, '01-009');
  const fadeIn = fade ? clamp(frame / 14) : 1; const sys = sysLines(frame).filter((l: any) => !['S004', 'S005', 'S006', 'S007'].includes(l.id));
  return (
    <AbsoluteFill style={{background: '#000'}}><Fonts />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{display: 'block'}}>
        {node}
        {!title && <Vignette k={0.62} />}
        {!title && grain > 0 && <Grain frame={frame} k={grain} />}
        {showSys && sys.map((l: any) => <SysCaption key={l.id} frame={frame} text={l.text.replace(/^CORRECTION:\s*/, '')} prefix={l.text.startsWith('CORRECTION:') ? 'CORRECTION:' : undefined} start={l.start} dur={Math.round(l.dur * FPS)} y={900} size={40} />)}
        {bars && <Letterbox ratio={2.2} />}
        <rect width={W} height={H} fill="#000" opacity={1 - fadeIn} />
      </svg>
    </AbsoluteFill>
  );
};

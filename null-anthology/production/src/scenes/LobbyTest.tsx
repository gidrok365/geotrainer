import React from 'react';
import {useCurrentFrame, AbsoluteFill} from 'remotion';
import {Fonts} from '../Fonts';
import {W, H, Cam} from '../engine/world';
import {Lobby, lobbyEnv} from '../sets/Lobby';
import {Actor} from '../engine/Actor';
import {Null, NULL_BASE, NULL_H} from '../characters/Null';
import {Void, VOID_BASE, voidForm} from '../characters/Void';
import {Eva, EVA_BASE, EVA_H} from '../characters/Eva';
import {Vignette, Grain, Letterbox, FogBands} from '../engine/fx';
import {T} from '../lib/math';
export const LobbyTest: React.FC = () => {
  const frame = useCurrentFrame();
  const cam: Cam = {x: T(frame, [[0, -1.2], [4, 0.5]]), y: 1.55, z: T(frame, [[0, 1], [4, 5.5]]), f: 1500, ty: 0, roll: 0};
  const env = lobbyEnv(cam);
  const actors = [
    {z: 9.5, node: <Actor key="n" id="n" env={env} x={1.2} z={9.5} h={1.85} H0={NULL_H} frame={frame} render={(f, sh, tint, rim) => <Null p={{...NULL_BASE, lean: 2}} frame={f} shadow={sh} tint={tint} rim={rim} />} />},
    {z: 14.3, node: <Actor key="v" id="v" env={env} x={4.7} z={14.3} h={1.5} H0={150} frame={frame} reflect={0} render={(f, sh, tint) => <Void p={voidForm(f, [[0, 'attendant']])} frame={f} shadow={sh} tint={tint} />} />},
    {z: 25, node: <Actor key="e" id="e" env={env} x={-2} y={0.46} z={24.6} h={1.5} H0={EVA_H} frame={frame} reflect={0.1} render={(f, sh, tint) => <Eva p={{...EVA_BASE, sit: 1, hide: 1}} frame={f} shadow={sh} tint={tint} />} />},
  ];
  return (
    <AbsoluteFill style={{background: '#000'}}><Fonts />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <Lobby env={env} frame={frame} actors={actors} t={frame / 24} lift={1} />
        <FogBands frame={frame} /><Vignette /><Grain frame={frame} /><Letterbox />
      </svg>
    </AbsoluteFill>
  );
};

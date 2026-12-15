import React from 'react';
import {Composition} from 'remotion';
import {Episode} from './Episode';
import {TL} from './lib/stage';
import {LobbyTest} from './scenes/LobbyTest';
export const Root: React.FC = () => (<>
  <Composition id="Episode" component={Episode} durationInFrames={TL.total} fps={24} width={1920} height={1080} />
  <Composition id="LobbyTest" component={LobbyTest} durationInFrames={96} fps={24} width={1920} height={1080} />
</>);

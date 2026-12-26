import React from 'react';
import {Sequence, useCurrentFrame} from 'remotion';
/** shows the children as they look at `frame`, however short the current composition is (Freeze clamps to its length) */
export const AtFrame = ({frame, children}: {frame: number; children: React.ReactNode}) => <Sequence from={useCurrentFrame() - frame} layout="none">{children}</Sequence>;

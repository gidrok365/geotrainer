import React from 'react';
import {Composition} from 'remotion';
import {Episode} from './Episode';
import {TL} from './lib/stage';
import {LobbyTest} from './scenes/LobbyTest';
import {VClip, Hook, hookFrames, Trailer, trailerFrames} from './launch/Clip';
import {VCLIPS, HOOKS} from './launch/plan';
import {MaskClip, MASK_DUR} from './micro/Mask';
import {PriceClip, PRICE_DUR, PRICE_FPS} from './micro/Price';
import {ViralShort, VIDS, vFrames, VFPS} from './viral/Viral';
import {MondayFrame} from './mondays/Frames';
import {ToonFrame} from './mondays/Toon';
import {StickTest, StickSheet, STICK_FRAMES} from './mondays/Stick';
import {KitchenScene, KITCHEN_FRAMES} from './mondays/Kitchen';
import {ColdOpenScene, COLD_FRAMES} from './mondays/ColdOpen';
import {ActsScene, ACTS_FRAMES} from './mondays/Acts';
import {RewindScene, REWIND_FRAMES} from './mondays/Rewind';
import {Short, shortFrames, MondayThumb, ThumbB, ThumbC} from './mondays/Shorts';
import {KitView} from './brandkit/View';
import {ASSETS} from './brandkit/Kit';
import {Thumb, Poster, Quote, Avatar, Banner, CharIntro} from './launch/Brand';
export const Root: React.FC = () => (<>
  <Composition id="Episode" component={Episode} durationInFrames={TL.total} fps={24} width={1920} height={1080} />
  <Composition id="LobbyTest" component={LobbyTest} durationInFrames={96} fps={24} width={1920} height={1080} />
  {VCLIPS.map((c, i) => <Composition key={c.id} id={c.id} component={VClip as any} defaultProps={{idx: i}} durationInFrames={Math.round(c.len * 24)} fps={24} width={1080} height={1920} />)}
  {HOOKS.map((h, i) => <Composition key={h.id} id={h.id} component={Hook as any} defaultProps={{idx: i}} durationInFrames={hookFrames(i)} fps={24} width={1920} height={1080} />)}
  <Composition id="Trailer" component={Trailer} durationInFrames={trailerFrames()} fps={24} width={1920} height={1080} />
  <Composition id="IntroNULL" component={CharIntro as any} defaultProps={{who: 'null'}} durationInFrames={480} fps={24} width={1920} height={1080} />
  <Composition id="IntroEVA" component={CharIntro as any} defaultProps={{who: 'eva'}} durationInFrames={480} fps={24} width={1920} height={1080} />
  {[0, 1, 2].map((n) => <Composition key={'th' + n} id={'Thumb' + (n + 1)} component={Thumb as any} defaultProps={{n}} durationInFrames={1} fps={24} width={1280} height={720} />)}
  {[0, 1, 2].map((n) => <Composition key={'po' + n} id={'Poster' + (n + 1)} component={Poster as any} defaultProps={{n}} durationInFrames={1} fps={24} width={1600} height={2400} />)}
  {[0, 1, 2, 3, 4].map((n) => <Composition key={'qu' + n} id={'Quote' + (n + 1)} component={Quote as any} defaultProps={{n}} durationInFrames={1} fps={24} width={1080} height={1350} />)}
  {['null', 'eva', 'series'].map((w) => <Composition key={'av' + w} id={'Avatar-' + w} component={Avatar as any} defaultProps={{who: w}} durationInFrames={1} fps={24} width={1080} height={1080} />)}
  <Composition id="Banner-youtube" component={Banner as any} defaultProps={{kind: 'yt'}} durationInFrames={1} fps={24} width={2560} height={1440} />
  {ASSETS.map((a) => <Composition key={a.id} id={a.id} component={KitView as any} defaultProps={{id: a.id, guides: false}} durationInFrames={1} fps={24} width={a.w} height={a.h} />)}
  <Composition id="Banner-facebook" component={Banner as any} defaultProps={{kind: 'fb'}} durationInFrames={1} fps={24} width={1640} height={624} />
  <Composition id="MicroMaskCover" component={MaskClip as any} defaultProps={{cover: true, at: 70}} durationInFrames={1} fps={24} width={1080} height={1920} />
  <Composition id="MicroPrice" component={PriceClip as any} durationInFrames={PRICE_DUR} fps={PRICE_FPS} width={1080} height={1920} />
  <Composition id="MicroPriceCover" component={PriceClip as any} defaultProps={{cover: true, at: 470}} durationInFrames={1} fps={PRICE_FPS} width={1080} height={1920} />
  {Object.keys(VIDS).map((k) => <Composition key={'vs' + k} id={'Viral-' + k} component={ViralShort as any} defaultProps={{id: k}} durationInFrames={vFrames(k)} fps={VFPS} width={1080} height={1920} />)}
  {Object.keys(VIDS).map((k) => <Composition key={'vc' + k} id={'ViralCover-' + k} component={ViralShort as any} defaultProps={{id: k, cover: true, at: VIDS[k].at}} durationInFrames={1} fps={VFPS} width={1080} height={1920} />)}
  <Composition id="MicroMask" component={MaskClip} durationInFrames={MASK_DUR} fps={24} width={1080} height={1920} />
  {['f1', 'f2', 'f3'].map((k) => <Composition key={'mf' + k} id={'Mondays-' + k} component={MondayFrame as any} defaultProps={{id: k}} durationInFrames={1} fps={24} width={1920} height={1080} />)}
  {['kitchen', 'faces'].map((k) => <Composition key={'mt' + k} id={'Toon-' + k} component={ToonFrame as any} defaultProps={{id: k}} durationInFrames={1} fps={24} width={1920} height={1080} />)}
  <Composition id="Stick-test" component={StickTest} durationInFrames={STICK_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Stick-sheet" component={StickSheet} durationInFrames={1} fps={30} width={1920} height={1080} />
  <Composition id="Mondays-kitchen" component={KitchenScene} durationInFrames={KITCHEN_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Mondays-cold" component={ColdOpenScene} durationInFrames={COLD_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Mondays-rewind" component={RewindScene} durationInFrames={REWIND_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Mondays-acts" component={ActsScene} durationInFrames={ACTS_FRAMES} fps={30} width={1920} height={1080} />
  {['deal', 'tuesday', 'goose'].map((k) => <Composition key={'sh' + k} id={'Short-' + k} component={Short as any} defaultProps={{id: k}} durationInFrames={shortFrames(k)} fps={30} width={1080} height={1920} />)}
  <Composition id="Mondays-thumb-b" component={ThumbB} durationInFrames={1} fps={30} width={1280} height={720} />
  <Composition id="Mondays-thumb-c" component={ThumbC} durationInFrames={1} fps={30} width={1280} height={720} />
  <Composition id="Mondays-thumb" component={MondayThumb} durationInFrames={1} fps={30} width={1280} height={720} />
</>);

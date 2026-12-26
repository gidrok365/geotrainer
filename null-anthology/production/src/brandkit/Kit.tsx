// NULL BRAND KIT — every asset is a still composition built from REAL episode frames and the ORIGINAL character rigs.
// Text is fitted with exact Inter-Bold metrics (inter700.json) so nothing can be cropped; every text box is logged for QC.
import React, {createContext, useContext} from 'react';
import {AbsoluteFill} from 'remotion';
import ADV from './inter700.json';
import {Fonts} from '../Fonts';
import {Framed} from '../launch/Brand';
import {S} from '../launch/plan';
import {Null, NULL_BASE} from '../characters/Null';
import {Eva, EVA_BASE} from '../characters/Eva';
import {Void, VOID_BASE} from '../characters/Void';

export const INK = '#ECEFF4', CY = '#88C0D0', MUT = '#8892A6', BG = '#05070B', AMB = '#F2A93B', EVAC = '#EBCB8B', VOIDC = '#B48EAD';
type Ctx = {id: string; w: number; h: number};
const C = createContext<Ctx>({id: '', w: 0, h: 0});
const adv = ADV as Record<string, number>;
export const tw = (t: string, size: number, ls: number) => [...t].reduce((a, c) => a + (adv[c] ?? 620) * size / 1000 + ls * size, 0) - ls * size;

// ---- text that always fits: shrinks to maxW, logs its box for QC
export const Txt: React.FC<{x: number; y: number; t: string; size: number; ls?: number; fill?: string; anchor?: 'start' | 'middle' | 'end'; maxW?: number; op?: number; stroke?: number; weight?: number; font?: string}> = ({x, y, t, size, ls = 0.06, fill = INK, anchor = 'start', maxW, op = 1, stroke = 0, weight = 700, font = 'Inter'}) => {
  const ctx = useContext(C); let s = size; if (maxW) { const w = tw(t, size, ls); if (w > maxW) s = size * maxW / w; }
  const w = tw(t, s, ls); const x0 = anchor === 'start' ? x : anchor === 'middle' ? x - w / 2 : x - w;
  console.log('QC|' + JSON.stringify({id: ctx.id, t, x0: Math.round(x0), x1: Math.round(x0 + w), y: Math.round(y), size: Math.round(s), w: ctx.w, h: ctx.h}));
  return <text x={x} y={y} textAnchor={anchor} fontFamily={font} fontWeight={weight} fontSize={s} letterSpacing={ls * s} fill={fill} opacity={op} stroke={stroke ? 'rgba(0,0,0,0.65)' : 'none'} strokeWidth={stroke} paintOrder="stroke" strokeLinejoin="round">{t}</text>;
};
const Mark = ({x, y, s = 1, c = INK, sw = 10}: any) => (<g transform={`translate(${x},${y}) scale(${s})`}><circle r={70} fill="none" stroke={c} strokeWidth={sw} /><line x1={0} y1={-86} x2={0} y2={86} stroke={c} strokeWidth={sw} strokeLinecap="round" transform="rotate(30)" /></g>);
const F = (id: string, off: number) => Math.round((S(id) + off) * 24);
const Scrim = ({w, h, dir = 'left', a = 0.82}: any) => { const id = 'sc' + dir; const g = dir === 'left' ? [0, 0, 1, 0] : dir === 'bottom' ? [0, 1, 0, 0] : dir === 'top' ? [0, 0, 0, 1] : [0.5, 0.5, 0.5, 0.5];
  return (<svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0}}><defs>{dir === 'center' ? <radialGradient id={id} cx="0.5" cy="0.5" r="0.55"><stop offset="0" stopColor={`rgba(2,4,8,${a})`} /><stop offset="1" stopColor="rgba(2,4,8,0)" /></radialGradient> : <linearGradient id={id} x1={g[0]} y1={g[1]} x2={g[2]} y2={g[3]}><stop offset="0" stopColor={`rgba(2,4,8,${a})`} /><stop offset="1" stopColor="rgba(2,4,8,0)" /></linearGradient>}</defs><rect width={w} height={h} fill={`url(#${id})`} /></svg>); };
const Vig = ({w, h, a = 0.55}: any) => (<svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0}}><defs><radialGradient id="vg" cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stopColor="rgba(0,0,0,0)" /><stop offset="1" stopColor={`rgba(0,0,0,${a})`} /></radialGradient></defs><rect width={w} height={h} fill="url(#vg)" /></svg>);

// ---- picks of real frames: [shot id, seconds into the shot]
type Pick = {sh: string; t: number; fx?: number; fy?: number; z?: number};
const PK: Record<string, Pick> = {
  door: {sh: '01-007', t: 2.5, fx: 960, fy: 520, z: 1.0}, desk: {sh: '01-003', t: 3, fx: 960, fy: 560}, notes: {sh: '01-005', t: 2, fx: 960, fy: 460, z: 1.0},
  lobby: {sh: '02-010', t: 4.2, fx: 900, fy: 600, z: 1.2}, coat: {sh: '02-011', t: 3, fx: 1100, fy: 600, z: 1.1}, bench: {sh: '02-014', t: 4, fx: 900, fy: 600, z: 1.3},
  gallery: {sh: '03-017', t: 3.5, fx: 960, fy: 560, z: 1}, astro: {sh: '03-021', t: 5.2, fx: 1050, fy: 560, z: 1.2}, trio: {sh: '03-022', t: 6, fx: 1150, fy: 640, z: 1.15},
  tail: {sh: '03-025', t: 4, fx: 1000, fy: 640, z: 1.15}, crowd: {sh: '03-028', t: 3, fx: 1000, fy: 600, z: 1.05}, smiles: {sh: '03-029', t: 3, fx: 960, fy: 540, z: 1.0},
  corr: {sh: '04-032', t: 3, fx: 960, fy: 580, z: 1.1}, hat: {sh: '04-040', t: 2, fx: 1100, fy: 620, z: 1.2}, work: {sh: '06-046', t: 6, fx: 960, fy: 600, z: 1.0},
  mirror: {sh: '06-051', t: 3.5, fx: 1100, fy: 560, z: 1.2}, note: {sh: '07-060', t: 7.4, fx: 960, fy: 540}, ticket: {sh: '08-067', t: 2.5, fx: 960, fy: 540}, end: {sh: '10-070', t: 4, fx: 960, fy: 600, z: 1.3},
  plA: {sh: '03-020', t: 5.5, fx: 960, fy: 540}, plB: {sh: '03-026', t: 6, fx: 960, fy: 540}, plC: {sh: '03-030', t: 3.8, fx: 960, fy: 540}, plD: {sh: '04-035', t: 4, fx: 960, fy: 540},
};
const Fr = ({k, w, h, fx, fy, z}: {k: string; w: number; h: number; fx?: number; fy?: number; z?: number}) => { const p = PK[k]; return <Framed gf={F(p.sh, p.t)} w={w} h={h} fx={fx ?? p.fx ?? 960} fy={fy ?? p.fy ?? 540} zoom={z ?? p.z ?? 1} />; };
const Bug = ({x = 60, y = 70, s = 1}: any) => (<g transform={`translate(${x},${y}) scale(${s})`}><circle r={22} fill="none" stroke={INK} strokeWidth={5} /><line x1={-17} y1={17} x2={17} y2={-17} stroke={INK} strokeWidth={5} strokeLinecap="round" /></g>);

// ---- real character rigs on a dark disc (avatars / highlights)
const Disc = ({w, h, cx, cy, r, glow = '#16233a'}: any) => (<g><defs><radialGradient id="dg" cx="0.5" cy="0.42" r="0.7"><stop offset="0" stopColor={glow} /><stop offset="1" stopColor="#05070b" /></radialGradient></defs><circle cx={cx} cy={cy} r={r} fill="url(#dg)" /></g>);
const CharHead = ({who, cx, cy, r}: {who: string; cx: number; cy: number; r: number}) => {
  const id = 'cl' + who + Math.round(r);
  return (<g><defs><clipPath id={id}><circle cx={cx} cy={cy} r={r} /></clipPath></defs><Disc cx={cx} cy={cy} r={r} glow={who === 'eva' ? '#3a2a1a' : who === 'void' ? '#241a2c' : '#16233a'} />
    <g clipPath={`url(#${id})`}>
      {who === 'null' && <g transform={`translate(${cx},${cy - 0.12 * r + 362 * (r / 62)}) scale(${r / 62})`}><Null p={{...NULL_BASE, slash: 30}} frame={10} /></g>}
      {who === 'eva' && <g transform={`translate(${cx},${cy - 0.05 * r + 335 * (r / 62)}) scale(${r / 62})`}><Eva p={{...EVA_BASE, mouth: 0}} frame={10} /></g>}
      {who === 'void' && <g transform={`translate(${cx},${cy + 66 * (r / 80)}) scale(${r / 80})`}><Void p={VOID_BASE} frame={10} /></g>}
    </g><circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(236,239,244,0.16)" strokeWidth={Math.max(2, r / 60)} /></g>);
};
const Full = ({who, x, y, s}: any) => (<g transform={`translate(${x},${y}) scale(${s})`}>{who === 'null' && <Null p={{...NULL_BASE, slash: 30}} frame={10} shadow />}{who === 'eva' && <Eva p={{...EVA_BASE, mouth: 0}} frame={10} shadow />}{who === 'void' && <Void p={VOID_BASE} frame={10} shadow />}</g>);

// =================================================== ASSET REGISTRY
export type Asset = {id: string; w: number; h: number; folder: string; file: string; el: () => React.ReactElement; safe?: {x: number; y: number; w: number; h: number; label: string}[]};
export const ASSETS: Asset[] = [];
export const KitCtx = C;
const add = (id: string, w: number, h: number, folder: string, file: string, el: () => React.ReactElement, safe?: Asset['safe']) => ASSETS.push({id, w, h, folder, file, el: () => <C.Provider value={{id, w, h}}>{el()}</C.Provider>, safe});
const Wrap = ({children}: any) => (<AbsoluteFill style={{background: BG}}><Fonts />{children}</AbsoluteFill>);

// ---------- YOUTUBE BANNERS 2560x1440, safe 1546x423 centred
const SAFE_YT = {x: (2560 - 1546) / 2, y: (1440 - 423) / 2, w: 1546, h: 423, label: 'YouTube all-device safe area 1546×423'};
const BanLock = ({cx = 1280, cy = 720, sub = 'ANIMATED ANTHOLOGY', tag = 'EPISODE 1 · THE MUSEUM OF UNLIVED LIVES'}: any) => (<g>
  <Mark x={cx - 470} y={cy - 40} s={1.15} />
  <Txt x={cx - 330} y={cy + 10} t="NULL" size={190} ls={0.2} maxW={700} />
  <Txt x={cx - 326} y={cy + 76} t={sub} size={40} ls={0.3} fill={CY} maxW={760} />
  <Txt x={cx - 326} y={cy + 134} t={tag} size={30} ls={0.16} fill="#aab3c5" maxW={1000} /></g>);
const Strip = ({k, side, w, h, o}: any) => (<div style={{position: 'absolute', top: 0, [side]: 0, width: w, height: h, overflow: 'hidden', WebkitMaskImage: `linear-gradient(to ${side === 'left' ? 'right' : 'left'}, #000 50%, transparent 100%)`}}><Fr k={k} w={w} h={h} fx={o?.fx} fy={o?.fy} z={o?.z} /></div>);
const BanTwo = (kL: string, oL: any, kR: string, oR: any, sub: string, tag: string) => () => (<Wrap><svg width={2560} height={1440} style={{position: 'absolute'}}><defs><radialGradient id="bb" cx="0.5" cy="0.5" r="0.7"><stop offset="0" stopColor="#10192a" /><stop offset="1" stopColor="#05070b" /></radialGradient></defs><rect width={2560} height={1440} fill="url(#bb)" /></svg>
  <Strip k={kL} side="left" w={900} h={1440} o={oL} /><Strip k={kR} side="right" w={900} h={1440} o={oR} /><svg width={2560} height={1440} style={{position: 'absolute'}}><BanLock cx={1280 + 100} sub={sub} tag={tag} /></svg></Wrap>);
add('YT-banner-1', 2560, 1440, 'YOUTUBE_BANNERS', 'youtube_banner_1_NULL_and_VOID', BanTwo('door', {fx: 850, fy: 560, z: 1.4}, 'hat', {fx: 1370, fy: 640, z: 1.35}, 'ANIMATED ANTHOLOGY', 'EPISODE 1 · THE MUSEUM OF UNLIVED LIVES'), [SAFE_YT]);
add('YT-banner-2', 2560, 1440, 'YOUTUBE_BANNERS', 'youtube_banner_2_EVA_and_astronaut', BanTwo('bench', {fx: 700, fy: 800, z: 1.6}, 'astro', {fx: 1290, fy: 560, z: 1.35}, 'ORIGINAL ADULT ANIMATION', 'TOUCH NOTHING YOU ARE NOT PREPARED TO LIVE.'), [SAFE_YT]);
add('YT-banner-3', 2560, 1440, 'YOUTUBE_BANNERS', 'youtube_banner_3_crowd_and_mirror', BanTwo('smiles', {fx: 960, fy: 540, z: 1.2}, 'mirror', {fx: 1150, fy: 560, z: 1.5}, 'ONE SLASH. ONE QUESTION.', 'EPISODE 1 · THE MUSEUM OF UNLIVED LIVES'), [SAFE_YT]);

// ---------- YOUTUBE AVATARS 800 (content kept inside the 560 px circle of the round crop)
const Av = (who: string, w = 800) => () => (<Wrap><svg width={w} height={w} viewBox="0 0 1080 1080"><rect width={1080} height={1080} fill={BG} />
  {who === 'symbol' && <g><circle cx={540} cy={540} r={330} fill="rgba(160,200,235,0.10)" style={{filter: 'blur(50px)'}} /><Mark x={540} y={540} s={3.3} /></g>}
  {who !== 'symbol' && <CharHead who={who} cx={540} cy={540} r={470} />}</svg></Wrap>);
add('YT-avatar-1', 800, 800, 'YOUTUBE_AVATARS', 'youtube_avatar_1_symbol', Av('symbol'));
add('YT-avatar-2', 800, 800, 'YOUTUBE_AVATARS', 'youtube_avatar_2_NULL', Av('null'));
add('YT-avatar-3', 800, 800, 'YOUTUBE_AVATARS', 'youtube_avatar_3_EVA', Av('eva'));
add('YT-avatar-4', 800, 800, 'YOUTUBE_AVATARS', 'youtube_avatar_4_VOID_bonus', Av('void'));

// ---------- EPISODE THUMBNAILS 1280x720 (<= 4 words per line, huge type for phone screens)
const Thumb = (k: string, l1: string, l2: string, col = INK, sub = 'THE MUSEUM OF UNLIVED LIVES', side: 'left' | 'right' = 'left', over?: Partial<Pick>) => () => (<Wrap>
  <Fr k={k} w={1280} h={720} fx={over?.fx} fy={over?.fy} z={over?.z} /><Scrim w={1280} h={720} dir={side === 'left' ? 'left' : 'left'} a={0.85} />
  <svg width={1280} height={720} style={{position: 'absolute'}}><g><Txt x={56} y={318} t={l1} size={104} ls={0.015} fill={col} stroke={12} maxW={680} /><Txt x={56} y={428} t={l2} size={104} ls={0.015} fill={col} stroke={12} maxW={680} />
    <Txt x={60} y={492} t={sub} size={26} ls={0.2} fill={CY} maxW={700} /></g><Mark x={92} y={84} s={0.5} /></svg></Wrap>);
add('Thumb-ep1-a', 1280, 720, 'EPISODE_THUMBNAILS', 'thumbnail_1_museum', Thumb('lobby', 'THE MUSEUM OF', 'UNLIVED LIVES', INK, 'NULL · EPISODE 1', 'left', {fx: 700, fy: 600, z: 1.35}));
add('Thumb-ep1-b', 1280, 720, 'EPISODE_THUMBNAILS', 'thumbnail_2_every_life', Thumb('trio', 'EVERY LIFE', 'YOU NEVER LIVED', EVAC, 'THE MUSEUM OF UNLIVED LIVES', 'left', {fx: 1250, fy: 600, z: 1.3}));
add('Thumb-ep1-c', 1280, 720, 'EPISODE_THUMBNAILS', 'thumbnail_3_funeral', Thumb('astro', 'ONE FUNERAL.', '1.3 SECONDS LATE.', '#CFE3F2', 'THE MUSEUM OF UNLIVED LIVES', 'left', {fx: 1150, fy: 560, z: 1.4}));
add('Thumb-ep1-d', 1280, 720, 'EPISODE_THUMBNAILS', 'thumbnail_4_mirror', Thumb('mirror', '“YOU BROUGHT', 'ME HERE.”', EVAC, 'NULL · EPISODE 1', 'left', {fx: 1150, fy: 560, z: 1.35}));
add('Thumb-ep1-e', 1280, 720, 'EPISODE_THUMBNAILS', 'thumbnail_5_void', Thumb('hat', 'WHAT IS', 'VOID?', VOIDC, 'THE MUSEUM OF UNLIVED LIVES', 'left', {fx: 1300, fy: 640, z: 1.45}));
add('Thumb-template', 1280, 720, 'EPISODE_THUMBNAILS', 'TEMPLATE_future_episode_thumbnail', () => <Wrap><svg width={1280} height={720}><defs><radialGradient id="tpl" cx="0.72" cy="0.4" r="0.8"><stop offset="0" stopColor="#1b2b44" /><stop offset="1" stopColor="#05070b" /></radialGradient></defs><rect width={1280} height={720} fill="url(#tpl)" />
  <polygon points="760,0 1000,0 1240,720 560,720" fill="rgba(170,210,255,0.07)" /><g transform="translate(930,690) scale(1.5)"><Null p={{...NULL_BASE, slash: 30}} frame={10} /></g>
  <Txt x={56} y={318} t="EPISODE TITLE" size={104} ls={0.015} maxW={640} /><Txt x={56} y={428} t="LINE TWO" size={104} ls={0.015} maxW={640} /><Txt x={60} y={492} t="NULL · EPISODE N" size={26} ls={0.2} fill={CY} maxW={640} /><Mark x={1196} y={80} s={0.6} />
  <rect x={40} y={40} width={1200} height={640} fill="none" stroke="rgba(136,192,208,0.45)" strokeWidth={2} strokeDasharray="14 10" /><Txt x={64} y={612} t="TEMPLATE · max 2 lines × 16 characters · keep text left of x = 700" size={20} ls={0.04} fill={MUT} weight={400} /></svg></Wrap>);
// ---------- playlist covers 1280x720
const PL = (k: string, title: string, sub: string, col = INK, o?: Partial<Pick>) => () => (<Wrap><Fr k={k} w={1280} h={720} fx={o?.fx} fy={o?.fy} z={o?.z} /><Scrim w={1280} h={720} dir="bottom" a={0.9} /><Vig w={1280} h={720} />
  <svg width={1280} height={720} style={{position: 'absolute'}}><rect x={56} y={470} width={8} height={170} fill={col} /><Txt x={92} y={555} t={title} size={104} ls={0.03} fill={col} stroke={10} maxW={1100} /><Txt x={96} y={612} t={sub} size={30} ls={0.2} fill={CY} maxW={1000} /><Mark x={1190} y={84} s={0.6} /></svg></Wrap>);
add('Playlist-1', 1280, 720, 'EPISODE_THUMBNAILS', 'playlist_cover_1_full_episodes', PL('gallery', 'FULL EPISODES', 'NULL · ANIMATED ANTHOLOGY'));
add('Playlist-2', 1280, 720, 'EPISODE_THUMBNAILS', 'playlist_cover_2_shorts', PL('mirror', 'SHORTS', 'ONE SCENE · ONE QUESTION', EVAC, {fx: 1150, z: 1.3}));
add('Playlist-3', 1280, 720, 'EPISODE_THUMBNAILS', 'playlist_cover_3_characters', PL('lobby', 'CHARACTERS', 'NULL · EVA · VOID', INK, {fx: 800, z: 1.3}));

// ---------- SHORTS / vertical covers 1080x1920 (UI-safe: text between y 300 and 1400)
const FitFr = ({k, w, h, top, o, hF = 1060}: any) => { const p = PK[k]; return (<><div style={{position: 'absolute', inset: 0, filter: 'blur(44px) brightness(0.5)'}}><Fr k={k} w={w} h={h} /></div><div style={{position: 'absolute', left: 0, top, width: w, height: hF, overflow: 'hidden', boxShadow: '0 0 90px rgba(0,0,0,0.7)'}}><Framed gf={F(p.sh, p.t)} w={w} h={hF} fx={o?.fx ?? p.fx ?? 960} fy={o?.fy ?? p.fy ?? 540} zoom={o?.zf ?? 1} /></div></>); };
const Cover = (k: string, title: string[], hook: string, col = INK, o?: any) => () => (<Wrap><FitFr k={k} w={1080} h={1920} top={250} o={o} /><svg width={1080} height={1920} style={{position: 'absolute'}}><defs><linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="rgba(2,4,8,0)" /><stop offset="1" stopColor="rgba(2,4,8,0.9)" /></linearGradient></defs><rect y={850} width={1080} height={460} fill="url(#cg)" /></svg>
  <svg width={1080} height={1920} style={{position: 'absolute'}}><Bug x={80} y={110} s={1.1} /><Txt x={130} y={122} t="NULL · EP 1" size={30} ls={0.25} maxW={500} />
    <Txt x={540} y={1095} t={hook} size={34} ls={0.22} fill={CY} anchor="middle" maxW={900} />
    {title.map((l, i) => <Txt key={i} x={540} y={1185 + i * 100} t={l} size={96} ls={0.01} fill={col} anchor="middle" stroke={12} maxW={940} />)}</svg></Wrap>);
export const SHORTS: [string, string, string[], string, string, any?][] = [
  ['1', 'notes_door', ['THE NOTES', 'BECOME A DOOR'], 'WHO KEEPS THE LIVES I DON’T USE?', 'door', {fx: 960, zf: 1.0}],
  ['2', 'ticket_zero', ['TICKET', 'NUMBER ZERO'], 'ONE EXCHANGE PER VISIT.', 'coat', {fx: 1100, zf: 1.0}],
  ['3', 'plaque_edit', ['THEY KEEP', 'PUTTING IT BACK'], 'RULE ONE.', 'bench', {fx: 900, zf: 1.1}],
  ['4', 'delay_funeral', ['A FUNERAL,', '1.3 SECONDS LATE'], 'COST: ELEVEN BIRTHDAYS.', 'astro', {fx: 1100, zf: 1.0}],
  ['5', 'prodigy_correction', ['THE MUSEUM', 'FACT-CHECKS YOU'], 'IT FACT-CHECKS YOU?', 'tail', {fx: 1000, zf: 1.0}],
  ['6', 'look_at_their_eyes', ['LOOK AT', 'THEIR EYES'], 'EVERYONE LOVES HIM.', 'smiles', {fx: 960, zf: 1.0}],
  ['7', 'phone_call_life', ['THAT’S NOT A LIFE.', 'THAT’S A PHONE CALL.'], 'MARCH 14, 2019.', 'corr', {fx: 960, zf: 1.0}],
  ['8', 'you_brought_you', ['YOU BROUGHT', 'YOU HERE'], 'THE PART THAT WANTED TEN MORE SECONDS.', 'mirror', {fx: 1100, zf: 1.1}],
];
SHORTS.forEach(([n, f, t, h, k, o]) => add('Short-cover-' + n, 1080, 1920, 'SHORTS_COVERS', `short_cover_${n}_${f}`, Cover(k, t, h, INK, o),
  [{x: 0, y: 250, w: 1080, h: 1150, label: 'Shorts UI-safe zone (top 250 / bottom 520 free of text)'}]));
add('Vertical-template', 1080, 1920, 'SHORTS_COVERS', 'TEMPLATE_vertical_cover', () => <Wrap><svg width={1080} height={1920}><defs><radialGradient id="vt2" cx="0.5" cy="0.4" r="0.8"><stop offset="0" stopColor="#1b2b44" /><stop offset="1" stopColor="#05070b" /></radialGradient></defs><rect width={1080} height={1920} fill="url(#vt2)" /><polygon points="400,0 680,0 960,1500 120,1500" fill="rgba(170,210,255,0.06)" />
  <g transform="translate(540,1000) scale(2.2)"><Null p={{...NULL_BASE, slash: 30}} frame={10} /></g><Bug x={80} y={110} s={1.1} /><Txt x={130} y={122} t="NULL · EP N" size={30} ls={0.25} />
  <Txt x={540} y={1070} t="HOOK QUESTION IN CAPS" size={34} ls={0.22} fill={CY} anchor="middle" maxW={900} /><Txt x={540} y={1180} t="TITLE LINE ONE" size={96} anchor="middle" maxW={940} /><Txt x={540} y={1284} t="TITLE LINE TWO" size={96} anchor="middle" maxW={940} /></svg></Wrap>,
  [{x: 0, y: 250, w: 1080, h: 1150, label: 'UI-safe zone'}]);

// ---------- INSTAGRAM 1080x1350
const IGF = (p: {k: string; l: string[]; sub?: string; col?: string; o?: Partial<Pick>; badge?: string; scrim?: 'bottom' | 'left'}) => () => (<Wrap><Fr k={p.k} w={1080} h={1350} fx={p.o?.fx} fy={p.o?.fy} z={p.o?.z} /><Scrim w={1080} h={1350} dir="bottom" a={0.92} /><Scrim w={1080} h={1350} dir="top" a={0.5} />
  <svg width={1080} height={1350} style={{position: 'absolute'}}><Bug x={80} y={96} s={1.1} /><Txt x={130} y={108} t={p.badge ?? 'NULL · EPISODE 1'} size={28} ls={0.25} maxW={700} />
    {p.l.map((l, i) => <Txt key={i} x={80} y={1020 + i * 100} t={l} size={92} ls={0.01} fill={p.col ?? INK} stroke={10} maxW={920} />)}
    {p.sub && <Txt x={84} y={1020 + p.l.length * 100 + 14} t={p.sub} size={30} ls={0.06} fill="#c8d0de" weight={400} maxW={920} />}</svg></Wrap>);
add('IG-post-1', 1080, 1350, 'INSTAGRAM', 'ig_post_1_meet_NULL', IGF({k: 'door', l: ['MEET NULL.'], sub: 'The Observer. No face. One slash that tells the truth.', o: {fx: 900, fy: 640, z: 1.15}}));
add('IG-post-2', 1080, 1350, 'INSTAGRAM', 'ig_post_2_meet_EVA', IGF({k: 'bench', l: ['MEET EVA.'], sub: 'The Red Pen. Knows the rules. Corrects what she must.', col: EVAC, o: {fx: 700, fy: 820, z: 1.6}, badge: 'NULL · THE RED PEN'}));
add('IG-post-3', 1080, 1350, 'INSTAGRAM', 'ig_post_3_VOID', IGF({k: 'hat', l: ['WHAT IS VOID?'], sub: 'It looks like exactly what you wanted.', col: VOIDC, o: {fx: 1250, fy: 700, z: 1.2}, badge: 'NULL · THE MYSTERY'}));
add('IG-post-4', 1080, 1350, 'INSTAGRAM', 'ig_post_4_poster', () => <Wrap><Fr k="lobby" w={1080} h={1350} fx={950} fy={780} z={1.3} /><Scrim w={1080} h={1350} dir="bottom" a={0.95} /><Scrim w={1080} h={1350} dir="top" a={0.7} /><svg width={1080} height={1350} style={{position: 'absolute'}}>
  <Txt x={540} y={150} t="TOUCH NOTHING YOU ARE NOT PREPARED TO LIVE." size={34} ls={0.12} fill={CY} anchor="middle" maxW={900} /><Txt x={540} y={1060} t="NULL" size={190} ls={0.22} anchor="middle" maxW={700} />
  <Txt x={540} y={1150} t="THE MUSEUM OF UNLIVED LIVES" size={44} ls={0.14} anchor="middle" maxW={940} /><Txt x={540} y={1214} t="EPISODE 1 · AN ORIGINAL ANIMATED ANTHOLOGY" size={24} ls={0.2} fill={MUT} anchor="middle" maxW={940} /></svg></Wrap>);
add('IG-post-5', 1080, 1350, 'INSTAGRAM', 'ig_post_5_question', () => <Wrap><Fr k="notes" w={1080} h={1350} fx={960} fy={420} z={1.5} /><Scrim w={1080} h={1350} dir="center" a={0.88} /><svg width={1080} height={1350} style={{position: 'absolute'}}><Bug x={80} y={96} s={1.1} /><Txt x={130} y={108} t="NULL · A QUESTION" size={28} ls={0.25} maxW={700} />
  {['WHO KEEPS', 'THE LIVES', 'YOU DON’T USE?'].map((l, i) => <Txt key={i} x={540} y={400 + i * 120} t={l} size={110} ls={0.01} anchor="middle" stroke={12} maxW={940} />)}<Txt x={540} y={1250} t="TELL US BELOW." size={32} ls={0.3} fill={CY} anchor="middle" maxW={900} /></svg></Wrap>);
add('IG-post-6', 1080, 1350, 'INSTAGRAM', 'ig_post_6_museum', IGF({k: 'gallery', l: ['THE MUSEUM OF', 'UNLIVED LIVES'], sub: 'Every exhibit is a life someone chose not to live.', o: {fx: 960, fy: 600, z: 1.55}, badge: 'NULL · THE PLACE'}));
add('IG-post-7', 1080, 1350, 'INSTAGRAM', 'ig_post_7_quote', () => <Wrap><div style={{position: 'absolute', inset: 0, filter: 'blur(16px) brightness(0.5)'}}><Fr k="note" w={1080} h={1350} fx={960} fy={540} z={1.6} /></div><svg width={1080} height={1350} style={{position: 'absolute'}}><rect width={1080} height={1350} fill="rgba(5,7,12,0.35)" /><Txt x={90} y={330} t="“" size={260} fill={AMB} op={0.7} />
  {['We are not the choices we make.', 'We are the ones we come back to.'].map((l, i) => <Txt key={i} x={90} y={560 + i * 108} t={l} size={64} ls={0} weight={700} maxW={900} stroke={8} />)}
  <rect x={90} y={880} width={160} height={4} fill={AMB} /><Txt x={90} y={950} t="— THE NOTE" size={32} ls={0.3} fill={AMB} /><Mark x={960} y={1230} s={0.45} /><Txt x={90} y={1250} t="NULL · THE MUSEUM OF UNLIVED LIVES" size={22} ls={0.2} fill={MUT} maxW={760} /></svg></Wrap>);
const CAR = (n: number) => { const all: [string, string[], string, string][] = [
  ['gallery', ['FIVE LIVES.', 'FIVE PRICES.'], 'Swipe to read the placards →', 'NULL · ALTERNATIVE LIVES'], ['plA', ['THE ASTRONAUT'], 'Cost: eleven birthdays.', '1 / 5'], ['plB', ['THE PRODIGY'], 'Every evening for thirty-one years.', '2 / 5'],
  ['plC', ['THE BELOVED'], 'No one has told him the truth since 2011.', '3 / 5'], ['plD', ['THE MAN WHO', 'ANSWERED'], 'Cost: none recorded.', '4 / 5'], ['gallery', ['WHICH ONE', 'WOULD YOU LIFT?'], 'Touch nothing you are not prepared to live.', 'NULL · EPISODE 1']]; const p = all[n];
  const ins = n >= 1 && n <= 4;
  return () => (<Wrap>{ins ? <><FitFr k={p[0]} w={1080} h={1350} top={300} hF={608} o={{fx: 960, fy: 540}} /><Scrim w={1080} h={1350} dir="bottom" a={0.5} /></> : <><Fr k={p[0]} w={1080} h={1350} fx={960} fy={620} z={1.5} /><Scrim w={1080} h={1350} dir="bottom" a={0.93} /><Scrim w={1080} h={1350} dir="top" a={0.5} /></>}
    <svg width={1080} height={1350} style={{position: 'absolute'}}>{ins ? <>
      <Txt x={540} y={1110} t={p[1].join(' ')} size={64} anchor="middle" stroke={10} maxW={920} /><Txt x={540} y={1180} t={p[2]} size={30} ls={0.04} fill="#c8d0de" weight={400} anchor="middle" maxW={920} /><Txt x={1000} y={96} t={p[3]} size={28} ls={0.2} anchor="end" fill={CY} /><Bug x={80} y={96} s={1.1} /></> : <>
      <Bug x={80} y={96} s={1.1} /><Txt x={130} y={108} t={p[3]} size={28} ls={0.25} maxW={700} />{p[1].map((l, i) => <Txt key={i} x={80} y={960 + i * 104} t={l} size={96} ls={0.01} stroke={10} maxW={920} />)}<Txt x={84} y={960 + p[1].length * 104 + 10} t={p[2]} size={30} ls={0.05} fill="#c8d0de" weight={400} maxW={920} /></>}</svg></Wrap>); };
for (let i = 0; i < 6; i++) add('IG-post-8-' + (i + 1), 1080, 1350, 'INSTAGRAM', `ig_post_8_carousel_slide_${i + 1}`, CAR(i));
add('IG-post-9', 1080, 1350, 'INSTAGRAM', 'ig_post_9_watch_now', () => <Wrap><Fr k="trio" w={1080} h={1350} fx={1150} fy={640} z={1.4} /><Scrim w={1080} h={1350} dir="bottom" a={0.95} /><Scrim w={1080} h={1350} dir="top" a={0.5} /><svg width={1080} height={1350} style={{position: 'absolute'}}>
  <Bug x={80} y={96} s={1.1} /><Txt x={130} y={108} t="NULL · NOW STREAMING" size={28} ls={0.25} maxW={700} /><Txt x={80} y={900} t="EPISODE 1" size={34} ls={0.3} fill={CY} /><Txt x={80} y={1000} t="THE MUSEUM" size={104} ls={0.01} stroke={10} maxW={920} /><Txt x={80} y={1104} t="OF UNLIVED LIVES" size={104} ls={0.01} stroke={10} maxW={920} />
  <rect x={80} y={1160} width={470} height={86} rx={43} fill={INK} /><Txt x={315} y={1216} t="WATCH · 11 MIN" size={32} ls={0.14} fill={BG} anchor="middle" maxW={400} /><Txt x={590} y={1214} t="LINK IN BIO" size={26} ls={0.22} fill="#c8d0de" maxW={380} /></svg></Wrap>);
// highlights 1080x1920: icon disc diameter 640 in centre (IG crops to a circle ~ 1080 wide, content must live in the centre 640 px)
const HL = (who: string) => () => (<Wrap><svg width={1080} height={1920}><rect width={1080} height={1920} fill={BG} />
  {who === 'episode' && <g><circle cx={540} cy={960} r={320} fill="rgba(160,200,235,0.08)" /><Mark x={540} y={960} s={3.0} /></g>}
  {(who === 'null' || who === 'eva' || who === 'void') && <CharHead who={who} cx={540} cy={960} r={330} />}
  {who === 'quotes' && <g><circle cx={540} cy={960} r={320} fill="#1a1710" /><Txt x={540} y={1130} t="“" size={560} fill={AMB} anchor="middle" /></g>}</svg></Wrap>);
['episode', 'null', 'eva', 'void', 'quotes'].forEach((w, i) => add('IG-highlight-' + w, 1080, 1920, 'INSTAGRAM', `ig_highlight_${i + 1}_${w.toUpperCase()}`, HL(w), [{x: 220, y: 640, w: 640, h: 640, label: 'Highlight circle safe zone'}]));
// stories templates
const ST = (kind: string) => () => (<Wrap>{kind === 'watch' && <><Fr k="gallery" w={1080} h={1920} fx={960} fy={560} z={1.0} /><Scrim w={1080} h={1920} dir="bottom" a={0.95} /><Scrim w={1080} h={1920} dir="top" a={0.7} /></>}
  {kind === 'quote' && <svg width={1080} height={1920}><defs><radialGradient id="sq" cx="0.5" cy="0.45" r="0.8"><stop offset="0" stopColor="#1b2b44" /><stop offset="1" stopColor="#05070b" /></radialGradient></defs><rect width={1080} height={1920} fill="url(#sq)" /></svg>}
  {kind === 'poll' && <><Fr k="smiles" w={1080} h={1920} fx={960} fy={540} z={1.3} /><Scrim w={1080} h={1920} dir="center" a={0.7} /><Scrim w={1080} h={1920} dir="bottom" a={0.8} /></>}
  <svg width={1080} height={1920} style={{position: 'absolute'}}><Bug x={90} y={300} s={1.1} /><Txt x={140} y={312} t="NULL" size={34} ls={0.3} />
    {kind === 'watch' && <><Txt x={540} y={1210} t="NEW EPISODE" size={34} ls={0.3} fill={CY} anchor="middle" /><Txt x={540} y={1330} t="THE MUSEUM" size={110} anchor="middle" stroke={10} maxW={940} /><Txt x={540} y={1440} t="OF UNLIVED LIVES" size={110} anchor="middle" stroke={10} maxW={940} /><rect x={310} y={1500} width={460} height={20} rx={10} fill="rgba(255,255,255,0.0)" /></>}
    {kind === 'quote' && <><Txt x={540} y={760} t="“" size={300} fill={AMB} anchor="middle" op={0.8} />{['WE ARE NOT THE', 'CHOICES WE MAKE.'].map((l, i) => <Txt key={i} x={540} y={940 + i * 100} t={l} size={86} anchor="middle" maxW={900} />)}<Txt x={540} y={1180} t="QUOTE TEXT GOES HERE" size={30} ls={0.3} fill={MUT} anchor="middle" /></>}
    {kind === 'poll' && <><Txt x={540} y={1080} t="WOULD YOU LIFT" size={96} anchor="middle" stroke={10} maxW={940} /><Txt x={540} y={1190} t="THE FLAP?" size={96} anchor="middle" stroke={10} maxW={940} /><rect x={190} y={1280} width={700} height={150} rx={30} fill="rgba(236,239,244,0.12)" stroke="rgba(236,239,244,0.5)" strokeWidth={3} strokeDasharray="14 10" /><Txt x={540} y={1370} t="POLL STICKER AREA" size={28} ls={0.25} fill={MUT} anchor="middle" /></>}
  </svg></Wrap>);
['watch', 'quote', 'poll'].forEach((k, i) => add('IG-story-' + k, 1080, 1920, 'INSTAGRAM', `ig_story_template_${i + 1}_${k}`, ST(k), [{x: 0, y: 250, w: 1080, h: 1330, label: 'Stories safe zone (top 250 / bottom 340 clear)'}]));

// ---------- TIKTOK
add('TT-avatar-1', 1080, 1080, 'TIKTOK', 'tiktok_avatar_1_symbol', () => <Wrap><svg width={1080} height={1080}><rect width={1080} height={1080} fill={BG} /><circle cx={540} cy={540} r={330} fill="rgba(160,200,235,0.10)" style={{filter: 'blur(50px)'}} /><Mark x={540} y={540} s={3.3} /></svg></Wrap>);
add('TT-avatar-2', 1080, 1080, 'TIKTOK', 'tiktok_avatar_2_NULL', () => <Wrap><svg width={1080} height={1080}><rect width={1080} height={1080} fill={BG} /><CharHead who="null" cx={540} cy={540} r={470} /></svg></Wrap>);
const TTC = (k: string, t: string[], hook: string, o?: any) => () => (<Wrap><FitFr k={k} w={1080} h={1920} top={250} o={o} /><svg width={1080} height={1920} style={{position: 'absolute'}}><defs><linearGradient id="tg2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="rgba(2,4,8,0)" /><stop offset="1" stopColor="rgba(2,4,8,0.9)" /></linearGradient></defs><rect y={850} width={1080} height={460} fill="url(#tg2)" />
  <Bug x={80} y={200} s={1.1} /><Txt x={130} y={212} t="NULL · EP 1" size={30} ls={0.25} /><Txt x={60} y={1085} t={hook} size={32} ls={0.2} fill={CY} maxW={830} />{t.map((l, i) => <Txt key={i} x={60} y={1180 + i * 96} t={l} size={86} ls={0.01} stroke={12} maxW={830} />)}</svg></Wrap>);
add('TT-cover-1', 1080, 1920, 'TIKTOK', 'tiktok_cover_1_template', TTC('door', ['TITLE LINE', 'TWO LINES MAX'], 'HOOK IN CAPS', {fx: 960}), [{x: 50, y: 130, w: 850, h: 1310, label: 'TikTok UI-safe (right 130 / bottom 480 clear)'}]);
add('TT-cover-2', 1080, 1920, 'TIKTOK', 'tiktok_cover_2_funeral', TTC('astro', ['A FUNERAL,', '1.3 SECONDS LATE'], 'COST: ELEVEN BIRTHDAYS.', {fx: 1100}), [{x: 50, y: 130, w: 850, h: 1310, label: 'TikTok UI-safe'}]);
add('TT-cover-3', 1080, 1920, 'TIKTOK', 'tiktok_cover_3_eyes', TTC('smiles', ['LOOK AT', 'THEIR EYES'], 'EVERYONE LOVES HIM.', {fx: 960}), [{x: 50, y: 130, w: 850, h: 1310, label: 'TikTok UI-safe'}]);

// ---------- FACEBOOK
add('FB-avatar-1', 1080, 1080, 'FACEBOOK', 'facebook_avatar_1_symbol', () => <Wrap><svg width={1080} height={1080}><rect width={1080} height={1080} fill={BG} /><circle cx={540} cy={540} r={330} fill="rgba(160,200,235,0.10)" style={{filter: 'blur(50px)'}} /><Mark x={540} y={540} s={3.3} /></svg></Wrap>);
add('FB-avatar-2', 1080, 1080, 'FACEBOOK', 'facebook_avatar_2_NULL', () => <Wrap><svg width={1080} height={1080}><rect width={1080} height={1080} fill={BG} /><CharHead who="null" cx={540} cy={540} r={470} /></svg></Wrap>);
const FBS = {x: (1640 - 1110) / 2, y: 40, w: 1110, h: 544, label: 'Facebook mobile-safe area (centre 1110×544)'};
const FStrip = ({k, side, o}: any) => (<div style={{position: 'absolute', top: 0, [side]: 0, width: 560, height: 624, overflow: 'hidden', WebkitMaskImage: `linear-gradient(to ${side === 'left' ? 'right' : 'left'}, #000 50%, transparent 100%)`}}><Fr k={k} w={560} h={624} fx={o?.fx} fy={o?.fy} z={o?.z} /></div>);
const FBB = (kL: string, oL: any, kR: string, oR: any, sub: string) => () => (<Wrap><svg width={1640} height={624} style={{position: 'absolute'}}><defs><radialGradient id="fb" cx="0.5" cy="0.5" r="0.7"><stop offset="0" stopColor="#10192a" /><stop offset="1" stopColor="#05070b" /></radialGradient></defs><rect width={1640} height={624} fill="url(#fb)" /></svg>
  <FStrip k={kL} side="left" o={oL} /><FStrip k={kR} side="right" o={oR} /><svg width={1640} height={624} style={{position: 'absolute'}}><Mark x={600} y={290} s={0.95} /><Txt x={700} y={330} t="NULL" size={150} ls={0.2} maxW={380} /><Txt x={704} y={382} t={sub} size={26} ls={0.26} fill={CY} maxW={390} /><Txt x={704} y={426} t="EPISODE 1 · THE MUSEUM OF UNLIVED LIVES" size={17} ls={0.1} fill="#aab3c5" maxW={390} /></svg></Wrap>);
add('FB-banner-1', 1640, 624, 'FACEBOOK', 'facebook_banner_1_museum', FBB('door', {fx: 850, fy: 560, z: 1.2}, 'hat', {fx: 1370, fy: 640, z: 1.2}, 'ANIMATED ANTHOLOGY'), [FBS]);
add('FB-banner-2', 1640, 624, 'FACEBOOK', 'facebook_banner_2_null', FBB('bench', {fx: 700, fy: 800, z: 1.3}, 'astro', {fx: 1290, fy: 560, z: 1.15}, 'ORIGINAL ANIMATED SERIES'), [FBS]);
add('FB-link-preview', 1200, 630, 'FACEBOOK', 'facebook_post_template_link_preview', () => <Wrap><Fr k="gallery" w={1200} h={630} fx={960} fy={560} z={1.2} /><Scrim w={1200} h={630} dir="left" a={0.9} /><svg width={1200} height={630} style={{position: 'absolute'}}><Mark x={1110} y={80} s={0.55} /><Txt x={60} y={290} t="THE MUSEUM" size={96} stroke={10} maxW={700} /><Txt x={60} y={392} t="OF UNLIVED LIVES" size={96} stroke={10} maxW={700} /><Txt x={64} y={456} t="NULL · EPISODE 1" size={26} ls={0.25} fill={CY} /></svg></Wrap>);

// ---------- profile mock-ups (for fast approval of the overall look) 1600x900
const Mock = (plat: string) => () => { const circ = (cx: number, cy: number, r: number, who: string) => <CharHead who={who} cx={cx} cy={cy} r={r} />;
  return (<Wrap><svg width={1600} height={900}><rect width={1600} height={900} fill="#10131a" />
    <rect x={0} y={0} width={1600} height={plat === 'instagram' || plat === 'tiktok' ? 0 : 300} fill="#161b26" />
    {plat === 'youtube' && <><foreignObject x={0} y={0} width={1600} height={300}><div style={{width: 1600, height: 300, position: 'relative', overflow: 'hidden'}}><div style={{position: 'absolute', left: 0, top: -394, width: 1600, height: 900}}><Fr k="gallery" w={1600} h={900} z={1.0} /></div></div></foreignObject><rect y={0} width={1600} height={300} fill="rgba(0,0,0,0.45)" /><Txt x={800} y={170} t="NULL" size={120} ls={0.2} anchor="middle" /><Txt x={800} y={222} t="ANIMATED ANTHOLOGY" size={26} ls={0.3} fill={CY} anchor="middle" />{circ(190, 410, 90, 'null')}<Txt x={320} y={400} t="NULL · Animated Anthology" size={44} ls={0} weight={700} fill={INK} /><Txt x={320} y={450} t="@NULLanthology · Original adult animation · 1 episode · 8 Shorts" size={24} ls={0} weight={400} fill={MUT} /><rect x={320} y={480} width={170} height={52} rx={26} fill={INK} /><Txt x={405} y={515} t="SUBSCRIBE" size={22} ls={0.08} fill={BG} anchor="middle" /></>}
    {plat === 'facebook' && <><foreignObject x={0} y={0} width={1600} height={300}><div style={{width: 1600, height: 300, position: 'relative', overflow: 'hidden'}}><div style={{position: 'absolute', left: -20, top: -150, width: 1640, height: 624}}><Fr k="door" w={1640} h={624} z={1.4} /></div></div></foreignObject><rect y={0} width={1600} height={300} fill="rgba(0,0,0,0.5)" /><Mark x={640} y={150} s={0.8} /><Txt x={730} y={185} t="NULL" size={120} ls={0.2} /><Txt x={160} y={420} t="" size={1} />{circ(210, 330, 120, 'null')}<Txt x={370} y={410} t="NULL · Animated Anthology" size={46} ls={0} fill={INK} /><Txt x={370} y={456} t="Original animated fiction · Episode 1 is out now" size={24} ls={0} weight={400} fill={MUT} /></>}
    {plat === 'instagram' && <>{circ(210, 190, 110, 'null')}<Txt x={380} y={150} t="null.anthology" size={44} ls={0} fill={INK} /><Txt x={380} y={205} t="9 posts   ·   original animated anthology" size={26} ls={0} weight={400} fill={MUT} /><Txt x={380} y={255} t="Episode 1: The Museum of Unlived Lives ↓" size={26} ls={0} weight={400} fill={CY} />{[0, 1, 2, 3, 4].map((i) => <g key={i}><circle cx={110 + i * 150} cy={380} r={52} fill="#0b0d12" stroke="#2a3040" strokeWidth={3} /><Mark x={110 + i * 150} y={380} s={0.3} /></g>)}</>}
    {plat === 'tiktok' && <>{circ(800, 150, 100, 'null')}<Txt x={800} y={300} t="@null.anthology" size={40} ls={0} anchor="middle" /><Txt x={800} y={350} t="Original animated anthology · New scenes weekly" size={26} ls={0} weight={400} fill={MUT} anchor="middle" /><Txt x={800} y={400} t="▶ Watch Episode 1 on YouTube" size={26} ls={0} weight={400} fill={CY} anchor="middle" /></>}
    <Txt x={40} y={870} t={'PROFILE MOCK-UP · ' + plat.toUpperCase() + ' · not final UI'} size={20} ls={0.1} fill="#555d70" weight={400} /></svg></Wrap>); };
['youtube', 'instagram', 'tiktok', 'facebook'].forEach((p) => add('Mock-' + p, 1600, 900, 'BRAND_GUIDELINES', `profile_mockup_${p}`, Mock(p)));

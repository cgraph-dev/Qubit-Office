import {poolBanks} from './sportGeometry';
import {roomSprite} from './roomImpact';
import { cityAppearance as appearanceFromSeed } from './cityAppearance';
import { poolReflections } from './sportLighting';
import { heatDuration, swimAt, raceTime } from './swimHeat';
import { lamp } from '../../art/town/lamp';
import { shopWindow } from './facadeGlass';
import { ambientAt } from '../../world/render/daylight';
import type { GroundSpace } from '../../art/town/surfaces';
import { furnitureSprites } from '../../art';
import { groundFinish, lotFloor } from '../../art/town/surfaces';
import {fountain} from './fountain';
import { finishes } from '../../world/layout/roomStyle';
import { motif } from '../../world/render/districtArt';
import { mulberry32 } from '../../../../shared/hash';
import { settledPaint } from './settledPaint';

import { hen } from './ridgeWildlife';
import { coconut } from './palm';
import { barnWall, feedingRound } from './barn';
import { farmBuildings, farmMarket } from './harvest';
import { lastFerry, wetlands, wetlandAt } from './littoral';
import { volleyball } from './volleyball';
import { pasture, apiary, koi } from './meadowLife';
import { drawCatch } from './fishing';
import { beachAt, beachClock, volleyDuration } from './idle';
import { beachBar, beachLife, beachAction, beachFacilities, beachSignals } from './beach';
import { pixelClip } from '../../art/town/pixel';
import { parkGuestAge, parkSet } from './match';
import { benchLamps, benchRow, gardenPath, gardenSeats, parkBenchPath } from '../../art/town/gardenPaths';
import { speaker } from './conversation';
import { tools } from '../../world/render/drawingTools';
import { bandstand, seat, grounds } from '../../art/town/horticulture';
import { tide } from './waterfront';
import {  paintCharacter, characterSprite, poseFrameDuration, type Pose, type Dir } from '../../art';
import type { AgentInfo } from '../../../../shared/types';
import { streetProp } from './streetProps';
import type { StreetProp } from './streetProps';
import { parkLife, parkRunners } from '../../art/town/greenway';
import { ghostOffset } from './effects';

// One transparent scenery layer per site, kept separate from animated tree
// crowns, residents and the hand-picked carrot. Only three IDs reach here.
const scenery = new Map<string, HTMLCanvasElement>();
function landscape(id: string, onMap: boolean) {
  const key = onMap && id === 'farm' ? 'farm-map' : id;
  const cached = scenery.get(key);
  if (cached) return cached;
  const sprite = document.createElement('canvas');
  sprite.width = 384 * 3;
  sprite.height = 224 * 3;
  const c = sprite.getContext('2d')!;
  c.scale(3, 3);
  const { box: r, oval, stroke } = tools(c);
  const ink = '#393246',
    cream = '#fff0c8';
  const farm = id === 'farm';
  function rail(x: number, y: number, width: number) {
    for (const dy of [-7, -3]) {
      r(x, y + dy, width, 3, '#5b3739');
      r(x, y + dy, width, 1, '#e2af6c');
    }
    for (let i = 0; i <= width; i += 12) {
      r(x + i - 2, y - 11, 5, 12, ink);
      r(x + i - 1, y - 11, 3, 11, '#aa6340');
      r(x + i - 1, y - 11, 3, 2, '#ffdb93');
      r(x + i, y - 7, 1, 1, ink);
    }
  }
  function roses(x: number, y: number, length: number, kind: number) {
    for (let i = 0; i < length; i += 6) {
      const a = x + i,
        b = y + Math.round(Math.sin(i) * 2);
      oval(a, b + 2, 7, 5, '#214c42');
      oval(a, b, 6, 5, '#468738');
      oval(a - 2, b - 2, 4, 3, '#8dc64c');
      const petal = ['#f95575', '#ffac30', '#a576ef'][kind];
      r(a - 1, b - 4, 3, 5, petal);
      r(a - 2, b - 3, 5, 3, petal);
      r(a - 1, b - 3, 2, 1, cream);
      r(a, b - 2, 1, 1, '#ffda56');
    }
  }
  // Leave the central approach and all bench fronts clear.
  for (const x of gardenSeats) seat(c, x, benchRow, 'grove');
  rail(3, 211, 144);
  rail(237, 211, 144);
  for (const x of [6, 64, 126, 236, 295, 352]) roses(x, 211, 28, x % 3);
  if (id !== 'park') {
    const house = farm ? 'hearth' : 'grove';
    const [rim, enamel, gold, light] = finishes[house];
    // Flush enamel roundel where the market walk meets the garden axis.
    for (const [radius, color] of [[17, rim], [16, gold], [14, enamel], [12, rim]] as const)
      oval(192, 148, radius, radius, color);
    c.save();
    c.translate(192, 148);
    c.scale(2, 2);
    motif(c, house, -3.5, -3.5, light);
    c.restore();
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6;
      oval(192 + Math.cos(a) * 13, 148 + Math.sin(a) * 13, 1, 1, gold);
    }
    for (const y of [134, 161]) {
      for (let x = 7; x < 384; x += 16) {
        if (x > 163 && x < 215) continue;
        r(x, y, 4, 2, gold);
      }
    }
    for (const x of [163, 215])
      for (const y of [63, 94, 125, 181, 207]) {
        oval(x, y + 2, 4, 3, '#275e43');
        oval(x, y, 4, 4, '#598f3e');
        oval(x - 1, y - 2, 2, 2, '#aad555');
      }
  }
  if (farm) {
    lotFloor(c,'hearth',250,117,77,16);
    rail(216,127,24);
    rail(370,127,12);
    barnWall(c);
    // Keep both sides of the irrigation furrows inside their timber borders.
    r(15, 41, 135, 84, '#653c2d');
    for (let j = 0; j < 4; j++) {
      r(16, 60 + j * 20, 132, 3, '#553b34');
      r(16, 61 + j * 20, 132, 1, '#be854f');
    }
    for (const x of [10, 151]) {
      r(x, 39, 4, 85, '#584134');
      for (let y = 37; y < 128; y += 14) {
        r(x - 1, y, 6, 9, ink);
        r(x, y, 4, 7, '#a86641');
        r(x, y, 4, 2, '#ffd18a');
      }
    }
    for (let j = 0; j < 4; j++) {
      const row = 44 + 20 * j;
      for (let a = 0; a < 32; a++) {
        const v = row + ((a * 7 + j) % 3);
        r(18 + a * 4, v, 4, 17, '#73442d');
        r(18 + a * 4, v, 4, 2, '#c38d51');
        r(18 + a * 4, v + 4, 4, 9, '#985f38');
        r(18 + a * 4, v + 14, 4, 1, '#b67b45');
        r(18 + a * 4, v + ((a * 7) % 12), 2, 1, '#e1a868');
      }
      for (let i = 0; i < 8; i++) {
        const x = 28 + i * 15 + ((i * j) % 3),
          y = row + 10 + ((i * 5 + j) % 3);
        r(x - 5, y + 2, 11, 2, '#583728');
        for (const d of [-1, 1]) {
          for (let k = 0; k < 5; k++) {
            const u = x + d * k;
            r(u, y - k, 2, 4, '#255739');
            r(u, y - k, 1, 2, '#90cc39');
            r(u + d, y - k - 5, 2, 3, '#36783c');
            r(u, y - k - 6, 1, 2, '#b3da44');
          }
        }
        if (i === 5 && j === 3) continue;
        if (j === 0) {
          for (const a of [-3, 2]) {
            r(x + a - 1, y - 4 + a / 3, 4, 4, '#a42d26');
            r(x + a - 1, y - 4 + a / 3, 3, 3, '#ff5537');
            r(x + a, y - 4 + a / 3, 1, 1, cream);
          }
        } else if (j === 1) {
          for (let k = 0; k < 6; k++) r(x - 3 + k / 2, y - k, 5 - k * 0.4, 1, '#702664');
          r(x - 1, y - 4, 2, 4, '#c060bc');
          r(x, y - 5, 3, 2, '#72b240');
        } else if (j === 2) {
          for (let k = -3; k <= 3; k++) {
            const width = 9 - Math.abs(k) * 2;
            r(x - width / 2, y - 2 + k, width, 1, k < 0 ? '#d7ef81' : '#7ec450');
          }
          r(x - 1, y - 4, 1, 4, '#549544');
        } else {
          for (let k = 0; k < 6; k++) r(x - 3 + k / 2, y - 3 + k, 7 - k, 1, k < 3 ? '#ffb03f' : '#fc7331');
          r(x - 1, y - 9, 2, 6, '#80c84e');
        }
      }
    }

    for (let i = 0; i < 4; i++) {
      const y = 43 + i * 20;
      r(15, y, 4, 17, '#997149');
      r(16, y, 1, 17, '#d9b677');
      r(146, y, 4, 17, '#997149');
      r(147, y, 1, 17, '#d9b677');
    }
    rail(13, 42, 132);
    rail(13, 12, 132);
    farmBuildings(c, onMap);
    // Irrigation channels feed four terraced beds from the west sluice.
    for (let row = 0; row < 4; row++) {
      const y = 60 + row * 20;
      r(16, y, 133, 3, '#322c42');
      r(17, y, 131, 2, '#358c94');
      for (let x = 19; x < 147; x += 14) r(x, y, 6, 1, '#88eada');
    }
    // Produce stall beside the lane, with a striped scalloped awning.
    for (const x of [107, 152]) r(x, 174, 3, 14, '#673c32');
    r(105, 180, 52, 9, '#5a3739');
    for (let i = 0; i < 10; i++) {
      r(106 + i * 5, 181, 4, 7, '#be7145');
      r(106 + i * 5, 178, 4, 5, ['#f5b534', '#88c541', '#e95436'][i % 3]);
      r(106 + i * 5, 178, 3, 1, cream);
    }
    for (let i = 0; i < 8; i++) {
      const x = 103 + i * 7;
      r(x, 166, 7, 11, i % 2 ? cream : '#e85736');
      r(x, 174, 7, 4, i % 2 ? '#dca364' : '#ae3342');
      r(x + 1, 178, 5, 1, ink);
    }
  } else if (id === 'garden') {
    c.fillStyle=groundFinish(c,'grove');
    c.fillRect(77,40,13,87);
    // Raised, staggered stone beds with flowering cushions of different heights.
    for (const x of [29, 93])
      for (let i = 0; i < 3; i++) {
        const y = 67 + i * 27;
        r(x - 1, y - 16, 46, 19, '#33603d');
        r(x, y - 15, 44, 16, '#65412f');
        for (let j = 0; j < 5; j++) {
          r(x + j * 9, y - 4, 8, 6, '#ab7862');
          r(x + j * 9, y - 4, 8, 2, '#f7cea1');
          r(x + j * 9 + 1, y - 1, 4, 1, '#c8926c');
        }
        roses(x + 5, y - 12, 36, (i + x) % 3);
        roses(x + 8, y - 9, 31, (i + 1 + x) % 3);
      }
    // A brass compass rim with eight enamel lobes around the koi basin.
    for (let i = 0; i < 32; i++) {
      const a = i * Math.PI / 16;
      const x = 289 + 41 * Math.cos(a), y = 80 + 32 * Math.sin(a);
      oval(x, y, i % 4 ? 1.8 : 4, i % 4 ? 1.5 : 3.5, '#16505b');
      oval(x, y - .5, i % 4 ? 1 : 3, i % 4 ? 1 : 2.5, '#ffd17c');
      if (!(i % 4)) oval(x, y - 1, 1.7, 1.5, '#40bcb3');
    }
    // Rose arbor over the far end of the garden walk.
    for (const x of [62, 100]) {
      r(x, 25, 5, 23, ink);
      r(x + 1, 26, 3, 21, '#dfa668');
      r(x - 2, 44, 9, 4, '#935648');
    }
    stroke('M64 37C64 8 103 8 103 37', 6, '#5a4239');
    stroke('M64 37C64 8 103 8 103 37', 3, '#ffcd81');
    for (let i = 0; i <= 6; i++) roses(63 + i * 7, 26 - Math.sin(i * 0.52) * 12, 5, i % 2);
    for (const x of [267, 308]) {
      for (let j = 0; j < 4; j++) {
        const a = x + (j % 2) * 4,
          b = 116 + j * 4;
        oval(a, b, 6, 3, '#776452');
        oval(a, b - 1, 5, 2, '#dfba8a');
      }
    }
    for (const x of [222, 339]) roses(x, 122, 33, 0);
    oval(289, 80, 10, 5, '#186781');
    oval(289, 79, 9, 4, '#eab783');
    oval(289, 78, 8, 3, cream);
  } else {
    // Rushes follow the pond edge without obstructing the bridge approaches.
    for (const [x, y] of [
      [43, 115],
      [58, 127],
      [144, 122],
      [155, 109],
      [129, 71],
      [61, 75],
    ]) {
      for (let j = 0; j < 4; j++) {
        const a = x + j * 2,
          b = y - 4 - (j % 3) * 3;
        r(a, b, 1, y - b, '#365341');
        r(a - 1, b - 4, 2, 5, '#86482b');
        r(a - 1, b - 4, 2, 1, '#ffc252');
      }
      oval(x + 3, y, 6, 2, '#476a35');
    }
    c.fillStyle=groundFinish(c,'hearth');
    c.fillRect(265,78,46,36);
    r(265,112,46,2,'#633c38');
    piano(c);
    for (const x of [222, 336]) roses(x, 84, 12, 0);
  }
  scenery.set(key, sprite);
  return sprite;
}

const dunes=new Map<boolean,HTMLCanvasElement>();
function beachSand(onMap:boolean) {
  const cached=dunes.get(onMap);
  if(cached)return cached;
  const tile = document.createElement('canvas');
  tile.width = 384 * 3;
  tile.height = 168 * 3;
  const g = tile.getContext('2d')!;
  g.scale(3, 3);
  const { box, oval, stroke } = tools(g);
  // The town already supplies the full shoreline beneath the court.
  if(!onMap){
    const sand = g.createLinearGradient(0, 0, 0, 168);
    sand.addColorStop(0, '#d99465');
    sand.addColorStop(.24, '#f4c78c');
    sand.addColorStop(.74, '#ffe2ad');
    sand.addColorStop(1, '#d48b67');
    g.fillStyle = sand;
    g.fillRect(0, 0, 384, 168);
    const grain = mulberry32(131);
    for (let i = 0; i < 4600; i++) {
      const x = grain() * 384, y = grain() * 168;
      box(x, y, .3 + grain() * .66, .38, i % 3 ? '#fff6ccaa' : '#91514060');
    }
    for (let i = 0; i < 4; i++) {
      g.beginPath();
      for (let x = 0; x <= 384; x++) {
        g.lineTo(x, 145 + 6 * i + 3 * Math.sin(x / 17 + .25 * i) + 2 * Math.cos(x / 6));
      }
      g.lineTo(384, 168);
      g.lineTo(0, 168);
      g.fillStyle = i === 3 ? '#fff2d584' : '#b6644c26';
      g.fill();
      g.strokeStyle = '#fff6dbbb';
      g.lineWidth = .65;
      g.stroke();
    }
  }
  for (const [x, y] of [
    [22, 125],
    [296, 159],
    [108, 160],
    [364, 105],
    [208, 109],
    [253, 158],
  ]) {
    oval(x, y + 1, 4, 2, '#c38b54');
    oval(x, y, 4, 2, '#f8aa85');
    box(x - 1, y - 2, 2, 3, '#ffedcd');
  }
  // Timber edging and low dune grass at the transition to the promenade.
  for (const [a, b] of [
    [11, 149],
    [221, 381],
  ]) {
    box(a, 8, b - a, 4, '#714631');
    box(a, 8, b - a, 1, '#efbd76');
    for (let i = a; i < b; i += 12) {
      box(i, 4, 4, 11, '#724931');
      box(i, 4, 4, 2, '#ffe19f');
      if (i % 3 === 0) continue;
      oval(i + 5, 14, 5, 2, '#a18149');
      stroke('M' + i + ' 11l5 3 3 -5', 2, '#739545');
      box(i + 4, 9, 2, 5, '#9cc155');
    }
  }
  // A coral starfish and striped buoy ring beside the bar.
  stroke('M54 157l7 6 -2 -8 -4 7 9 -3Z', 2, '#ea7951');
  beachBar(g);
  beachFacilities(g);
  oval(278, 134, 13, 9, '#be9154');
  oval(278, 132, 13, 9, '#ed5a42');
  box(275, 123, 6, 18, '#fff2dc');
  box(265, 130, 26, 4, '#fff2dc');
  oval(278, 132, 6, 4, '#bd914e');
  oval(278, 133, 5, 3, '#ffdb93');
  g.globalCompositeOperation = 'destination-in';
  const rim = g.createLinearGradient(0, 0, 384, 0);
  rim.addColorStop(0, 'transparent');
  rim.addColorStop(0.05, 'white');
  rim.addColorStop(0.95, 'white');
  rim.addColorStop(1, 'transparent');
  g.fillStyle = rim;
  g.fillRect(0, 0, 384, 168);
  const rimTop = g.createLinearGradient(0, 0, 0, 22);
  rimTop.addColorStop(0, 'transparent');
  rimTop.addColorStop(1, 'white');
  g.fillStyle = rimTop;
  g.fillRect(0, 0, 384, 168);
  dunes.set(onMap,tile);
  return tile;
}

function surf(c: CanvasRenderingContext2D, t: number) {
  // The straight seawall at harbor y=743 lies 166.25 scene units down.
  // Keep the surge on its seaward side, away from both perimeter piers.
  c.save();
  for (let x = 6; x < 378; x += 3) {
    const edge = Math.min(1, (x - 6) / 28, (378 - x) / 28);
    const y = 166 + edge * (14 + 5 * Math.sin(x / 35 + t * 0.8) + 3 * Math.cos(x / 12 - t * 0.65));
    c.globalAlpha = edge;
    c.fillStyle = '#edbd70';
    c.fillRect(x, 166, 3, y - 165);
    c.fillStyle = '#dca365';
    c.fillRect(x, y - 4, 3, 5);
    c.fillStyle = '#80ecd887';
    c.fillRect(x, y, 3, 6 + 3 * Math.sin(t * 2 + x / 8));
    c.fillStyle = '#fff9dc';
    c.fillRect(x, y, 3, 2 + Math.sin(x * 0.45));
    if (x % 15 === 0) c.fillRect(x, y + 5 + Math.sin(x + t) * 2, 2, 1);
  }
  c.restore();
}

let landing: HTMLCanvasElement | undefined;
function jetty() {
  if (landing) return landing;
  landing = document.createElement('canvas');
  landing.width = 384 * 3;
  landing.height = 104 * 3;
  const c = landing.getContext('2d')!;
  c.scale(3, 3);
  const { box, oval, stroke } = tools(c);
  const navy = '#233148',
    cream = '#fff0c8';
  // Fingers meet the promenade above, leaving the central sailing lane clear.
  for (const [x, h] of [
    [23, 92],
    [128, 61],
    [282, 50],
  ]) {
    box(x + 3, 0, 35, h + 6, '#153f6466');
    box(x, 0, 34, h, navy);
    for (const u of [x, x + 32]) box(u, 1, 2, h - 2, '#ffd282');
    c.fillStyle=groundFinish(c,'coast');
    c.fillRect(x+2,0,30,h-2);
    for (let i = 0; i < h - 4; i += 5) {
      box(x+2,i+4,30,1,'#633c38');
      box(x + 2, i, 30, 1, '#efbd76');
      for (const a of [4, 28]) box(x + a, i + 2, 1, 1, '#523d38');
    }
    for (const a of [x, x + 30])
      for (const y of [10, h - 6]) {
        box(a - 2, y - 2, 7, 10, navy);
        box(a - 1, y - 2, 5, 8, '#87543d');
        box(a - 1, y - 2, 5, 3, cream);
      }
    oval(x + 15, h - 12, 9, 7, '#994632');
    oval(x + 15, h - 13, 9, 7, '#ff7651');
    box(x + 13, h - 20, 4, 14, cream);
    box(x + 6, h - 15, 18, 4, cream);
    oval(x + 15, h - 13, 5, 3, '#774732');
  }
  for (const [x, shade] of [
    [80, '#f15f46'],
    [184, '#238496'],
  ] as const) {
    stroke('M' + (x - 22) + ' 14l22 10 -22 27', 1, '#faf1ce');
    oval(x + 2, 43, 14, 26, '#12496b88');
    oval(x, 40, 13, 26, navy);
    oval(x, 39, 12, 25, cream);
    oval(x, 39, 10, 23, shade);
    oval(x, 39, 8, 19, '#673c32');
    for (const y of [29, 41, 50]) box(x - 8, y, 16, 4, '#e5a667');
  }
  return landing;
}

export const outdoors = ['beach', 'pool', 'marina', 'park', 'garden', 'farm'] as const;
export function outdoorsScene(
  c: CanvasRenderingContext2D,
  id: string,
  t: number,
  elapsed: number,
  a?: AgentInfo,
  onMap = false,
  size?: readonly [number, number],
  rest?: { seat: number; time: number; friend?: AgentInfo },
  partner?: AgentInfo,
  say?: (side: number, x: number, y: number) => void,
  joined = 0,
  mark?: (id: string, x: number, y: number, onBench: boolean) => void,
  soloSide?: -1 | 1,
  cityHour = 13,
  ground?:GroundSpace,
  side:readonly (AgentInfo|undefined)[] = [],
) {
  const ink = '#393246',
    cream = '#fff0c8';
  const r = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  };
  function prop(kind: StreetProp, x: number, y: number, seed=x+y) {
    const s = streetProp(kind,x+(id==='farm'?1280:520),y+230,seed);
    c.save();
    c.translate(x, y);
    if (kind === 'tree') c.transform(1, 0, 0.045 * Math.sin(x + t * 1.7), 1, 0, 0);
    c.drawImage(s.canvas,-s.ax,-s.ay,s.width,s.height);
    c.restore();
  }
  function actor(x: number, y: number, pose: Pose, dir: Dir, who: AgentInfo | number | null | undefined = a, lean = 0, kit?:string, groundY=y) {
    if (!who) return;
    if (typeof who !== 'number') mark?.(who.id, Math.round(x), Math.round(y), !!rest && (pose === 'sit' || pose === 'talk'));
    const appearance = typeof who === 'number' ? appearanceFromSeed(who) : appearanceFromSeed(who.seed, {
        look: who?.look,
        parts: who?.parts,
        sub: who?.kind === 'sub',
      });
    const s = characterSprite({
      appearance:kit?{...appearance,top:kit,topStyle:'tshirt',bottomStyle:'shorts',bottom:'#263654',lanyard:null}:appearance,
      pose,
      dir,
      held: pose === 'drink' ? 'water' : 'none',
      seated: pose === 'sit' || pose === 'talk',
      frame: Math.floor((t * 1000 + (pose === 'walk' ? ((typeof who === 'number' ? who : who.seed) >>> 0) % 431 : 0)) / poseFrameDuration(pose)),
    });
    c.save();
    c.translate(Math.round(x), Math.round(y));
    c.imageSmoothingEnabled = false;
    if (size) {
      c.scale(size[0],size[1]);
    }
    if (id !== 'pool' && !(id === 'beach' && y > 167)) {
      c.fillStyle = '#2223414d';
      c.beginPath();
      c.ellipse(0, (groundY-y)/(size?.[1]??1), 7, 2, 0, 0, 2 * Math.PI);
      c.fill();
    }
    if (lean) c.rotate(lean);
    if(typeof who==='number')paintCharacter(c,s,0,0);
    else roomSprite(c,who.id,s,0,0,pose==='sit'||pose==='talk');
    c.restore();
  }
  function restAtBench() {
    if (!rest) return;
    const dest = gardenSeats[rest.seat % 4];
    for (const d of [-1, 1]) {
      if (soloSide ? d !== soloSide : d === 1 && !rest.friend) continue;
      const who = d === -1 || soloSide ? a : rest.friend;
      if (!who) continue;
      const lane = rest.friend || soloSide ? d * 7 : 0;
      const { x, y, dir, seated } = parkBenchPath(dest, rest.time, who.seed, lane);
      const talking = seated && rest.friend && rest.time >= 2 && rest.time <= 4 && d === speaker(rest.time - 2, 1.4);
      if (talking) say?.(d, x, y);
      actor(
        x, y,
        !seated ? 'walk' : talking ? 'talk' : 'sit',
        !seated ? dir : rest.friend ? (d === -1 ? 'right' : 'left') : 'down',
        who,
      );
    }
  }
  const u = Math.min(1, elapsed / 5),
    walk = Math.sin(Math.PI * u);
  function waves(y: number) {
    const g = c.createLinearGradient(0, y, 0, 224);
    g.addColorStop(0, '#2cbdbf');
    g.addColorStop(1, '#0e99c7');
    c.fillStyle = g;
    c.fillRect(0, y, 384, 224 - y);
    c.save();
    c.translate(0, y);
    tide(c, 384, 224 - y, t);
    c.restore();
    for (let j = 0; j < 180; j++) {
      const x = (j * 71 + Math.floor(t * 8)) % 384;
      r(x, y + ((j * 19) % (224 - y)), (j % 7) + 2, 1, j % 2 ? '#62c6ca' : '#2486ab');
    }
  }
  function palm(x:number,y:number) { coconut(c,x+3,y,38,x<190?1:-1,t); }
  if (id === 'beach') {
    if (!onMap) {
      r(0, 0, 384, 167, '#edbb73');
      waves(167);
    }
    c.drawImage(beachSand(onMap), 0, 0, 384, 168);
    if(!onMap)surf(c, t);
    for (const x of [44, 178]) r(x, 31, 2, 113, '#ea7951');
    for (const y of [31, 143]) r(44, y, 136, 2, '#ea7951');
    for (const x of [34, 189]) r(x, 58, 4, 37, ink);
    for (let y = 59; y < 83; y += 5) r(35, y, 156, 1, cream);
    for (let x = 37; x < 192; x += 6) r(x, 59, 1, 22, cream);
    r(34, 58, 159, 3, '#ffffff');
    for (const x of [12, 204, 360]) palm(x, 60);
    prop('parasol', 215, 136);
    prop('parasol', 355, 133);
    beachLife(c);
    wetlands(c, t);
    beachSignals(c, t);
    lastFerry(c, cityHour, t, true);
    const receiver = soloSide === 1 ? a : partner;
    // Keep the west fan in the aisle between the chair and the sideline.
    // The scoreboard hangs on the rear rail above the palm crown.
    const projection=onMap?{pitch:1,boardX:35,boardY:8,boardScale:.56,fanX:36}:undefined;
    const play=(age:number,near?:AgentInfo,far?:AgentInfo)=>volleyball(c,age,size?.[1]??1,
      (x,y,pose,dir,player,lean,ground,slot)=>{
        const member=slot>=2?side[slot-2]:undefined;
        const kit=onMap&&slot!==4?(slot===0||slot===3?'#ffc654':'#49daf1'):undefined;
        actor(x,y,pose,dir,member??player,lean,kit,onMap?ground:y);
      },near,far,projection);
    if (a && elapsed >= volleyDuration && Number.isFinite(elapsed)) {
      const shift = beachClock(elapsed);
      // Beach visitors leave for the bar or the water. Substitutes finish
      // the set without inheriting their identities or recruitment targets.
      play(elapsed-volleyDuration);
      if (receiver) {
        // The second player gets a separate stool and walks around the net
        // to watch from shore. Keep this route independent of the swimmer.
        if (shift < 12) {
          const f = Math.min(1, (shift - 6) / 3);
          actor(141 + 112 * f, 49 + 48 * f, f < 1 ? 'walk' : 'drink', f < 1 ? 'right' : 'up', receiver);
        } else {
          const f = Math.min(1, (shift - 12) / 3, (30 - shift) / 4);
          const walking = f < 1;
          const pose = walking ? 'walk' : shift < 19 || soloSide === 1 ? 'stretch' : 'raise_hand';
          actor(253 - 59 * f, 97 + 59 * f, pose, walking ? (shift < 19 ? 'left' : 'right') : 'down', receiver);
        }
        if (soloSide === 1) return;
      }
      const phase = beachAt(elapsed, a.seed);
      const age = phase.elapsed;
      const progress = Math.min(1, age / 3);
      if (phase.action === 'juice') {
        actor(99 + 190 * progress, 138 - 41 * progress, progress < 1 ? 'walk' : 'drink', progress < 1 ? 'right' : 'up');
      } else if (phase.action === 'swim') {
        const { x, y, dir, watching } = wetlandAt(age);
        const depth = Math.max(0, Math.min(1, (y - 177) / 20));
        const waterline = y - depth * 10 * (size?.[1] ?? 1);
        c.save();
        if (depth) {
          c.beginPath();
          c.rect(0, 0, 384, waterline);
          c.clip();
        }
        actor(x, y, watching ? 'stand' : depth === 1 ? 'use' : 'walk', dir);
        c.restore();
        if (depth) {
          r(x - 9, waterline, 18, 1, '#defdfa');
          for (const side of [-1, 1])
            r(x + side * 10, waterline + side * Math.sin(age * 11) * 2, 4, 1, cream);
        }
      } else {
        const f = phase.action === 'incident' ? progress : 1;
        actor(289 - 22 * f, 97 + 58 * f, f < 1 ? 'walk' : 'raise_hand', f < 1 ? 'down' : 'left');
      }
      if (phase.action !== 'swim') beachAction(c, phase.action, t, age);
      return;
    }
    const rallyAge = Number.isFinite(elapsed) ? Math.max(0, elapsed) : t % volleyDuration;
    if (partner && a) {
      const turn = speaker(rallyAge);
      if (turn) say?.(turn, turn < 0 ? 99 : 141, turn < 0 ? 138 : 49);
    }
    play(rallyAge,soloSide===1?undefined:a,receiver);
  } else if (id === 'pool') {
    c.save();
    c.beginPath();
    c.roundRect(0, 0, 384, 224, 18);
    c.clip();
    c.fillStyle=groundFinish(c,'studio');
    c.fillRect(0,0,384,224);
    r(0,0,384,224,'#199fb545');
    // The live pool covers the ground pass. Anchor the HQ pots on the
    // dry apron here so both the pots and flowers stay above its tiles.
    const pot=furnitureSprites('plant_small','flower',0,{seed:227}).base;
    for(const x of [140,244]) c.drawImage(pot.canvas,x-pot.ax,221-pot.ay);
    // Keep the entry apron between the bleachers clear for arrivals.
    for (const {left,feet,chairs} of poolBanks) {
      r(left + 2, feet-8, 89, 11, '#815e4c66');
      for (const [i,center] of chairs.entries()) {
        const seat = center-6;
        r(seat, feet-11, 13, 11, ink);
        r(seat+1,feet-10,11,8,i%2 ? '#3693a0' : '#dc694e');
        r(seat+1,feet-9,11,2,'#fff0cc');
        r(seat+2,feet-6,9,3,i%2 ? '#20647c' : '#9d3540');
        r(seat+1,feet-3,11,2,'#593e53');
      }
    }
    for (const x of (onMap ? [56, 328] : [46, 125, 236, 319])) prop('parasol', x, 43);
    // Twin changing booths on the dry side of the coping.
    r(161,7,62,40,ink);
    for(const x of [164,193]) {
      r(x,10,27,34,'#608c9b');
      r(x+2,12,23,32,'#214960');
      for(let j=0;j<5;j++) r(x+3+4*j,13,4,29,j%2?'#428a95':'#62bbba');
      r(x+8,15,11,8,cream);
      r(x+13,17,2,4,ink);
      r(x+10,18,8,1,ink);
      r(x+18,29,3,2,'#ffd965');
    }
    if(onMap){
      // A single glazed swim pavilion frames the changing rooms. The
      // lower deck stays open between the doors and the lane ropes.
      const night=ambientAt(cityHour).night;
      for(const x of [78,224]){
        r(x+3,16,84,33,'#20294047');
        r(x,12,82,34,ink);
        r(x+1,13,80,31,'#c58158');
        // Reserve the canopy, corner piers and sill before dividing the wall.
        const first=x+4, pitch=(82-8+1)/5;
        for(let j=0;j<5;j++){
          const u=first+pitch*j;
          shopWindow(c,u,18,pitch-1,19,t+u*.026,night);
          r(u,37,pitch-1,2,'#204862');
        }
        r(first,39,74,1,'#a9e3da');
        r(first,40,74,1,'#30566d');
        for(const u of [x+1,x+77]){
          r(u,16,3,27,cream);
          r(u,37,3,6,'#875154');
        }
        r(x-3,12,88,5,ink);
        for(let i=0;i<6;i++) {
          r(x+4-i,6+i,74+i*2,2,ink);
          r(x+5-i,7+i,72+i*2,1,i<3?'#41889b':'#235773');
        }
        // Ribs terminate at the fascia and stay inside the pitched end caps.
        for(let j=0;j<10;j++)r(x+5+j*7.8,7,1,5,'#88bdbe');
        r(x-2,14,86,1,'#ffcb78');
        r(x,42,82,1,cream);
      }
      // Lapped copper canopy and south-facing transoms. Leave the ladder
      // deck and the glazing below the eaves clear.
      r(157,1,70,10,ink);
      for(let j=0;j<10;j++){
        const u=158+j*6.8;
        r(u,2,6,6,j%2?'#208c98':'#29788a');
        r(u,2,1,6,'#95e0dd');
      }
      r(157,9,70,2,'#ffcf83');
      for(const x of [164,193]){
        r(x,11,27,4,ink);
        for(let i=0;i<4;i++)r(x+1+i*6.5,12,5,2,'#b3efff');
        r(x,42,27,2,'#bd7943');
      }
      // Enamel wave crest and the contrasting centre threshold.
      r(179,1,26,12,ink);
      r(180,2,24,10,'#207594');
      for(let j=0;j<20;j++)r(182+j,6+2*Math.sin(j*.65),1,2,cream);
      r(159,45,66,2,'#92614f');
      r(160,45,64,1,cream);
    }else for(let i=0;i<10;i++) r(157+i*7,4,7,7,i%2?cream:'#e26b59');
    if(!onMap)for(const x of [49,331]) {
      for(const d of [-6,6]) r(x+d,46,3,34,ink);
      for(let j=0;j<4;j++) r(x-5,53+j*7,12,3,cream);
    }
    c.restore();
    r(22, 51, 340, 154, ink);
    r(24, 53, 336, 150, cream);
    if(onMap){
      // A recessed basin with a tiled lip, shaded gutter and deep blue centre.
      for(const x of [6,371]){
        r(x,46,7,158,ink);
        r(x+1,47,5,156,'#297b8a');
        for(let y=49;y<202;y+=8)r(x+1,y,5,2,'#9bdbda');
      }
      for(const y of [54,198]){
        for(let x=26;x<358;x+=6)r(x,y,5,4,x%24<8?'#207b97':'#66bcc2');
      }
      const water=c.createLinearGradient(30,0,354,0);
      water.addColorStop(0,'#1c719e');
      water.addColorStop(.08,'#44d5dd');
      water.addColorStop(.5,'#168ec6');
      water.addColorStop(.92,'#38c8d6');
      water.addColorStop(1,'#167da1');
      c.fillStyle=water;c.fillRect(30,59,324,138);
      for(let y=60;y<197;y+=8)r(30,y,324,1,'#bcf9ff30');
      for(let x=32;x<354;x+=8)r(x,59,1,138,'#bdfaff28');
      r(30,59,324,5,'#123b6a60');
      poolReflections(c,t,ambientAt(cityHour).night,cityHour);
      for(let j=0;j<4;j++){
        const mid=76+j*34;
        r(46,mid,292,2,'#0e578b');
        for(const x of [46,336])r(x,mid-6,2,14,'#0e578b');
        if(!j)continue;
        const y=mid-17;
        r(30,y+2,324,3,'#083d6680');
        for(let x=31;x<352;x+=5){
          const bob=Math.round(Math.sin(x*.09+t*3+j)*.65);
          r(x,y+bob,4,3,x<66||x>314?'#eb544a':x%10===1?cream:'#ffc536');
          r(x,y+bob,4,1,'#fffadaaa');
        }
      }
      // Rails go on last so the coping never cuts off a rung.
      for(const x of [64,320]){
        for(const d of [-6,6]){
          r(x+d-2,47,4,25,ink);
          r(x+d-1,47,2,24,'#c7e9ed');
        }
        for(const y of [57,63,69])r(x-5,y,10,2,cream);
      }
    }else{
      r(30, 59, 324, 138, '#42b5ce');
      for (let j = 0; j < 4; j++) {
        r(42, 72 + j * 34, 299, 2, '#208097');
        for (let x = 32; x < 354; x += 7) r(x, 90 + j * 34, 6, 3, x % 2 ? cream : '#e65c61');
      }
    }
    if(onMap){
      for(const x of [24,352])for(let i=0;i<4;i++){
        const y=65+i*34;
        r(x,y,8,14,ink);
        r(x+1,y+1,6,10,cream);
        r(x+1,y+2,6,3,'#267aaa');
        r(x+2,y+7,4,1,'#4983ad');
      }
      // Paired ripple crests break up each lane without crossing the ropes.
      for(let lane=0;lane<4;lane++)for(let j=0;j<18;j++){
        const wave=t*1.6+lane*2+j*1.4;
        const x=36+j*17+2*Math.cos(wave);
        const y=66+lane*34+(j*11)%16+2*Math.sin(wave);
        r(x,y,6,1,'#bcf9ff');
        r(x+4,y-1,4,1,'#8de7fa');
        r(x+1,y+2,5,1,'#1685ad');
      }
    }else for (let i = 0; i < 175; i++)
      r(32 + ((i * 137 + Math.floor(t * 9)) % 314), 60 + ((i * 31) % 134), 6, 1, '#93e4e6');
    // Shaded starting blocks face the four lanes, away from the access ladders.
    for (let lane = 0; lane < 4; lane++) {
      const y = 71 + lane * 34;
      r(15,y,15,12,ink);
      r(16,y-2,13,9,cream);
      r(17,y,11,5,'#3583af');
      r(351,y-6,3,14,'#136c89');
      for (let i=0; i<7; i++) {
        const k = (t * 12 + lane * 11 + i * 43) % 304;
        r(32+k,y+6+Math.sin(k/9 + t*2)*3,8,2,'#bfffff88');
      }
    }
    if(onMap && a){
      const heat=Math.round((t-elapsed)/heatDuration);
      const lanes=[swimAt(elapsed,0,heat),swimAt(elapsed,1,heat)];
      const {oval,stroke}=tools(c);
      for(const [lane,racer] of lanes.entries()){
        const {x,y,dir,turning,finished,moving}=racer;
        const color=lane?'#ff8b38':'#a3fff2';
        // Lane clocks are mounted on the dry side of the timing pads.
        const first=finished&&racer.finish<lanes[1-lane].finish;
        r(1,y-7,29,13,ink);
        r(2,y-7,27,2,first?'#ffda68':color);
        c.save();
        c.font='bold 8px monospace';c.textAlign='center';c.textBaseline='middle';
        c.fillStyle=first?'#ffda68':cream;
        c.fillText(raceTime(elapsed,racer.finish),15,y+1);
        c.restore();
        c.save();
        c.beginPath();c.rect(30,y-15,324,30);c.clip();
        const wave=Math.sin(racer.stroke);
        const bob=turning?6:moving?wave:Math.sin(t*3);
        oval(x-dir*6,y+2,15,4,'#0e577f88');
        if(moving){
          for(let j=0;j<10;j++){
            const drift=(elapsed*32+j*3)%30;
            const side=j%2?1:-1;
            r(x-dir*(8+drift),y+side*(2+drift*.18)+Math.sin(t*9+j),4,1,'#c7ffffba');
          }
        }
        // A solo visitor races an anonymous pace swimmer. In a paired heat
        // both hit targets use the same head position as the waterline clip.
        c.save();c.beginPath();c.rect(30,y-15,324,16);c.clip();
        actor(x,y+15*(size?.[1]??1)+bob,'stand',dir>0?'right':'left',lane?a:partner??9174);
        c.restore();
        if(moving){
          c.lineJoin='round';c.lineCap='round';
          const elbow=x+dir*(Math.cos(racer.stroke)*6-2);
          const hand=x+dir*Math.cos(racer.stroke)*13;
          const lift=Math.max(0,wave)*7;
          const arm='M'+(x-dir*3)+' '+y+' L'+elbow+' '+(y-lift)+' L'+hand+' '+(y+1);
          stroke(arm,3.8,ink);stroke(arm,2.4,color);
          if(wave<-.55)for(let k=0;k<4;k++)oval(hand+k*dir,y-k,1,.8,cream);
        }
        r(x-9,y,18,2,'#83ecf0');
        r(x-6+wave*2,y,9,1,cream);
        const touch=elapsed-(finished?racer.finish:racer.split);
        if(touch>=0&&touch<.65){
          c.save();c.globalAlpha*=1-touch/.65;
          c.beginPath();c.ellipse(finished?44:340,y,5+touch*34,3+touch*13,0,0,Math.PI*2);
          c.lineWidth=1.5;c.strokeStyle='#e3ffff';c.stroke();c.restore();
        }
        if(turning)for(let j=0;j<8;j++)oval(x-8+j*2,y-4+4*Math.sin(t*13+j),2,1.3,cream);
        c.restore();
      }
    }else if(!onMap){
      const lap=(elapsed%6)/5;
      const x = 55 + 270 * Math.sin(Math.PI*Math.min(1,lap));
      c.save();
      c.beginPath();
      c.rect(30, 0, 324, 115);
      c.clip();
      actor(x, 110 + 10 * (size?.[1] ?? 1) + Math.sin(t * 5), 'stand', lap < 0.5 ? 'right' : 'left');
      c.restore();
      if (a) {
        const sign = lap < .5 ? 1 : -1;
        for (let j = 0; j < 9; j++) {
          const wave = Math.sin(j + t * 8);
          r(x - 13 + j * 3, 111 + wave * 2, 4, 2, cream);
          r(x - sign * (13 + j * 2), 110 + wave * 5, 3, 1, '#bdfeff');
        }
      }
    }
  } else if (id === 'marina') {
    if (!onMap) waves(0);
    c.drawImage(jetty(), 0, 0, 384, 104);
    lastFerry(c, cityHour, t, false);
    // Step off the returned boat onto the western pier before casting.
    // The angler uses the same appearance and clock as the sailing visitor.
    const fishing = onMap && elapsed >= 5;
    const x = 107 + 210 * walk,
      y = 134 + ghostOffset(t).y,
      facing = u < 0.5 ? 1 : -1;
    const { oval, stroke } = tools(c);
    // Wake follows travel direction. Keep the mast upright on the return leg.
    oval(x, y + 9, 41, 5, '#16426788');
    for (let i = 0; i < 9; i++) {
      const drift = (t * 25 + i * 5) % 45;
      for (const side of [-1, 1])
        r(x - facing * (34 + drift), y + 9 + side * (drift * 0.15 + Math.sin(i + t * 3)), 5, 1, '#cffcf5bb');
    }
    c.save();
    c.translate(x, y);
    c.scale(facing, 1);
    stroke('M-34 0L0 -66 41 0', 1, '#252c4d');
    r(-1, -68, 3, 68, ink);
    for (let i = 0; i < 45; i++) {
      r(3, -58 + i, 1 + i * 0.7, 1, i > 30 && i < 37 ? '#2d8ab4' : cream);
      r(-4 - i * 0.49, -58 + i, 1 + i * 0.49, 1, i > 30 && i < 37 ? '#d45646' : '#e6d6ad');
    }
    r(-26, -13, 62, 2, '#804732');
    for (let i = 0; i < 13; i++) r(-i, -68 + Math.sin(i / 3 + t * 4), 1, 7 - i * 0.48, '#ec4f38');
    c.restore();
    if (!fishing) actor(x - 11 * facing, y, 'stand', facing > 0 ? 'right' : 'left');
    else {
      const ft = elapsed - 5,
        f = Math.min(1, ft / 1.2, (7 - ft) / 1.2);
      const px = 118 - 77 * f,
        py = y + (81 - y) * f;
      if (f < 1) {
        // A tender carries the sailor across the gap between boat and jetty.
        oval(px, py + 4, 17, 5, '#402e3c');
        oval(px, py + 2, 15, 4, '#cc8750');
        actor(px, py, 'sit', ft < 2 ? 'left' : 'right');
      } else {
        const pull = Math.min(1, Math.max(0, (ft - 4.3) / 0.65));
        const bob = 148 - 57 * pull + Math.sin(7 * ft) * 2;
        actor(px, py, pull ? 'raise_hand' : 'use', 'down');
        stroke('M46 69L64 51', 2, '#633d43');
        stroke('M64 51Q77 75 63 ' + bob, 1, cream);
        r(61, bob - 3, 5, 4, '#e54935');
        if (!pull) oval(63, bob + 2, 7 + 2 * Math.sin(ft * 4), 1, '#beffffa8');
        if (pull) drawCatch(c, id, cityHour, 63, bob + 6, ft);
        else pixelClip(c, 'fish', 63, bob + 8, ft, 0.54);
      }
    }
    for (let j = 0; j < 11; j++)
      r(x - 39 + j, y + j, 80 - j * 2, 1, j < 2 ? '#ffd18d' : j < 5 ? '#eb6750' : j < 8 ? cream : ink);
    for (let j = 0; j < 3; j++) {
      const bx = 38 + j * 51,
        by = 170 + Math.sin(t * 2 + j) * 2;
      oval(bx, by + 2, 8, 3, '#a2f9ed88');
      r(bx - 4, by - 5, 8, 7, '#e55241');
      r(bx - 4, by - 3, 8, 2, cream);
      r(bx - 1, by - 10, 2, 5, ink);
    }
    for (let j = 0; j < 4; j++) prop('rock', 35 + j * 42, 198 + (j % 2) * 8, j);
  } else {
    grounds(c, id, onMap,ground);
    for (let x = 11; x < 384; x += 33) {
      if (id !== 'park' && ((id !== 'farm' && x < 159) || x > 222)) prop('tree', x, 41);
    }
    if(onMap) {
      // A seafront roof can hide the park bench. Draw the spill at
      // fixture depth so it cannot shine through a nearer guest room.
      const night=ambientAt(cityHour).night;
      for(const {x,y,seed,head} of benchLamps){
        prop('lamp',x,y,seed);
        if(night>.02){
          lamp(c,x,head,17,.57*night,'amber');
          lamp(c,x,head,6,.95*night,'amber');
        }
      }
    } else {
      for(const x of gardenSeats) prop('lamp', x + (id === 'farm' ? 20 : 16), benchRow);
    }
    c.drawImage(landscape(id, onMap), 0, 0, 384, 224);
    if (id === 'farm') {
      pasture(c, t, onMap ? size : undefined);
      farmMarket(c, t, actor);
      feedingRound(c,t,actor);
      for (let j = 0; j < 4; j++) {
        const x = 18 + (j * 33 + t * 11) % 121;
        r(x, 60 + j * 20, 7, 1, '#e1ffed');
      }
      // Wind vane, galvanized blades and a brass hub.
      c.save();
      c.translate(286, 10);
      c.rotate(t * 1.1);
      for (let i = 0; i < 4; i++) {
        c.rotate(Math.PI * 0.5);
        r(-1, 0, 2, 10, ink);
        r(-2, 3, 4, 7, '#b9d1d6');
        r(-2, 3, 1, 7, cream);
      }
      r(-2, -2, 4, 4, '#c98646');
      r(-1, -1, 2, 2, cream);
      c.restore();
      for (let i = 0; i < 12; i++) {
        const x = 27 + (i % 8) * 15,
          y = 44 + 20 * (i % 4);
        r(x + Math.sin(t * 2 + i) * 2, y, 3, 1, '#c4de61');
      }
      // Hens peck at the grassy strip between the barn and the lane.
      for (let j = 0; j < 3; j++) {
        const a = t * 0.7 + j * 2,
          x = [264,312,334][j] + 4 * Math.sin(a),
          y = 130 + 2 * Math.sin(a * 2);
        hen(c, x,y,a,j);
      }
    } else if (id === 'garden') {
      apiary(c, t);
      koi(c, t);
      for (let j = 0; j < 14; j++) {
        const a = t * 1.6 + j * 2.4;
        r(287 + Math.cos(a) * 20, 80 + Math.sin(j * 8) * 14, 4, 1, '#b4ffff');
      }
      c.save();
      c.translate(288,80);
      c.scale(1.35,1.35);
      fountain(c,t,0);
      c.restore();
      for (let i = 0; i < 5; i++) {
        const a = 40 + i * 19 + Math.sin(t + i) * 11,
          b = 54 + i * 13 + Math.cos(t * 2 + i) * 6;
        const wing = 1 + Math.round(Math.abs(Math.cos(t * 9 + i)) * 2);
        r(a - wing, b, wing * 2 + 1, 2, i % 2 ? '#fffad1' : '#ffa467');
        r(a, b, 1, 3, ink);
      }
    } else {
      for (const x of [14, 74, 144, 164, 212, 358, 376]) prop('tree', x, 45);
      parkLife(c, t);
      parkRunners(c, t, size);
      // Repaint the pavilion above joggers on the rear path.
      paintPavilion(c);
      for (let i = 0; i < 8; i++) {
        const x = 225 + i * 16,
          y = 78 + Math.sin(i + t * 2) * 4;
        r(x, y, 2, 2, '#fff291');
      }
    }
    if (rest) {
      restAtBench();
      return;
    }
    // Extend only the stop. Entry, departure and the separate bench walk retain their speed.
    const visit = id === 'park' ? elapsed-Math.min(parkSet,Math.max(0,elapsed-3)) : elapsed;

    const lead = (id==='park' ? !partner && soloSide!==1 : soloSide===1) ? undefined : gardenPath(id, id==='park' ? parkGuestAge(elapsed, joined) : visit);
    if (lead)
      actor(
        lead.x,
        lead.y,
        lead.stopped ? (id === 'park' ? 'stand' : 'use') : lead.age < 6 ? 'walk' : 'stand',
        lead.dir, id==='park' ? partner ?? a : a,
      );
    const companion = id==='park' ? (soloSide===1 ? undefined : a) : soloSide===1 ? a : partner;
    if (companion) {

      const guest = gardenPath(id, visit, true, id==='park' ? 0 : joined);
      actor(
        guest.x,
        guest.y,
        guest.stopped ? (id === 'park' ? 'sit' : 'use') : guest.age < 6 ? 'walk' : 'stand',
        guest.dir,
        companion,
      );
      if (guest.stopped && id === 'farm') {
        // Grain scatters toward the hens on the grass beside the barn.
        for (let i = 0; i < 8; i++) {
          const f = (guest.age * 1.6 + i / 8) % 1;
          r(guest.x + (i * 4 - 14) * f, guest.y - 13 - 9 * f - 6 * Math.sin(f * Math.PI), 2, 1, '#ffe395');
        }
      } else if (guest.stopped && id === 'garden') {
        // A camera pointed at the lily pool, with one brief shutter glint.
        const px = guest.x + 7,
          py = guest.y - 14;
        r(px, py, 10, 7, ink);
        r(px + 1, py + 1, 8, 2, '#90a4b9');
        r(px + 3, py + 2, 4, 4, '#56c7e9');
        if (guest.age > 2.8 && guest.age < 3) {
          r(px + 8, py - 6, 1, 11, cream);
          r(px + 3, py - 1, 11, 1, cream);
        }
      } else if (guest.stopped && id === 'park') {
        const rise = (t%1.5)*15;
        const key=Math.floor(t*4)%7;
        for(const d of [-1,1]){
          const u=288+d*9+Math.round(2*Math.sin(t*7+d));
          r(u,96+(key+d)%2,4,4,'#f1ae73');
          r(u,94,2,2,'#fff789');
        }
        r(guest.x + 14, guest.y - 25 - rise, 2, 7, ink);
        r(guest.x + 14, guest.y - 25 - rise, 6, 2, ink);
        r(guest.x + 11, guest.y - 19 - rise, 5, 3, '#fbdf71');
      }
    }
    if (lead?.stopped && id === 'garden') {
      r(89, 127, 11, 7, ink);
      r(90, 128, 9, 5, '#4594b0');
      r(86, 125, 5, 3, '#87d5ea');
      for (let j = 0; j < 10; j++) {
        const p = (t * 2 + j / 10) % 1;
        r(87 + 11 * p, 125 - 11 * Math.sin(p * Math.PI) - 6 * p, 1, 2, '#affaff');
      }
    }
    if (lead && id === 'farm') {
      // The picked carrot travels from the actual row to the agent's hand.
      const lift = Math.max(0, Math.min(1, (lead.progress - 0.87) / 0.09));
      const bx = 103 + (lead.x - 12 - 103) * lift,
        by = 112 + 15 * lift;
      r(bx - 1, by - 5, 3, 5, '#75bf43');
      for (let i = 0; i < 6; i++) r(bx - 3 + i * 0.5, by + i, 7 - i, 1, i < 3 ? '#ffb03f' : '#fc7331');
    }
  }
}

// Keep the roof in front of runners without rebuilding every shingle.
const paintPavilion = settledPaint(228, 0, 120, 130, c => {
  bandstand(c);
  piano(c);
});

function piano(c:CanvasRenderingContext2D) {
  c.fillStyle='#372638';c.fillRect(271,83,34,22);
  c.fillStyle='#8c4931';c.fillRect(273,85,30,9);
  c.fillStyle='#ffc574';c.fillRect(272,84,32,1);
  for(let i=0;i<15;i++){
    c.fillStyle='#fff5cf';c.fillRect(273+2*i,95,1.8,5);
    if(i%4){c.fillStyle='#211c33';c.fillRect(273+2*i,95,1,3)}
  }
  c.fillStyle='#471f32';c.fillRect(281,103,14,5);
  c.fillStyle='#d94b46';c.fillRect(282,103,12,3);
}

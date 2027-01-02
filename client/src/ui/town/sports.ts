import {standRows} from './sportGeometry';
import {roomSprite} from './roomImpact';
import { board, courtBanks, playerShadows, sportSun, courtMirror, courtWash } from './sportLighting';
import { shopWindow } from './facadeGlass';
import { floodColumns, floodFeet, bulbRise } from './sportGeometry';
import { groundFinish } from '../../art/town/surfaces';
import { cityEffect } from './cityEffect';
import { scoreBoard, streak, strike, teamColors } from './sportEffects';
import { practiceAttempt, keeperAt, matchAt, practiceStart, lockerAt, period, finalWhistle } from './match';
import { speaker } from './conversation';
import { appearanceFromSeed, paintCharacter, characterSprite, poseFrameDuration, type Pose, type Dir } from '../../art';
import type { AgentInfo } from '../../../../shared/types';
import { streetProp } from './streetProps';
import { impact } from '../../art/town/clips';

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const blend = (a: number, b: number, t: number) => a + (b - a) * clamp(t);
type C = CanvasRenderingContext2D;
const ink = '#293347',
  white = '#fff4d8';
function rect(c: C, x: number, y: number, w: number, h: number, color: string) {
  c.fillStyle = color;
  c.fillRect(Math.round(x), Math.round(y), w, h);
}
function hoop(c: C, end: number, soccer: boolean) {
  c.save();
  c.translate(192, end ? 273 : 31);
  const r = rect.bind(null, c);
  if (soccer) {
    r(-32, -13, 64, 16, '#192e4455');
    for (let i = -30; i <= 30; i += 5) r(i, -14, 1, 16, '#e3f5e49a');
    for (let i = -14; i <= 2; i += 4) r(-30, i, 60, 1, '#e3f5e49a');
    for (const x of [-32, 30]) r(x, -14, 3, 18, white);
    r(-32, -15, 65, 3, white);
  } else {
    // A ground socket and cantilever support two different faces of the board.
    const base = end ? 20 : 2;
    const board = end ? -15 : -13;
    c.fillStyle = '#24223d55';
    c.beginPath();
    c.ellipse(6, base, 15, 4, -0.12, 0, Math.PI * 2);
    c.fill();
    r(-6, base - 3, 13, 6, ink);
    r(-5, base - 2, 10, 2, '#84899e');
    r(-4, board, 9, base - board, ink);
    r(-2, board, 3, base - board - 1, '#76809a');
    r(-21, board - 11, 42, 24, ink);
    r(-19, board - 9, 38, 19, end ? '#60677b' : '#aac1cc');
    r(-18, board - 8, 36, 2, white);
    if (!end) {
      r(-11, -17, 22, 12, white);
      r(-9, -15, 18, 8, '#718a9a');
      for (let i = -7; i <= 7; i += 3)
        for (let j = 0; j <= 10; j++) {
          const k = i * (1 - j / 28);
          r(k + (j % 4) / 2, j, 1.3, 1, white);
          r(k - (j % 4) / 2, j, 1, 1, '#cfdefa');
        }
      r(-5, 10, 11, 1, white);
      c.beginPath();
      c.ellipse(0, -2, 9, 4, 0, 0, Math.PI * 2);
      c.lineWidth = 4;
      c.strokeStyle = '#642937';
      c.stroke();
      c.lineWidth = 2;
      c.strokeStyle = '#ff5832';
      c.stroke();
    } else {
      for (const side of [-1, 1]) {
        c.beginPath();
        c.moveTo(side * 17, board - 6);
        c.lineTo(0, board + 9);
        c.strokeStyle = ink;
        c.lineWidth = 4;
        c.stroke();
        c.strokeStyle = '#a1aabe';
        c.lineWidth = 1;
        c.stroke();
        r(side * 15 - 1, board + 6, 3, 2, '#ccd5de');
      }
      r(-5, board - 4, 10, 22, ink);
      r(-3, board - 3, 5, 21, '#838da4');
      // Keep the near rim above the backboard silhouette at y=245.
      for(let k=-2;k<=2;k++)r(k*4,-27,1,9,white);
      c.beginPath();c.ellipse(0,-28,9,3,0,0,2*Math.PI);
      c.strokeStyle=ink;c.lineWidth=4;c.stroke();
      c.strokeStyle='#ff673c';c.lineWidth=2;c.stroke();
    }
  }
  c.restore();
}
// Side terraces mirror around midfield. Keep the centre aisle open for the
// visitors' walk to their existing bench seats during the break.
function terraces(c: C, t: number, scoringSide: number) {
  const r = rect.bind(null, c);
  for (const team of [0, 1]) {
    const color = teamColors[team];
    c.save();
    c.translate(team ? 384 : 0, 0);
    c.scale(team ? -1 : 1, 1);
    for (const y of [50, 114, 182]) {
      r(23, y, 77, 62, ink);
      r(25, y + 2, 73, 56, '#52607e');
      for (let j = 0; j < 5; j++) {
        r(26, y + j * 11 + 3, 70, 5, '#394463');
        r(27, y + j * 11 + 3, 69, 1, '#8498b7');
      }
      r(56, y + 4, 20, 52, '#232840');
      for (let j = 0; j < 3; j++) {
        r(58 + j * 6, y + 5, 5, 49, '#b87545');
        r(58 + j * 6, y + 6, 2, 47, '#efac66');
      }
      for (const x of [32, 46, 87]) {
        for (let i = 0; i < 4; i++) {
          const phase = t * 5 - (y + i * 14) * .07 + x;
          const cheering = scoringSide === team || Math.sin(phase) > .67;
          const v = y + 13 + 14 * i - (cheering ? 3 + Math.round(2 * Math.sin(phase * 2)) : 0);
          const skin = ['#e49362', '#ffcc94', '#a86053'][(i + x + team) % 3];
          r(x - 5, v - 4, 11, 6, ink);
          r(x - 4, v - 5, 9, 6, i % 3 ? color : white);
          r(x - 3, v - 11, 7, 6, skin);
          r(x - 4, v - 12, 8, 3, i % 2 ? '#633b42' : ink);
          r(x + 2, v - 9, 1, 2, ink);
          if (cheering) {
            for (const d of [-6, 5]) r(x + d, v - 10, 2, 7, skin);
            r(x - 6, v - 14, 13, 3, color);
          }
        }
      }
      r(96, y, 5, 60, ink);
      r(97, y + 1, 3, 58, color);
      for (let j = 0; j < 6; j++) r(97, y + 5 + j * 10, 3, 4, white);
    }
    // Rippling pennants above the floodlights.
    r(87, 12, 2, 38, ink);
    for (let i = 0; i < 19; i++)
      r(89 + i, 13 + Math.sin(t * 5 - i * .35) * 2, 1, 12 - i * .5, color);
    c.restore();
  }
}

// The outside bowl shares the pitch coordinates and floodlight anchors.
// Draw once into the outdoor backing, behind the team terraces and flags.
function stadium(c: C) {
  const r = rect.bind(null,c);
  function shell(x:number,y:number,w:number,h:number,radius:number,color:string) {
    c.beginPath();
    c.roundRect(x,y,w,h,radius);
    c.fillStyle=color;
    c.fill();
  }
  shell(7,14,374,288,73,'#16304380');
  shell(3,6,378,294,72,ink);
  shell(6,8,372,289,69,'#42609a');
  // Faceted curtain wall follows the curved ends down to the entrance.
  for(const side of [0,1]){
    c.save();
    if(side){ c.translate(384,0); c.scale(-1,1); }
    for(let i=0;i<13;i++){
      const x=14+10*i;
      const base=296-Math.round(69-Math.sqrt(69**2-Math.max(0,75-x)**2));
      r(x,base-29,10,29,'#14284e');
      // At the round ends use the lower edge of the canopy over the
      // entire bay. The last three bays sit below the pitch instead.
      if(x<104) {
        const canopy=207+Math.sqrt(66**2-Math.max(0,68-(x+8))**2);
        const top=Math.ceil(canopy)+1;
        shopWindow(c,x+1,top,7,base-top-2,0,0);
      }
      r(x+8,base-27,2,27,'#dae9e9');
    }
    c.restore();
  }
  shell(2,0,380,273,66,ink);
  shell(4,2,376,269,64,'#f9f7de');
  shell(8,5,368,262,60,'#769fcd');
  shell(11,7,362,256,57,'#285ba1');
  shell(16,10,352,248,53,'#378cd6');
  // Roof ribs fan out at the corners. The open centre exposes both goals.
  c.save();
  c.beginPath();c.roundRect(11,7,362,256,57);c.clip();
  c.lineWidth=2;c.strokeStyle='#b8e4fa';
  for(let i=0;i<72;i++){
    const a=i*Math.PI/36;
    c.beginPath();c.moveTo(192,134);c.lineTo(192+260*Math.cos(a),134+224*Math.sin(a));c.stroke();
  }
  c.restore();
  shell(20,16,344,239,45,white);
  shell(23,19,338,233,42,ink);
  shell(27,22,330,226,39,'#35486c');
  for(const x of [30,291]){
    for(let j=0;j<3;j++)for(let i=0;i<8;i++){
      r(x+8*i,29+j*6,6,4,j===1?'#e45742':'#91bfea');
    }
  }
}

// The pitch ends at 103 and 281. Lay out both gates in field units
// outside those edges, without scaling the jambs or cutting into the grass.
function stadiumGates(c:C,t:number,night:number) {
  const r=rect.bind(null,c);
  // Three low lights between each door and the apron. The raised
  // pitch ends at y=287 and the apron starts eight units before x=144.
  for(const left of [104,248]){
    r(left,287,32,10,ink);
    for(let i=0;i<3;i++){
      const u=left+1+i*10;
      shopWindow(c,u,288,9,8,t+u*.018,night);
    }
  }
  for(const x of [78,283]){
    r(x,261,23,38,ink);
    r(x+1,263,21,34,'#ebdbb3');
    r(x+2,267,19,29,'#173663');
    for(let j=0;j<2;j++){
      const u=x+3+j*9;
      shopWindow(c,u,268,8,24,t+x*.018,night);
      r(u,292,8,3,'#417697');
      r(u+(j?1:6),283,1,5,'#ffde8c');
    }
    r(x+1,297,21,1,'#8baabc');
    r(x-1,260,25,7,ink);
    r(x,261,23,3,'#ee6543');
    r(x+1,264,21,1,white);
  }
}
const gardens = new Map<string, HTMLCanvasElement>();
function grounds(soccer: boolean, exterior: boolean) {
  const bowl=soccer && exterior;
  const key=bowl?'stadium':soccer?'pitch':exterior?'arena':'court';
  const old = gardens.get(key);
  if (old) return old;
  const tile = document.createElement('canvas');
  tile.width = 384;
  tile.height = 304;
  const c = tile.getContext('2d')!,
    r = rect.bind(null, c);
  c.fillStyle=groundFinish(c,soccer?'grass':'transit');
  if(bowl) stadium(c);
  else c.fillRect(0,0,384,304);
  if(exterior&&!soccer){
    r(0,0,384,304,'#175767');
    for(const side of [0,1]){
      c.save();
      if(side){c.translate(384,0);c.scale(-1,1)}
      r(5,16,36,272,ink);
      r(8,18,30,268,'#417c88');
      for(let y=21;y<282;y+=8)r(9,y,28,2,'#83b9ba');
      for(let row=0;row<3;row++)for(let i=0;i<20;i++){
        const x=10+row*10,y=30+i*12;
        if(i%5===4)continue;
        r(x,y,9,11,ink);
        r(x+1,y,7,9,(i+row)%5?'#2889ac':'#f3a448');
        r(x+1,y,2,9,'#b7e7e7');
        r(x+3,y+7,5,2,'#164f72');
      }
      for(const y of [6,293]){
        r(20,y,140,6,ink);
        for(let x=22;x<158;x+=6)r(x,y,2,5,'#578091');
        r(20,y,140,1,'#acd6cc');
      }
      c.restore();
    }
  }
  for (const x of floodColumns) {
    const side = x < 192 ? 1 : -1;
    c.save();
    c.translate(x, 0);
    c.scale(side, 1);
    // Outer back rails stand above the inward-facing seats. The steel
    // feet extend below each plank and cast onto the verge.
    r(-17, 42, 2, 222, ink);
    for (let i = 44; i < 263; i += 6) r(-16, i, 1, 3, '#9babb0');
    for (const y of [63, 121, 191]) {
      r(-12, y + 6, 25, 48, '#24413e80');
      for (const k of [3, 23, 42]) {
        r(-11, y + k - 6, 5, 14, ink);
        r(4, y + k, 5, 8, ink);
        r(5, y + k + 1, 2, 5, '#99a4ac');
      }
      r(-10, y, 21, 47, ink);
      for (let j = 0; j < 3; j++) {
        const u = -6 + j * 5;
        r(u, y + 1, 4, 44, '#be6c44');
        r(u, y + 1, 1, 44, '#ffcb82');
        r(u, y + 45, 4, 2, '#763d36');
      }
      r(-13, y - 8, 7, 48, ink);
      r(-12, y - 7, 5, 45, '#9e5739');
      r(-12, y - 7, 2, 45, '#ffbf6f');
      for (const k of [0, 22, 43]) {
        r(-14, y + k - 7, 8, 4, ink);
        r(-13, y + k - 6, 6, 2, '#8e98ac');
        r(-7, y + k, 17, 3, '#504054');
        r(-6, y + k, 15, 1, '#c6c1af');
      }
    }
    for (const y of floodFeet) {
      r(-5, y - 3, 11, 5, ink);
      r(-3, y - 31, 6, 32, ink);
      r(-2, y - 31, 2, 30, '#8997ad');
      r(-13, y - 40, 26, 20, ink);
      for (let i = 0; i < 6; i++) {
        const u = -8 + (i % 3) * 8,
          v = y - bulbRise - 4 + Math.floor(i / 3) * 8;
        r(u - 3, v - 2, 6, 5, '#9ba6bc');
        r(u - 2, v - 3, 4, 7, '#afb9c5');
        r(u - 2, v - 2, 4, 4, white);
      }
    }
    c.restore();
  }
  const edge = soccer ? 112 : 89,
    span = 384 - 2 * edge;
  r(edge - 9, 22, span + 18, 265, '#36544c');
  r(edge - 8, 21, span + 16, 262, soccer ? '#58a147' : '#856f69');
  c.fillStyle=groundFinish(c,soccer?'grass':'hearth');
  c.fillRect(edge-6,26,span+12,252);
  if (soccer) {
    for(let j=0;j<12;j++)
      r(edge-6,26+j*21,span+12,21,j%2?'#bced5955':'#39864133');
  } else {
    if(exterior){
      r(edge-8,21,span+16,263,'#103855');
      for(let x=edge-6;x<295+6;x+=4){
        const column=(x-edge+6)/4;
        r(x,26,4,252,['#dc935c','#e3a165','#efb575','#e5a56c'][column%4]);
        r(x,26,1,252,'#ffecb73d');
        for(let y=29+column*17%43;y<276;y+=43)r(x,y,4,1,'#83443655');
      }

      c.beginPath();c.arc(192,152,26,0,Math.PI*2);c.fillStyle='#14617c';c.fill();
    }else r(edge-6,26,span+12,252,'#bb653932');
    for (const x of [112, 272])
      for (const y of [6, 287]) {
        r(x - 2, y, 4, 11, ink);
        r(x - 13, y - 3, 26, 8, ink);
        for (let j = 0; j < 5; j++) r(x - 11 + j * 5, y - 2, 3, 5, '#be814d');
      }
    for (const x of [82, 301])
      for (const y of [45, 119, 216, 279]) {
        for (let i = 0; i < 5; i++) r(x + i * 2 - 4, y - (i % 3), 2, 3 + (i % 3), '#54774b');
      }
  }
  c.strokeStyle = white;
  c.lineWidth = 2;
  c.strokeRect(edge, 31, span, 242);
  r(edge - 1, 151, span + 2, 2, white);
  c.beginPath();
  c.ellipse(192, 152, 26, 26, 0, 0, 2 * Math.PI);
  c.stroke();
  for (const end of [0, 1]) {
    c.save();
    c.translate(192, end ? 273 : 31);
    if (end) c.scale(1, -1);
    if (soccer) {
      c.strokeRect(-58, 0, 116, 43);
      c.strokeRect(-34, 0, 68, 16);
      r(-1, 30, 3, 3, white);
      if(bowl){
        const angle=Math.asin(12/25);
        c.beginPath();c.arc(0,31,25,angle,Math.PI-angle);c.stroke();
        for(const d of [-1,1]){
          c.beginPath();c.arc(80*d,0,6,d===1?Math.PI/2:0,d===1?Math.PI:Math.PI/2);c.stroke();
        }
      }
    } else {
      r(-27, 1, 54, 53, exterior?'#176681':'#977c73');
      c.strokeRect(-27, 0, 54, 54);
      c.beginPath();
      c.ellipse(0, 54, 27, 26, 0, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      if(exterior){
        c.moveTo(85,0);c.lineTo(85,19);
        c.ellipse(0,19,85,74,0,0,Math.PI);c.lineTo(-85,0);
      }else c.ellipse(0, 0, 85, 96, 0, 0, Math.PI);
      c.stroke();
    }
    c.restore();
  }
  // Continue the playing surface behind the baseline. Leave the centre
  // socket clear and use straight, contrasting sideline access strips.
  if(soccer){
    r(edge-6,274,span+12,12,'#489242');
    for(const x of [edge,384-edge-2])r(x,273,2,10,white);
    if(bowl){
      r(136,287,112,13,ink);
      for(let j=0;j<14;j++)r(137+j*8,289,6,9,j%2?'#294b88':'#315995');
      r(136,287,112,1,white);
    }
  }else{
    r(edge-6,274,span+12,10,'#9b5736');
    r(129,284,126,17,'#274b63');
    r(129,284,126,2,'#83bfd0');
    for(const x of [134,215])for(let i=0;i<5;i++)r(x+i*8,291,6,2,'#6392a6');
  }
  hoop(c, 0, soccer);
  gardens.set(key, tile);
  return tile;
}
// Time is in seconds. Use one ball for the carry, pass, return, shot and recovery.
export function playAt(s: number, football: boolean, size = 1, pitch = 1) {
  const t = clamp(s / 6) * 6,
    run = clamp(t / 1.6),
    back = clamp((t - 4.6) / 1.4);
  const x = blend(192, 150, run - back),
    y = blend(287, 118, run - back);
  const flight = clamp((t - 3.1) / 0.9),
    jump = football || t >= 3.4 ? 0 : Math.sin(Math.PI * clamp((t - 2.8) / 0.6)) * 10;
  const rimX = football ? 212 : 192,
    rimY = football ? 25 : 29;
  // Feet stay at the path anchor. Carry, catch and release use the
  // character's projected hand height, while the rim stays on the board.
  const hand = ((football ? 4 : 14) * size) / pitch;
  const reach = 8 * size;
  const lift = football ? 0 : Math.min(30, 20 * size);
  const release = 118 - hand - lift;
  const bounce = t < 1.6 ? run * 4 : back * 3;
  const dribble = football || t === 6 ? 0 : Math.abs(Math.sin(bounce * Math.PI)) * Math.max(0, hand - 5);
  let bx = x + reach,
    by = y - hand + dribble;
  if (t >= 1.6 && t < 2.8) {
    const pass = 1 - Math.abs(t - 2.2) / 0.6;
    bx = blend(150 + reach, 244 - reach, pass);
    by = blend(118, 166, pass) - hand - (football ? 0 : Math.sin(pass * Math.PI) * 14);
  } else if (t >= 2.8 && t < 3.1) {
    by = 118 - hand - clamp((t - 2.8) / 0.3) * lift;
  } else if (t >= 3.1 && t < 4) {
    bx = blend(150 + reach, rimX, flight);
    by =
      blend(release, rimY, flight) -
      Math.sin(Math.PI * flight) * (football ? 9 : Math.min(35, (release + rimY) / 2 - 12));
  } else if (t >= 4 && t < 4.6) {
    const f = clamp((t - 4) / 0.6);
    bx = blend(rimX, 150 + reach, f);
    by = blend(rimY, 118 - hand, f) - (football ? 0 : Math.abs(Math.sin(f * Math.PI * 2)) * 13);
  }
  return { x, y, jump, bx, by };
}
// Two shots from opposite wings after the opening two possessions.
// Begin at the receiver's exact feet and finish in the exit lane.
export function soloShot(age: number, size: number, pitch: number, round=0, entryY=214) {
  const turn = age < period * 3 ? 0 : 1;
  const t = clamp((age - period * (2 + turn)) / period) * period;
  const wing = turn ? 232 : 139;
  const drive = clamp(t / 1.6);
  const x = blend(blend(turn ? 159 : 139, wing, drive), turn ? 160 : 159, clamp((t - 3.55) / .95));
  const y = blend(blend(turn ? 121 : entryY, 106, drive), turn ? 287 : 121, clamp((t - 3.55) / .95));
  const hand = 14 * size / pitch;
  const reach = Math.min(17, 8 * size);
  const flight = clamp((t - 2) / .8);
  const rebound = clamp((t - 2.8) / .75);
  const {rimX:rim,scored}=practiceAttempt(round,turn);
  const jump = 10 * Math.sin(Math.PI * clamp((t - 1.7) / .6));
  const bounce = t < 1.6 ? Math.sin(Math.PI * 4 * drive) : t > 3.55 ? Math.sin(Math.PI * 3 * (t - 3.55) / .95) : 0;
  const bx = blend(blend(x + reach, rim, flight), x + reach, rebound);
  const by = blend(blend(y - hand - jump + Math.abs(bounce) * (hand - 5), 29, flight), y - hand, rebound)
    - 21 * Math.sin(Math.PI * flight) + (scored ? 14 : -9) * Math.sin(Math.PI * rebound);
  return { x, y, bx, by, jump, t, scored, rim };
}

function rimResponse(c: C, y: number, age: number, scored: boolean) {
  if (age < 0 || age > .36) return;
  const pull = Math.sin(Math.PI * age / .36) * (scored ? 7 : 2);
  for (let k = -2; k <= 2; k++) {
    for (let j = 0; j < 11 + pull; j++)
      rect(c, 192 + k * (4 - j * .09) + Math.sin(j * .85 + k), y + j, 1, 1, white);
  }
  rect(c, 183, y, 19, 2, '#ff673c');
}

export function sports(
  c: C,
  football: boolean,
  t: number,
  agent?: AgentInfo,
  partner?: AgentInfo,
  actorSize = 1,
  rest?: { seat: number; time: number; friend?: AgentInfo },
  say?: (side: number, x: number, y: number) => void,
  pitch = 1,
  onMap = false,
  mark?: (id: string, x: number, y: number, onBench: boolean) => void,
  round = 0,
  unpaired = false,
  night = 0,
  reportScore?: (scores:readonly number[])=>void,
  schoolSide:readonly (AgentInfo|undefined)[] = [],
  hour=12,
) {
  if (!onMap) c.clearRect(0, 0, 384, 304);
  c.save();
  c.beginPath();
  c.roundRect(0, 0, 384, 304, 28);
  c.clip();
  c.drawImage(grounds(football,onMap), 0, 0);
  const sun=onMap?sportSun(hour):undefined;
  if(sun){
    const edge=football?106:83;
    courtWash(c,courtBanks,night,sun.wet&&!football,edge,26,384-edge*2,252,t);
  }
  if(football && onMap) stadiumGates(c,t,night);
  if(!onMap)c.restore();

  // Keep the seat rows and court clear as the tree crowns sway.
  for (const x of onMap ? [] : football ? [8, 376] : [16, 36, 349, 369])
    for (let y = 12; y <= 340; y += 31) {
      const tree = streetProp(x === 16 || x === 369 ? 'pine' : 'tree',x+500,y+300);
      c.save();
      c.translate(x, y);
      c.transform(1, 0, Math.sin(t * 1.7 + x * 0.07 + y * 0.04) * 0.045, 1, 0, 0);
      c.drawImage(tree.canvas, -tree.ax, -tree.ay,tree.width,tree.height);
      c.restore();
    }
  if(onMap)c.restore();
  const r = rect.bind(null, c);
  if (!agent && !partner) {
    if (football) terraces(c, t, -1);
    hoop(c, 1, football);
    return;
  }
  // An empty roster slot gets a stand-in without a clickable identity.
  actorSize = Math.min(actorSize, 2.375);
  const match = matchAt(t, football, round, actorSize, pitch);
  if (football) terraces(c, t, !rest && match.phase === 'score' ? match.team : -1);
  const { bx, by } = match;
  function actor(a: AgentInfo | number | undefined, x: number, y: number, pose: Pose, dir: Dir, j = 0, lean = 0, scale = actorSize, team = 0, goalie = false) {
    if (!a) return;
    if (typeof a !== 'number') mark?.(a.id, Math.round(x), Math.round(y - j), !!rest && (pose === 'sit' || pose === 'talk'));
    const appearance = typeof a === 'number' ? appearanceFromSeed(a) : appearanceFromSeed(a.seed, {
        look: a?.look,
        parts: a?.parts,
        sub: a?.kind === 'sub',
      });
    const s = characterSprite({
      appearance: onMap ? {...appearance,top:goalie?(team?'#bc89ff':'#fa735d'):teamColors[team],
        topAccent:goalie?teamColors[team]:team?'#183475':'#963924',
        topStyle:'tshirt',bottomStyle:'shorts',bottom:team?'#1e3662':'#572339',lanyard:null} : appearance,
      pose,
      dir,
      seated: pose === 'talk' || pose === 'sit',
      frame: Math.floor((t * (football ? 1120 : 1000)) / poseFrameDuration(pose)),
    });
    if(sun && pose!=='sit'){
      playerShadows(c,courtBanks,night,x,y,scale,400,sun);
      if(!football && sun.wet)courtMirror(c,s,x,y,scale,pitch,j);
    }
    c.fillStyle = '#21233b52';
    c.beginPath();
    c.ellipse(x, y, 7 * scale, 2 * scale, 0, 0, Math.PI * 2);
    c.fill();
    c.save();
    c.translate(Math.round(x), Math.round(y - j));
    c.imageSmoothingEnabled = false;
    c.scale(scale, scale / pitch);
    if (lean) c.rotate(lean);
    if(typeof a!=='number')roomSprite(c,a.id,s,0,0,pose==='sit'||pose==='talk');
    else paintCharacter(c,s,0,0);
    c.restore();
  }
  const practice = practiceStart;
  const solo = !football && unpaired && t >= practice;
  const scores = solo ? matchAt(practice, false, round).score : match.score;
  if(solo)for(const turn of [0,1]){
    const attempt=practiceAttempt(round,turn);
    if(t>=practice+turn*period+2.8&&attempt.scored)scores[0]+=attempt.points;
  }
  reportScore?.(scores);
  // Keep the entire display left of the north-west floodlight (x=53).
  if(onMap)scoreBoard(c,board.x,board.y,scores,board.scale,pitch);
  else scoreBoard(c,67,21,scores,Math.min(1.7,actorSize),pitch);
  if (agent && solo && t < finalWhistle) {
    const age = t - practice + 2 * period;
    const entryY=matchAt(practice,false,round,actorSize,pitch).players[0].y;
    const shot = soloShot(age, actorSize, pitch, round,entryY);
    if (shot.t > 2 && shot.t < 2.8) {
      const prev = soloShot(age - .14, actorSize, pitch, round,entryY);
      streak(c, shot.bx, shot.by, shot.bx - prev.bx, shot.by - prev.by, 4, 0);
    }
    const reaction = shot.t > 2.8 && shot.t < 3.55;
    actor(agent, shot.x, shot.y,
      shot.jump || reaction ? 'raise_hand' : shot.t < 1.6 || shot.t > 3.55 ? 'run' : 'use',
      shot.t > 3.55 && shot.scored ? 'down' : 'up', shot.jump);
    c.fillStyle = '#30213e62';
    c.beginPath();
    c.ellipse(shot.bx + 2, Math.max(43, shot.by + 9), 6, 2, 0, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.arc(shot.bx, shot.by, 5, 0, 2 * Math.PI);
    c.fillStyle = '#ff9236';
    c.fill();
    c.strokeStyle = ink;
    c.lineWidth = 1;
    c.stroke();
    rect(c, shot.bx - 4, shot.by, 9, 1, ink);
    rect(c, shot.bx, shot.by - 4, 1, 9, ink);
    rimResponse(c, 29, shot.t - 2.8, shot.scored);
    cityEffect(c, 'ball.rim', shot.rim, 29, shot.t - 2.8, shot.scored ? .75 : .36);
    hoop(c, 1, false);
    return;
  }
  if (match && t >= lockerAt) {
    hoop(c, 1, football);
    return;
  }
  if (rest) {
    const col = rest.seat % 2 ? 66 : 318,
      row = standRows[Math.floor(rest.seat / 2) % 3];
    const f = clamp(Math.min(1, rest.time / 1.5, (6 - rest.time) / 1.5));
    const facing = col === 66 ? 'right' : 'left';
    for (const d of [-1, 1]) {
      const player = d === 1 ? partner : agent;
      if (!player) continue;
      const start = unpaired ? undefined : match?.players[d === 1 ? 1 : 0];
      const talking = partner && agent && d === speaker(rest.time - 1.5, 1.5);
      // Two full-height sprites overlap on one short bench at street pitch.
      // Keep the pair on neighbouring planks, even if one returns to work.
      const seatY = d < 0 ? row : row === 147 ? 217 : 147;
      if (talking && f === 1) say?.(d, col, seatY);
      actor(
        player,
        blend(rest.time < 3 && start ? start.x : d === 1 ? 224 : 160, col, f),
        blend(rest.time < 3 && start ? start.y : 287, seatY, f),
        f < 1 ? 'walk' : talking ? 'talk' : 'sit',
        f < 1 ? ((col === 66) === rest.time < 3 ? 'left' : 'right') : facing,
      );
    }
    hoop(c, 1, football);
    return;
  }
  if (match) {
    const { players, owner, shooter, passer, team, phase, ground } = match;
    const celebrating = phase === 'score';
    if (!football || phase==='rebound' && !match.collected) {
      c.fillStyle = '#30213e62';
      c.beginPath();
      c.ellipse(bx + 2, ground, 6, 2, 0, 0, Math.PI * 2);
      c.fill();
    }
    function keeper(end:number){
      const k=keeperAt(match,end);
      const shirt=teamColors[1-end];
      // Keep both heads below the back rail even in the close-up view.
      actor(schoolSide[2+end]??7420+end,k.x,k.y,k.dive>.1?'stretch':'stand',end?'up':'down',0,k.direction*k.dive*.23,Math.min(actorSize,pitch*1.6),1-end,true);
      r(k.x-7,k.y-2,14,2,shirt);
      if(k.dive>.05){
        const x=blend(k.x,k.gloveX,k.dive),y=blend(k.y-10,k.gloveY,k.dive);
        c.beginPath();
        c.moveTo(k.x+k.direction*4,k.y-11);
        c.lineTo(x,y);
        c.strokeStyle=ink;c.lineWidth=6;c.stroke();
        c.strokeStyle=shirt;c.lineWidth=3;c.stroke();
        r(x-4,y-4,9,8,ink);
        r(x-3,y-3,7,5,white);
        r(x-2,y+2,5,2,shirt);
      }
    }
    if(football&&onMap)keeper(0);
    const order = [0, 1, 2, 3].sort((a, b) => players[a].y - players[b].y);
    for (const i of order) {
      const player = i === 0 ? agent : i === 1 ? partner : schoolSide[i-2];
      const { x: u, y: v } = players[i];
      const shooting = phase!=='counter' && i === shooter && match.t >= 2.25 && match.t < 2.95;
      const challenge = i === match.defender && match.contest > .08;
      const pose: Pose =
        phase==='counter' ? i===owner && match.t<1.65 ? 'use' : 'run' :
        challenge ? football ? 'use' : 'stretch' :
        phase === 'rebound' ?
          i===match.receiver&&match.reboundLift>2?'raise_hand':match.collected&&i===match.receiver?'use':'run' :
        celebrating && (i >> 1) === team
          ? 'cheer'
          : shooting && !football
            ? 'raise_hand'
            : (phase === 'pass' && i === passer) || shooting
              ? 'use'
              : match.t < 2.6
                ? 'run'
                : 'stand';
      const facing: Dir =
        phase==='counter' ? i===owner ? team?'up':'down' : by<v?'up':'down' :
        match.outletPass && i===match.receiver ? 'left' :
        phase==='rebound' && (!match.collected || match.outletPass) ?
          Math.abs(bx-u)>Math.abs(ground-v)?bx<u?'left':'right':ground<v?'up':'down':
        i === match.receiver && (phase === 'rebound' || phase === 'score')
          ? team
            ? 'down'
            : 'up'
          : phase === 'pass' && i === passer
            ? 'right'
            : phase === 'pass' && i === shooter
              ? 'left'
              : match.t < 2.95
                ? team
                  ? 'down'
                  : 'up'
                : by < v
                  ? 'up'
                  : 'down';
      const lift = shooting ? match.jump : i===match.receiver && match.reboundLift ? match.reboundLift : challenge && !football ? 13 * match.contest : 0;
      const color = teamColors[i >> 1];
      c.beginPath();
      c.ellipse(u, v, 9 * actorSize, 3 * actorSize, 0, 0, Math.PI * 2);
      c.strokeStyle = color;
      c.lineWidth = i === owner ? 3 : 1;
      c.stroke();
      const side = i % 2 ? -1 : 1;
      const kick = football && shooting ? Math.sin(Math.PI * (match.t - 2.25) / .7) : 0;
      // Lean into a kick around the support foot. Use the same feet for hit
      // testing, the elliptical ground mark, and the boot's follow-through.
      actor(player ?? (football ? 7320 : 7050) + i, u, v, pose,
        challenge ? team ? 'up' : 'down' : facing, lift, side * kick * .26,actorSize,i>>1);
      if (kick > 0) {
        const boot = u + side * actorSize * (4 + 5 * kick);
        const toe = v - 4 * actorSize * kick;
        r(boot - 4, toe - 3, 9, 5, ink);
        r(boot - 3, toe - 2, 7, 2, color);
      }
      if (
        agent &&
        partner &&
        phase!=='counter' && team === 0 &&
        ((i === 0 && match.t < 1.6) || (i === 1 && match.t >= 1.8 && match.t < 3.4))
      )
        say?.(i === 0 ? -1 : 1, u, v - lift);
    }
    if(football&&onMap)keeper(1);
    if (phase === 'pass' || phase === 'shot') {
      const prev = matchAt(t - .17, football, round, actorSize, pitch);
      streak(c, bx, by, bx - prev.bx, by - prev.by, 5, team);
    }
    if (phase === 'shot' && match.t < 3.1) {
      const release = matchAt(t - (match.t - 2.6)/match.tempo, football, round, actorSize, pitch);
      impact(c, release.bx, release.by, match.t - 2.6, .48);
      strike(c, release.bx, release.by, Math.atan2(match.rimY - release.by, match.rimX - release.bx),
        match.t - 2.6, team);
    }
    if(!football)hoop(c,1,false);
  }
  c.beginPath();
  c.save();
  c.translate(bx, by);
  const ballSize = Math.min(1.35, actorSize);
  c.scale(ballSize, ballSize / pitch);
  c.rotate(t * 7);
  c.translate(-bx, -by);
  c.arc(bx, by, 5, 0, 7);
  c.fillStyle = football ? white : '#ff9236';
  c.fill();
  c.strokeStyle = ink;
  c.lineWidth = 1;
  c.stroke();
  if (football) {
    r(bx - 2, by - 2, 4, 4, ink);
    r(bx + 2, by + 2, 2, 2, ink);
  } else {
    r(bx - 4, by, 9, 1, ink);
    r(bx, by - 4, 1, 9, ink);
  }
  c.restore();
  if(football)hoop(c,1,true);
  if (!football) rimResponse(c, match.rimY, match.t - 3.45, match.scored);
  if (football) impact(c, match.rimX, match.rimY, match.t - 3.45, match.scored ? 0.75 : 0.36);
  else cityEffect(c, 'ball.rim', match.rimX, match.rimY, match.t - 3.45, match.scored ? 0.75 : 0.36);
}

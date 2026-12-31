import { impact } from '../../art/town/clips';
import { scoreBoard, streak, strike } from './sportEffects';
import type { Dir, Pose } from '../../art';
import type { AgentInfo } from '../../../../shared/types';

// Serve, receive, set and return. The near side finishes down the line.
const lanes = [[99,138], [141,49], [65,58], [157,127]];
// Alternate line attacks, a cross-court smash and the short tip. Every
// contact is shared by the incoming ball, outgoing ball and receiving feet.
const rallies = [
  { touches: [3, 1, 2, 0, 3], landing: [83, 55], arc: 26 },
  { touches: [0, 2, 1, 0, 3], landing: [151, 73], arc: 13 },
  { touches: [0, 1, 2, 3, 0], landing: [48, 69], arc: 18 },
  { touches: [3, 2, 1, 0, 3], landing: [166, 47], arc: 8 },
  { touches: [0, 2, 1, 3, 0], landing: [123, 80], arc: 30 },
];

// A deciding rally after four six-point rotations. A long ball loses the point.
const misses = new Set([1, 3, 5, 6, 8, 9, 11, 14, 16, 18, 19, 23]);
export function setAt(age: number) {
  const turn = Math.floor(age / 6) % 25;
  const elapsed = age % 6;
  const total = turn + Number(elapsed >= 5);
  let away = 0;
  for (const miss of misses) if (miss < total) away++;
  return { elapsed, pattern: (turn + Math.floor(turn / 6)) % rallies.length, long: misses.has(turn), score: [total - away, away] };
}

export function volleyAt(seconds: number, size: number, long = false, pattern = 0) {
  const rally = rallies[pattern];
  const leg = Math.min(4, Math.floor(seconds));
  const u = Math.min(1, seconds - leg);
  function contact(i: number) {
    if (i === 5) return long ? [29, 49] : rally.landing;
    const slot = rally.touches[i];
    const [x,y] = lanes[slot];
    const height = Math.min(35, size * 19);
    const lift = i === 4 ? 12 : i === 1 || i === 3 ? 0 : 5;
    return [x + (slot === 0 || slot === 2 ? 5 : -5), y - height - lift];
  }
  const [x0, y0] = contact(leg);
  const [x1, y1] = contact(leg + 1);
  const arc = leg === 1 ? 7 : leg === 4 ? rally.arc : leg === 3 ? 42 : 32;
  const x = x0 + (x1 - x0) * u;
  const y = y0 + (y1 - y0) * u - Math.sin(Math.PI * u) * arc;
  return { x, y, x0, y0, leg, u };
}

// Render and hit testing use the same positions, even for offscreen courts.
export function volleyActors(age:number,height:number,fanX:number,
  actor:(x:number,y:number,pose:Pose,dir:Dir,slot:number,lean:number,groundY:number)=>void){
  const {elapsed,pattern,long}=setAt(age);
  const {touches}=rallies[pattern];
  const {x,leg,u}=volleyAt(elapsed,height,long,pattern);
  const scored=elapsed>=5;
  // A courtside fan stays outside the west boundary and the landing zone.
  actor(fanX, 134, scored ? 'cheer' : 'stand', 'right', 4, 0, 134);
  for (const slot of [1, 2, 3, 0]) {
    const [px, py] = lanes[slot];
    const front = slot === 0 || slot === 3;
    const move = Math.sin(Math.PI * u);
    const dig = !scored && (touches[1] === slot || touches[3] === slot)
      ? Math.max(0, 1 - Math.abs(elapsed - (touches[1] === slot ? 1 : 3)) / .36) : 0;
    const spike = touches[4] === slot && elapsed > 3;
    const contact = touches[leg] === slot ? 1 - u : touches[leg + 1] === slot && leg < 4 ? u : 0;
    const lift = (spike ? 12 : 5) * Math.max(0, (contact - .72) / .28) * (1 - dig);
    const chaser = leg === 4 && !front && (slot === (long || pattern === 0 ? 2 : 1));
    const chase = chaser ? Math.sin(Math.PI * Math.min(1, (elapsed - 4) / 2)) : 0;
    const pxNow = px + (x - px) * move * .25 + chase * (long || pattern === 0 ? -13 : 11);
    const pyNow = py - lift + (front ? -9 : 6) * move + chase * 10;
    const pose = scored ? front !== long ? 'cheer' : 'stand' : lift ? 'raise_hand' : 'run';
    const lean = (slot % 2 ? -1 : 1) * (.5 * dig + .32 * chase);
    actor(pxNow, pyNow, dig ? 'use' : pose, front ? 'up' : 'down', slot, lean, pyNow + lift);
  }
}

export function volleyball(
  c: CanvasRenderingContext2D, age: number, height: number,
  actor: (x: number, y: number, pose: Pose, dir: Dir, player: AgentInfo | number, lean: number, groundY: number, slot: number) => void,
  near?: AgentInfo, far?: AgentInfo, projection?: {pitch:number;boardX:number;boardY:number;fanX:number;boardScale?:number},
) {
  const pitch=projection?.pitch??1;
  const { elapsed, pattern, long, score } = setAt(age);
  const { touches } = rallies[pattern];
  const {x, y, x0, y0, leg, u} = volleyAt(elapsed, height, long, pattern);
  const scored = elapsed >= 5;
  // Project the shadow onto the sand between successive players' feet.
  // A ball that has landed stays on its own shadow through the reset.
  if(projection){
    const from=lanes[touches[leg]][1],to=leg===4?(long?49:rallies[pattern].landing[1]):lanes[touches[leg+1]][1];
    const ground=from+(to-from)*u;
    const spread=Math.min(1,Math.max(0,ground-y)/55);
    c.fillStyle='rgba(75,42,45,'+(.35-.2*spread)+')';
    c.beginPath();c.ellipse(x,ground,5+2*spread,1.8,0,0,Math.PI*2);c.fill();
  }
  volleyActors(age,height,projection?.fanX ?? 17,(px,py,pose,dir,slot,lean,ground)=>{
    const guest = slot === 0 ? near : slot === 1 ? far : undefined;
    actor(px,py,pose,dir,guest ?? (slot===4?9120:9100+slot),lean,ground,slot);
  });
  // Keep the original court coordinates for the actors. Undo the
  // ground projection for upright digits, circular effects and the ball.
  c.save();
  c.scale(1,1/pitch);
  if(projection)scoreBoard(c,projection.boardX,projection.boardY*pitch,score,projection.boardScale??.9);
  else scoreBoard(c,35,14,score,.6);
  if (scored) {
    impact(c, x, y*pitch, elapsed - 5, .82);
  } else {
    impact(c, x0, y0*pitch, u, leg === 4 ? .8 : .42);
    if (leg === 4) strike(c, x0, y0*pitch, Math.atan2((y - y0)*pitch, x - x0), u, 0);
    const prev = volleyAt(Math.max(leg, elapsed - .16), height, long, pattern);
    streak(c, x, y*pitch, x - prev.x, (y - prev.y)*pitch, 4, leg === 1 || leg === 2 ? 1 : 0);
  }
  c.translate(x, y*pitch);
  c.rotate(elapsed * 6);
  c.beginPath();
  c.arc(0, 0, 5, 0, Math.PI * 2);
  c.fillStyle = '#fff6da';
  c.fill();
  c.lineWidth = 1;
  c.strokeStyle = '#30253e';
  c.stroke();
  c.clip();
  for (const color of ['#ee6843', '#1288bd', '#ffbc38']) {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(3, -1, 4, -5);
    c.lineTo(1, -5);
    c.quadraticCurveTo(2, -3, 0, 0);
    c.fill();
    c.rotate(Math.PI * 2 / 3);
  }
  c.restore();
}

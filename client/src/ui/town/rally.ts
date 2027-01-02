import {roomSprite} from './roomImpact';
import { appearanceFromSeed, characterSprite, furnitureSprites, poseFrameDuration } from '../../art';
import type { AgentInfo } from '../../../../shared/types';
import { impact } from '../../art/town/clips';
import { scoreBoard, streak, teamColors } from './sportEffects';

// The fourth return goes wide. Alternate service after a short celebration.
export function rallyAt(ms: number) {
  const point = Math.floor(ms / 5000) % 7;
  const age = ms % 5000;
  const leg = Math.min(3, Math.floor(age / 1100));
  const direction = (point + leg) % 2 ? -1 : 1;
  const u = Math.min(1, (age - leg * 1100) / 1100);
  const wide = leg === 3 ? Math.max(0, 2 * u - 1) : 0;
  const x = direction * (46 * u - 23 + wide * 15);
  const y = -4 - 6 * Math.abs(Math.sin(2 * Math.PI * u)) + wide * 11;
  const ended = age >= 4400;
  const total = point + Number(ended);
  return { x, y, direction, u, ended, score: [Math.floor(total / 2), Math.ceil(total / 2)] };
}

// Waterfront singles. Service changes every two points and at every
// point after deuce. Alternate opening server across a repeating fixture.
function clubGames(){
  const games=[];
  let start=0;
  for(let game=0;game<4;game++){
    const score=[0,0];
    for(let n=0;Math.max(...score)<11||Math.abs(score[0]-score[1])<2;n++){
      const server=(game+(n<20?Math.floor(n/2):n-20))%2;
      const duration=560+((n*17+game*23)%6)*48;
      // Deuce exchanges end with two consecutive points for one side.
      const legs=n>=20?5+(n-20)%2:3+(n*7+game*2+Math.floor(n/5))%8;
      const winner=(server+legs-1)%2;
      const end=start+duration*legs;
      const before=score.slice();
      score[winner]++;
      const final=score[winner]>=11&&score[winner]-score[1-winner]>=2;
      games.push({start,end,duration,legs,server,before,after:score.slice()});
      start=end+(final?2600:950);
    }
  }
  return {games,cycle:start};
}
const club=clubGames();
export function clubRallyAt(ms:number){
  const time=Math.max(0,ms)%club.cycle;
  const point=club.games.findLast(p=>p.start<=time)!;
  const {start,end,duration,legs,server}=point;
  const leg=Math.min(legs-1,Math.floor((time-start)/duration));
  const direction=(server+leg)%2?-1:1;
  const u=Math.min(1,(time-start-leg*duration)/duration);
  const wide=leg===legs-1?Math.max(0,2*u-1):0;
  // A low net crossing and one bounce on the receiver's half.
  const bounce=leg===0?Math.abs(Math.sin(3*Math.PI*u))*.75:
    u<.72?Math.sin(Math.PI*u/.72):.6*Math.sin(Math.PI*(u-.72)/.28);
  return {x:direction*(46*u-23+wide*15),y:-4-6*bounce+wide*11,
    direction,u,ended:time>=end,score:time>=end?point.after:point.before,duration,server};
}

export function rally(
  c: CanvasRenderingContext2D,
  ms: number,
  left?: AgentInfo,
  right?: AgentInfo,
  mark?: (id: string, x: number, y: number) => void,
  exterior=false,
) {
  const table = furnitureSprites('pingpong_table');
  for (const s of [table.base, table.front]) if (s) c.drawImage(s.canvas, -s.ax, 16 - s.ay);
  if (!left && !right) return;
  const frame=exterior?clubRallyAt(ms):rallyAt(ms);
  const { x, y, direction, u, ended, score } = frame;
  scoreBoard(c, 0, 12, score, .48);
  for (const d of [-1, 1]) {
    const a = d < 0 ? left : right;
    const px = d * (32 + 3 * Math.sin(Math.PI * u));
    const py = 5 + 2 * d * direction * Math.sin(Math.PI * u);
    const pose = ended && d !== direction ? 'cheer' : 'play';
    if (a) mark?.(a.id, px, py);
    const appearance = appearanceFromSeed(a?.seed ?? 8200 + d, {
        look: a?.look,
        parts: a?.parts,
        sub: a?.kind === 'sub',
      });
    const s = characterSprite({
      appearance:exterior?{...appearance,top:teamColors[d<0?0:1],bottomStyle:'shorts',topStyle:'tshirt',lanyard:null}:appearance,
      pose,
      dir: d < 0 ? 'right' : 'left',
      held: 'none',
      frame: Math.floor((ms + (d > 0 ? 1100 : 0)) / poseFrameDuration(pose)),
    });
    c.save();
    c.imageSmoothingEnabled = false;
    c.fillStyle = '#2223414d';
    c.beginPath();
    c.ellipse(px, py, 7, 2, 0, 0, 2 * Math.PI);
    c.fill();
    if(a)roomSprite(c,a.id,s,Math.round(px),Math.round(py));
    else c.drawImage(s.canvas, Math.round(px) - s.ax, Math.round(py) - s.ay);
    c.restore();
  }
  if (ended) return;
  const duration='duration' in frame ? Number(frame.duration) : 1100;
  const prev = (exterior?clubRallyAt:rallyAt)(ms - Math.min(135, u * duration));
  streak(c, x, y, x - prev.x, y - prev.y, 1, direction > 0 ? 0 : 1);
  impact(c, -direction * 23, -4, u * duration / 1000, .24);
  c.fillStyle = '#27335188';
  c.fillRect(Math.round(x) - 1, -3, 3, 1);
  c.fillStyle = '#ffffff';
  c.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3);
}

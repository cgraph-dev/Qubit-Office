import { impact } from './clips';
import { scoreBoard, streak } from './sportEffects';
import type { Dir, Pose } from '../../art';
import type { AgentInfo } from '../../../../shared/types';

// Serve, receive, set and return. The near side finishes down the line.
const lanes = [[99,138], [141,49], [65,58], [157,127]];
const touches = [0, 1, 2, 3, 0, 2];

export function volleyAt(seconds: number, size: number) {
  const leg = Math.min(4, Math.floor(seconds));
  const u = Math.min(1, seconds - leg);
  function contact(i: number) {
    const slot = touches[i];
    const [x,y] = lanes[slot];
    const height = Math.min(35, size * 19);
    return i === 5 ? [48, 69] : [x + (slot === 0 || slot === 2 ? 5 : -5), y - height - 5];
  }
  const [x0, y0] = contact(leg);
  const [x1, y1] = contact(leg + 1);
  const arc = leg === 1 ? 7 : leg === 4 ? 18 : 32;
  const x = x0 + (x1 - x0) * u;
  const y = y0 + (y1 - y0) * u - Math.sin(Math.PI * u) * arc;
  return { x, y, x0, y0, leg, u };
}

export function volleyball(
  c: CanvasRenderingContext2D, elapsed: number, height: number,
  actor: (x: number, y: number, pose: Pose, dir: Dir, player: AgentInfo | number) => void,
  near?: AgentInfo, far?: AgentInfo,
) {
  if (!near && !far) return;
  const {x, y, x0, y0, leg, u} = volleyAt(elapsed, height);
  const scored = elapsed >= 5;
  for (const slot of [1, 2, 3, 0]) {
    const [px, py] = lanes[slot];
    const front = slot === 0 || slot === 3;
    const guest = slot === 0 ? near : slot === 1 ? far : undefined;
    const move = Math.sin(Math.PI * u);
    const contact = touches[leg] === slot ? 1 - u : touches[leg + 1] === slot && leg < 4 ? u : 0;
    const lift = 5 * Math.max(0, (contact - .72) / .28);
    const pose = scored ? front ? 'cheer' : 'stand' : lift ? 'raise_hand' : 'run';
    actor(px + (x - px) * move * .18, py - lift, pose, front ? 'up' : 'down', guest ?? 9100 + slot);
  }
  scoreBoard(c, 111, 16, [Number(scored), 0], .9);
  if (scored) {
    impact(c, x, y, elapsed - 5, .82);
  } else {
    impact(c, x0, y0, u, .42);
    const prev = volleyAt(Math.max(leg, elapsed - .16), height);
    streak(c, x, y, x - prev.x, y - prev.y, 4, leg === 1 || leg === 2 ? 1 : 0);
  }
  c.save();
  c.translate(x, y);
  c.rotate(elapsed * 6);
  c.fillStyle = '#393246';
  c.fillRect(-5, -4, 10, 9);
  c.fillStyle = '#fff0c8';
  c.fillRect(-4, -3, 8, 7);
  c.fillStyle = '#ef7043';
  c.fillRect(-2, -3, 3, 7);
  c.restore();
}

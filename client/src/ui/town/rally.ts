import { appearanceFromSeed, characterSprite, furnitureSprites, poseFrameDuration } from '../../art';
import type { AgentInfo } from '../../../../shared/types';
import { impact } from '../../art/town/clips';
import { scoreBoard, streak } from './sportEffects';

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

export function rally(
  c: CanvasRenderingContext2D,
  ms: number,
  left?: AgentInfo,
  right?: AgentInfo,
  mark?: (id: string, x: number, y: number) => void,
) {
  const table = furnitureSprites('pingpong_table');
  for (const s of [table.base, table.front]) if (s) c.drawImage(s.canvas, -s.ax, 16 - s.ay);
  if (!left && !right) return;
  const { x, y, direction, u, ended, score } = rallyAt(ms);
  scoreBoard(c, 0, 12, score, .48);
  for (const d of [-1, 1]) {
    const a = d < 0 ? left : right;
    const px = d * (32 + 3 * Math.sin(Math.PI * u));
    const py = 5 + 2 * d * direction * Math.sin(Math.PI * u);
    const pose = ended && d !== direction ? 'cheer' : 'play';
    if (a) mark?.(a.id, px, py);
    const s = characterSprite({
      appearance: appearanceFromSeed(a?.seed ?? 8200 + d, {
        look: a?.look,
        parts: a?.parts,
        sub: a?.kind === 'sub',
      }),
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
    c.drawImage(s.canvas, Math.round(px) - s.ax, Math.round(py) - s.ay);
    c.restore();
  }
  if (ended) return;
  const prev = rallyAt(ms - Math.min(135, u * 1100));
  streak(c, x, y, x - prev.x, y - prev.y, 1, direction > 0 ? 0 : 1);
  impact(c, -direction * 23, -4, u * 1.1, .24);
  c.fillStyle = '#27335188';
  c.fillRect(Math.round(x) - 1, -3, 3, 1);
  c.fillStyle = '#ffffff';
  c.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3);
}

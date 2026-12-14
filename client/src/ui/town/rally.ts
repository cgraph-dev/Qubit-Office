import { appearanceFromSeed, characterSprite, furnitureSprites, poseFrameDuration } from '../../art';
import type { AgentInfo } from '../../../../shared/types';
import { drawRallyBall } from '../../world/render/rallyBall';

// Same furniture anchor, player separation and bounce clock as the HQ lounge.
export function rally(
  c: CanvasRenderingContext2D,
  ms: number,
  left?: AgentInfo,
  right?: AgentInfo,
  mark?: (id: string, x: number, y: number) => void,
) {
  const table = furnitureSprites('pingpong_table');
  for (const s of [table.base, table.front]) if (s) c.drawImage(s.canvas, -s.ax, 16 - s.ay);
  for (const d of [-1, 1]) {
    const a = d < 0 ? left : right;
    if (!a) continue;
    mark?.(a.id, d * 32, 5);
    const s = characterSprite({
      appearance: appearanceFromSeed(a.seed, {
        look: a?.look,
        parts: a?.parts,
        sub: a?.kind === 'sub',
      }),
      pose: 'play',
      dir: d < 0 ? 'right' : 'left',
      held: 'none',
      frame: Math.floor((ms + (d > 0 ? 1100 : 0)) / poseFrameDuration('play')),
    });
    c.save();
    c.imageSmoothingEnabled = false;
    c.fillStyle = '#2223414d';
    c.beginPath();
    c.ellipse(d * 32, 5, 7, 2, 0, 0, 2 * Math.PI);
    c.fill();
    c.drawImage(s.canvas, d * 32 - s.ax, 5 - s.ay);
    c.restore();
  }
  if (left && right) drawRallyBall(c, -32, 32, 5, ms);
}

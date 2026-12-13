import { appearanceFromSeed, characterSprite, poseFrameDuration, type Pose } from '../../art';
import type { AgentInfo } from '../../../../shared/types';
export const desks = [54, 160, 266];
export function interior(
  c: CanvasRenderingContext2D,
  agents: (AgentInfo | undefined)[],
  selected: number,
  layout: number,
  time: number,
  palette?: string[],
) {
  const ink = '#24253b',
    gold = '#ffd589',
    wood = '#a35842',
    trim = '#663b3b';
  const accent = palette?.[0] ?? ['#247573', '#426996', '#995576', '#426c58'][layout];
  function r(x: number, y: number, w: number, h: number, color: string) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function box(x: number, y: number, w: number, h: number, color: string) {
    r(x, y, w, h, ink);
    r(x + 1, y + 1, w - 2, h - 2, color);
    r(x + 2, y + 1, w - 4, 2, '#ffffff40');
    r(x + 1, y + h - 4, w - 2, 3, '#15193140');
  }
  function plant(x: number, y: number) {
    box(x, y, 16, 14, '#dc8054');
    for (let j = 0; j < 5; j++)
      box(x - 6 + j * 5, y - 10 - (j % 2) * 8, 9, 14, j % 2 ? '#488b65' : '#86b965');
  }
  r(0, 0, 384, 160, ink);
  for (let y = 40; y < 160; y += 12)
    for (let x = 0; x < 384; x += 24)
      r(
        x,
        y,
        23,
        11,
        layout === 0 ? ((x / 24 + (y - 40) / 12) % 2 ? '#d8bc91' : '#dfc99e') : (palette?.[1] ?? '#b48368'),
      );
  if (palette) for (let j = 0; j < 10; j++) r(0, 40 + j * 12, 384, 1, '#ffffff28');
  box(0, 0, 384, 43, accent);
  for (const x of [18, 314]) {
    box(x, 4, 52, 35, trim);
    for (let j = 0; j < 2; j++)
      for (let k = 0; k < 8; k++)
        box(x + 3 + k * 6, 7 + j * 15, 6, 13, ['#dc936b', '#729ab5', '#e8be77', '#a2626a'][(j + k) % 4]);
  }
  for (const x of [88, 246]) {
    box(x, 3, 50, 37, '#e6cc98');
    box(x + 4, 6, 42, 29, '#80c6d9');
    r(x + 24, 6, 2, 28, ink);
    r(x + 5, 20, 40, 2, ink);
    r(x + 7, 9, 9, 2, '#e4f8fa');
  }
  if (layout === 0) {
    box(151, 3, 82, 33, ink);
    for (let j = 0; j < 5; j++) {
      const x = 161 + j * 15;
      r(x - 4, 16, 9, 3, gold);
      r(x - 1, 13, 3, 9, gold);
      r(x - 3, 20, 2, 2, gold);
      r(x + 2, 20, 2, 2, gold);
    }
  } else {
    box(147, 4, 90, 31, '#ebe6cd');
    for (let j = 0; j < 6; j++) r(156 + 12 * j, 28 - j * 3, 8, 2 + j * 3, accent);
  }
  for (const x of [12, 356]) {
    plant(x, 60);
    plant(x, 126);
  }
  box(49, 113, 286, 43, accent);
  r(54, 118, 276, 1, gold);
  r(54, 150, 276, 1, gold);
  if (layout === 0) box(38, 89, 308, 27, wood);
  for (const [i, x] of desks.entries()) {
    const a = agents[i];
    box(x + 19, 61, 26, 34, '#593e50');
    if (a) {
      const pose: Pose =
        a.status === 'waiting'
          ? 'raise_hand'
          : a.status === 'working'
            ? 'type'
            : a.status === 'shell'
              ? 'wait'
              : 'sit';
      const s = characterSprite({
        appearance: appearanceFromSeed(a.seed, { look: a.look, parts: a.parts, sub: a.kind === 'sub' }),
        dir: 'down',
        pose,
        seated: true,
        frame: Math.floor(time / poseFrameDuration(pose)),
      });
      c.drawImage(s.canvas, x + 32 - s.ax, 90 - s.ay);
    }
    box(x - 8, 86, 80, 25, wood);
    box(x - 9, 85, 82, 13, '#dc9e69');
    box(x, 75, 24, 16, ink);
    r(x + 3, 78, 18, 9, a ? '#69bce2' : '#59617a');
    r(x + 9, 90, 6, 3, ink);
    box(x + 38, 89, 16, 7, '#eee3ce');
    box(x + 57, 82, 8, 10, gold);
    if (i === selected) {
      r(x - 8, 111, 80, 3, gold);
      for (let k = 0; k < 4; k++) r(x + 28 + k, 46 + k, 9 - 2 * k, 1, gold);
    }
  }
}

import { contact } from './airEffects';
import type { DayPhase } from '../../world/render/daylight';

// Art coordinates. The second quadratic reach of Firefly River, upstream of the trail.
export type Species = 'otter' | 'fox' | 'owl';
export function wildlifeAt(
  phase: DayPhase,
  t: number,
): { kind: Species; x: number; y: number; facing: number } {
  if (phase === 'dia') {
    const u = 0.58 - 0.31 * Math.cos(t * 0.55);
    return {
      kind: 'otter',
      x: 98 + 36 * u - 73 * u * u,
      y: 77 + 48 * u + 25 * u * u,
      facing: Math.sin(t * 0.55) > 0 ? -1 : 1,
    };
  }
  if (phase === 'amanhecer' || phase === 'entardecer') {
    // Stay on the north lip of the clearing, outside the fire ring.
    return { kind: 'fox', x: 128 + 5 * Math.sin(t * 0.75), y: 134, facing: Math.cos(t * 0.75) > 0 ? 1 : -1 };
  }
  return { kind: 'owl', x: 126, y: 138, facing: 1 };
}

export function paintWildlife(c: CanvasRenderingContext2D, phase: DayPhase, t: number) {
  const { kind, x, y, facing } = wildlifeAt(phase, t);
  c.save();
  c.translate(2 * x, 2 * y);
  c.scale(facing, 1);
  wildlifeSprite(c, kind, t);
  c.restore();
  return { kind, x, y };
}

export function wildlifeSprite(c: CanvasRenderingContext2D, kind: Species, t: number) {
  const ink = '#322635',
    cream = '#fff0cc';
  const r = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  c.save();

  if (kind !== 'otter') contact(c, 0, 0, kind === 'fox' ? 10 : 6);
  if (kind === 'otter') {
    // Surface after a short dive with a silver fish. Keep the wake on the river.
    const u = t % 8;
    const dive = Math.max(0, Math.min(1, (u - 3) * 2, (5 - u) * 2));
    if (u > 3 && u < 5.6) {
      for (let i = 0; i < 5; i++) {
        const f = (u + i * .2) % 1;
        r(-8 + i * 4, -f * 8, 2, 1, '#eaffff');
      }
    }
    const ripple = (t * 1.5) % 1;
    for (const side of [-1, 1]) {
      r(-9 - ripple * 4, side * (3 + ripple * 2), 9, 1, '#bdffffae');
      r(-3, side * 3, 9, 1, '#f3ffff');
    }
    c.globalAlpha *= 1 - dive;
    c.translate(0, Math.sin(t * 4) + dive * 3);
    c.scale(1, 1 - dive * .9);
    r(-13, -2 + Math.sin(t * 6), 7, 2, ink);
    r(-8, -4, 12, 6, ink);
    r(-7, -3, 10, 4, '#965136');
    r(0, -8, 9, 9, ink);
    r(1, -7, 7, 7, '#c27c4c');
    r(1, -9, 3, 3, ink);
    r(2, -8, 2, 2, '#ecad79');
    r(6, -8, 2, 1, '#ebae76');
    r(-6, -3, 5, 1, '#d58a57');
    r(2, -4, 2, 1, '#ffbe89');
    r(3, -2, 3, 1, cream);
    r(5, -6, 2, 2, ink);
    r(5, -6, 1, 1, '#fff');
    r(5, -3, 6, 3, cream);
    r(9, -4, 2, 2, ink);
    r(-4, 1, 14, 1, '#8de6ed');
    if (u >= 4.5 && u < 7) {
      r(7, -1, 5, 2, '#c7eff1');
      r(6, 0, 1, 1, ink);
      r(12, -2, 2, 4, '#73bed9');
    }
  } else if (kind === 'fox') {
    const pounce = Math.max(0, Math.sin(t * 3 - 1)) ** 6;
    const moth = 16 - 4 * pounce;
    r(moth, -13 + Math.sin(t * 3), 1, 3, ink);
    for (const dx of [-2, 1]) r(moth + dx, -14 + Math.sin(t * 13), 2, 2, '#fff398');
    c.translate(0, -5 * pounce);
    for (const i of [-5, 3]) r(i, -4, 3, 4 - Math.round(Math.sin(t * 9 + i)), ink);
    c.translate(0, Math.sin(t * 9) * 0.45);
    r(-13, -9, 8, 5, ink);
    r(-12, -8, 7, 3, '#d94c27');
    r(-14, -10, 4, 4, cream);
    r(-7, -10, 14, 8, ink);
    r(-6, -9, 12, 6, '#ed692d');
    for (const i of [1, 8]) r(i, -16, 3, 5, ink);
    r(1, -13, 10, 9, ink);
    r(2, -12, 8, 7, '#ff9344');
    r(2, -15, 1, 3, '#ffb378');
    r(9, -15, 1, 3, '#ffb378');
    r(3, -12, 4, 1, '#ffbb5a');
    r(-5, -9, 5, 1, '#ff9d47');
    r(2, -7, 3, 3, cream);
    r(3, -5, 4, 2, '#ffe4b2');
    r(3, -3, 2, 1, '#ffc384');
    r(7, -10, 2, 2, ink);
    r(7, -10, 1, 1, '#fff');
    r(6, -7, 6, 3, cream);
    r(11, -8, 2, 2, ink);
  } else {
    const stretch = Math.max(0, Math.sin(t * .93)) ** 8;
    for (const d of [-1, 1]) {
      for (let j = 0; j < 4; j++) {
        const dx = d * (4 + stretch * (j + 1) * 2);
        r(dx - 1, -14 + j, 3, 5, ink);
        r(dx, -13 + j, 1, 3, '#ddaa78');
      }
    }
    r(-4, -9, 8, 9, ink);
    r(-3, -8, 5, 8, '#895541');
    r(-6, -10, 12, 3, '#d29e66');
    r(-6, -23, 12, 13, ink);
    r(-5, -22, 10, 11, '#aa6548');
    r(-3, -16, 6, 5, cream);
    for (const d of [-1, 1]) {
      r(2 * d - 1, -12, 2, 3, '#ed9d45');
      r(4 * d - 1, -21, 2, 5, '#d99153');
      r(2 * d - 1, -15, 2, 1, '#cc8551');
    }
    const glance = Math.round(Math.sin(t * 1.6));
    for (const i of [-5, 1]) {
      r(i, -25, 4, 4, ink);
      r(i, -21, 4, 5, '#ffda65');
      r(i + 1 + glance, -20, 2, t % 4 < 0.24 ? 1 : 3, ink);
      if (t % 4 >= .24) r(i + 1 + glance, -20, 1, 1, '#fff');
      r(i, -23, 3, 1, '#db9964');
    }
    r(-1, -16, 2, 2, '#f28a36');
  }
  c.restore();
}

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

  if (kind === 'otter') {
    const ripple = (t * 1.5) % 1;
    for (const side of [-1, 1]) {
      r(-9 - ripple * 4, side * (3 + ripple * 2), 9, 1, '#bdffffae');
      r(-3, side * 3, 9, 1, '#f3ffff');
    }
    c.translate(0, Math.sin(t * 4));
    r(-8, -4, 12, 6, ink);
    r(-7, -3, 10, 4, '#965136');
    r(0, -8, 9, 9, ink);
    r(1, -7, 7, 7, '#c27c4c');
    r(1, -9, 3, 3, ink);
    r(5, -6, 2, 2, ink);
    r(5, -3, 6, 3, cream);
    r(9, -4, 2, 2, ink);
    r(-4, 1, 14, 1, '#8de6ed');
  } else if (kind === 'fox') {
    r(-9, -1, 18, 2, '#43223666');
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
    r(7, -10, 2, 2, ink);
    r(6, -7, 6, 3, cream);
    r(11, -8, 2, 2, ink);
  } else {
    r(-4, -9, 8, 9, ink);
    r(-3, -8, 5, 8, '#895541');
    r(-6, -10, 12, 3, '#d29e66');
    r(-6, -23, 12, 13, ink);
    r(-5, -22, 10, 11, '#aa6548');
    r(-3, -16, 6, 5, cream);
    c.translate(Math.round(Math.sin(t * 1.6)), 0);
    for (const i of [-5, 1]) {
      r(i, -25, 4, 4, ink);
      r(i, -21, 4, 5, '#ffda65');
      r(i + 1, -20, 2, t % 4 < 0.24 ? 1 : 3, ink);
    }
    r(-1, -16, 2, 2, '#f28a36');
  }
  c.restore();
}

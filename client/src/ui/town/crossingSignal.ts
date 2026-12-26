import { tools } from '../../world/render/drawingTools';
import { settledPaint } from './settledPaint';
import { groundPitch } from '../../art/town/projection';
import type { StreetLayer } from './frontage';

export type SignalPhase = 'drive' | 'clear' | 'walk';

// A fixed housing with separate lenses and a pedestrian indicator. The
// active lens moves vertically so the phase is readable without colour.
export function crossingSignal(col: number, row: number, phase: () => SignalPhase, southCurb = 0): StreetLayer {
  const x = col * 2,
    y = row * 2;
  // Reserve four sprite pixels around the projected centreline. Keep
  // the lens stack full size and shorten only the exposed post.
  const drop = southCurb > 0 ? Math.max(0, 35 - Math.floor(2*southCurb*groundPitch)) : 0;
  let state: SignalPhase = 'drive';
  let night = 0;
  // Canvas shadows use device pixels even at overview zoom.
  const stamp = settledPaint(x - 6, y - 32 / groundPitch, 15, 36 / groundPitch, c => {
    c.save();
    c.translate(x, y);
    c.scale(1, 1 / groundPitch);
    const { box: rect } = tools(c);
    rect(-4, -1, 12, 3, '#20192c66');
    rect(-4, -3, 8, 4, '#242137');
    rect(-2, -17, 4, 15, '#262440');
    rect(-1, -15, 1, 12, '#a0a9b5');
    c.translate(0, drop);
    rect(-5, -31, 10, 19, '#17162b');
    rect(-4, -30, 8, 1, '#aab4bf');
    rect(3, -29, 1, 16, '#4d5364');
    const light = state === 'walk' ? 0 : state === 'clear' ? 1 : 2;
    for (let i = 0; i < 3; i++) {
      const top = -28 + i * 5;
      rect(-3, top, 6, 4, '#352f42');
      if (light !== i) continue;
      const color = ['#ff515d', '#ffbc3d', '#48e8aa'][i];
      c.shadowColor = color;
      c.shadowBlur = 2 + night * 5;
      rect(-2, top, 4, 4, color);
      c.shadowBlur = 0;
      rect(-1, top, 2, 1, '#fff5d2');
    }
    rect(-4, -11, 8, 7, '#211f33');
    if (state === 'walk') {
      rect(-1, -10, 2, 2, '#caffeb');
      rect(-2, -8, 4, 1, '#caffeb');
      rect(-2, -7, 1, 2, '#caffeb');
      rect(1, -7, 1, 2, '#caffeb');
    } else rect(-3, -9, 6, 2, '#ff7562');
    c.restore();
  }, 13);
  return {
    x,
    y,
    paint(c, _time, _doors, darkness = 0) {
      state = phase();
      night = darkness;
      stamp(c, state + '/' + night);
    },
  };
}

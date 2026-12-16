import { afterEach, expect, it, vi } from 'vitest';
import { crossingSignal, type SignalPhase } from './crossingSignal';

afterEach(() => { vi.unstubAllGlobals(); });

it('reuses settled signals but immediately updates the active lens and halo', () => {
  const calls: [string, number][] = [];
  let scale = .25;
  const noop = () => {};
  const ctx = {
    globalAlpha: 1, fillStyle: '', shadowBlur: 0,
    getTransform: () => ({ a: scale, d: scale, e: .3, f: .5, b: 0, c: 0 }),
    save: noop, restore: noop, translate: noop, scale: noop, setTransform: noop,
    resetTransform: noop, clearRect: noop, drawImage: vi.fn(),
    fillRect() { if (this.shadowBlur) calls.push([this.fillStyle, this.shadowBlur]); },
  };
  const canvas = { getContext: () => ({ ...ctx, canvas }), addEventListener: noop };
  vi.stubGlobal('document', { createElement: () => canvas });
  let phase: SignalPhase = 'drive';
  const signal = crossingSignal(200, 200, () => phase);
  const paint = (night = 0) => signal.paint(ctx as unknown as CanvasRenderingContext2D, 0, new Map(), night);
  paint();
  paint();
  paint();
  expect(calls).toEqual([['#48e8aa', 2], ['#48e8aa', 2]]);
  phase = 'clear';
  paint();
  phase = 'walk';
  paint();
  paint(1);
  expect(calls.slice(2)).toEqual([['#ffbc3d', 2], ['#ff515d', 2], ['#ff515d', 7]]);
  scale = 2;
  paint(1);
  paint(1);
  expect(ctx.drawImage).toHaveBeenCalledTimes(5);
  expect(calls).toHaveLength(7);
});

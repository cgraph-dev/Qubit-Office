import { expect, it, vi } from 'vitest';
import { flights } from './ridgeWildlife';
import { flightArt } from './flightArt';
import { lots } from './harbor';
import { setback } from '../../art/town/forecourt';

vi.mock('./flightArt', () => ({ flightArt: vi.fn() }));

it('sorts swallows behind the bank sign without redrawing them in the sky', () => {
  const translate = vi.fn();
  const c = {
    canvas: { width: 10000, height: 8000 },
    getTransform: () => ({ a: 1, d: 1, e: 1000, f: 3000 }),
    save() {}, restore() {}, translate, rotate() {}, scale() {}, beginPath() {}, ellipse() {}, fill() {},
  } as unknown as CanvasRenderingContext2D;
  const queue: { depth: number; paint: () => void }[] = [];
  const [x, base] = lots.bank;
  const t = 8.7;
  flights(c, t, 0, queue);
  expect(queue).toHaveLength(21);
  expect(flightArt).not.toHaveBeenCalled();
  for (const bird of queue) bird.paint();
  const target = translate.mock.calls.findIndex(([u, v]) => Math.abs(u - x) < 15 && v < base && v > base - 130);
  expect(target).toBeGreaterThanOrEqual(0);
  expect(queue[target].depth).toBe(translate.mock.calls[target][1]);
  expect(queue[target].depth).toBeLessThan(base - 2 * setback('bank'));
  translate.mockClear();
  flights(c, t, 0);
  const species = vi.mocked(flightArt).mock.calls.map(call => call[1]);
  expect(species.filter(id => id === 'swallow')).toHaveLength(21);
  expect(species.filter(id => id === 'gull')).toHaveLength(15);
  expect(species.filter(id => id === 'eagle')).toHaveLength(3);
  for(const [i,id] of species.slice(21).entries()){
    if(id==='eagle')expect(translate.mock.calls[i][1]).toBeLessThan(-1100);
  }
});

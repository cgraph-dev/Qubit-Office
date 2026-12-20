import { expect, it } from 'vitest';
import { exhibits } from '../layout/venue';
import { finishes, districtStyle, type Finish } from '../layout/roomStyle';
import { houses, panel, miniature } from './districtArt';

it('assigns every destination to a rendered house and preserves glass walls', () => {
  const keys = Object.keys(houses) as Finish[];
  const places = Object.keys(exhibits);
  expect(places).toHaveLength(49);
  expect(new Set(places.map(districtStyle))).toEqual(new Set(keys));
  const glass = { base: '#abcdef', pattern: 'glass' } as const;
  const paintings = new Set<string>();
  for (const key of keys) {
    expect(panel(glass, key)).toBe(glass);
    expect(panel({ base: '#ffffff' }, key).trim).toBe(finishes[key][0]);
    const pixels = Array(22 * 13).fill('');
    const ctx = {
      fillStyle: '',
      fillRect(x: number, y: number, w: number, h: number) {
        if (x < 0 || y < 0 || x + w > 22 || y + h > 13) throw Error(key + ' crosses the picture frame');
        for (let v = y; v < y + h; v++) pixels.fill(this.fillStyle, 22 * v + x, 22 * v + x + w);
      },
    };
    miniature(ctx as unknown as CanvasRenderingContext2D, key, 0, 0);
    paintings.add(pixels.join());
  }
  expect(paintings.size).toBe(keys.length);
  for (const field of ['motif', 'beam', 'base'] as const) {
    expect(new Set(keys.map((k) => JSON.stringify(houses[k][field]))).size).toBe(keys.length);
  }
});

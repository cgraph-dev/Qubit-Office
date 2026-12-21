import { afterEach, expect, it, vi } from 'vitest';
import { groundTiles } from './groundTiles';

afterEach(() => vi.unstubAllGlobals());

it('uploads bounded chunks and shares rounded edges at a fractional camera offset', () => {
  const putImageData = vi.fn();
  const getImageData = vi.fn();
  const preview = vi.fn();
  const drawImage = vi.fn();
  vi.stubGlobal('document', { createElement: () => ({ getContext: () => ({ putImageData, drawImage: preview }) }) });
  const source = { width: 4200, height: 900, getContext: () => ({ getImageData }) };
  const tiles = groundTiles(source as unknown as HTMLCanvasElement);
  let result = tiles.next();
  while (!result.done) result = tiles.next();
  expect(getImageData.mock.calls).toEqual([
    [0, 0, 1536, 900], [1536, 0, 1536, 900], [3072, 0, 1128, 900],
  ]);
  expect(putImageData).toHaveBeenCalledTimes(3);
  expect(source.width).toBe(0);
  result.value({
    getTransform: () => ({ a: .46, d: .4, e: -5.3, f: -11.2 }),
    canvas: { width: 800, height: 600 },
    drawImage, save: vi.fn(), restore: vi.fn(), resetTransform: vi.fn(),
  } as unknown as CanvasRenderingContext2D);
  expect(drawImage).toHaveBeenCalledTimes(2);
  const [left, right] = drawImage.mock.calls;
  expect(left[1] + left[3]).toBe(right[1]);
  expect(left[2]).toBe(right[2]);
  expect(left[0].width).toBe(1536);
  expect(preview).toHaveBeenCalledTimes(3);
  drawImage.mockClear();
  result.value({
    getTransform: () => ({ a:.2,d:.172,e:0,f:0 }),
    canvas:{width:800,height:600},
    drawImage,save:vi.fn(),restore:vi.fn(),resetTransform:vi.fn(),
  } as unknown as CanvasRenderingContext2D);
  expect(drawImage.mock.calls.map(([tile])=>tile.width)).toEqual([384,384,282]);
  expect(drawImage.mock.calls[0][3]).toBe(drawImage.mock.calls[1][1]);
});

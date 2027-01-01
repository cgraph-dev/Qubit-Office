import { forestBounds, forestReach } from './forestBounds';
import { paintForest } from './forestPaint';
import type { SurfaceLight } from '../../art/town/surfaceLight';

type Tree = { x: number; y: number; k: number; ax: number; ay: number; canvas: ImageBitmap };
export type Frame = {
  key: string;
  t: number;
  width: number;
  height: number;
  a: number;
  d: number;
  e: number;
  f: number;
  sun: SurfaceLight;
};
let trees: Tree[] = [];
let reach=forestReach(trees);
let buffer: OffscreenCanvas | undefined;

self.onmessage = ({ data }: MessageEvent<Tree[] | Frame>) => {
  if (Array.isArray(data)) {
    trees = data;
    reach=forestReach(trees);
    return;
  }
  const { key, t, width, height, a, d, e, f, sun } = data;
  if (!buffer || buffer.width !== width || buffer.height !== height) buffer = new OffscreenCanvas(width, height);
  const c = buffer.getContext('2d')!;
  paintForest(c,trees,forestBounds(width,height,a,d,e,f,reach),data,t,sun);
  const image = buffer.transferToImageBitmap();
  self.postMessage({ key, t, image }, { transfer: [image] });
};

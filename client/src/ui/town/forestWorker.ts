import { forestBounds } from './forestBounds';
import { wind } from '../../art/town/wind';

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
  smooth: boolean;
};
let trees: Tree[] = [];
let buffer: OffscreenCanvas | undefined;

self.onmessage = ({ data }: MessageEvent<Tree[] | Frame>) => {
  if (Array.isArray(data)) {
    trees = data;
    return;
  }
  const { key, t, width, height, a, d, e, f, smooth } = data;
  if (!buffer || buffer.width !== width || buffer.height !== height) buffer = new OffscreenCanvas(width, height);
  const c = buffer.getContext('2d')!;
  c.imageSmoothingEnabled = smooth;
  const {x0,x1,y0,y1}=forestBounds(width,height,a,d,e,f);
  for (const { x, y, k, ax, ay, canvas } of trees) {
    if (y > y1) break;
    if (y < y0 || x < x0 || x > x1) continue;
    c.setTransform(a * k, 0, a * k * wind(x, y, t), a * k, e + x * a, f + y * d);
    c.drawImage(canvas, -ax, -ay);
  }
  const image = buffer.transferToImageBitmap();
  self.postMessage({ key, t, image }, { transfer: [image] });
};

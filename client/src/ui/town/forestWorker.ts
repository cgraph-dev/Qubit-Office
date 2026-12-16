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
  for (const { x, y, k, ax, ay, canvas } of trees) {
    if (y > (height - f) / d + 48) break;
    if (y < -f / d - 6 || x < -e / a - 24 || x > (width - e) / a + 24) continue;
    c.setTransform(a * k, 0, a * k * wind(x, y, t), a * k, e + x * a, f + y * d);
    c.drawImage(canvas, -ax, -ay);
  }
  const image = buffer.transferToImageBitmap();
  self.postMessage({ key, t, image }, { transfer: [image] });
};

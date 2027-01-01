import type { Frame } from './forestWorker';

type Tree = { x: number; y: number; k: number; ax: number; ay: number; canvas: HTMLCanvasElement };

// Only pipeline a stationary overview. One job in flight, one retained image.
// Moving cameras and unsupported browsers always draw directly.
export function forestLayer(trees: Tree[]) {
  let worker: Worker | undefined;
  let previous = '',
    pending = false,
    disabled = false;
  let last: { key: string; t: number; image: ImageBitmap } | undefined;
  function dispose() {
    disabled = true;
    worker?.terminate();
    last?.image.close();
    last = undefined;
    worker = undefined;
  }
  async function start() {
    const images = new Map<HTMLCanvasElement, ImageBitmap>();
    try {
      const w = new Worker(new URL('./forestWorker.ts', import.meta.url), { type: 'module' });
      worker = w;
      w.onerror = w.onmessageerror = dispose;
      w.onmessage = ({ data }) => {
        pending = false;
        last?.image.close();
        last = data;
      };
      for (const { canvas } of trees) {
        if (disabled) return;
        if (!images.has(canvas)) images.set(canvas, await createImageBitmap(canvas));
      }
      if (disabled) return;
      w.postMessage(
        trees.map((tree) => ({ ...tree, canvas: images.get(tree.canvas)! })),
        [...images.values()],
      );
      images.clear();
      pending = false;
    } catch {
      dispose();
    } finally {
      for (const bitmap of images.values()) bitmap.close();
    }
  }
  function draw(c: CanvasRenderingContext2D, m: DOMMatrix, t: number, sun:Frame['sun']) {
    if (disabled || m.a > 1 || typeof OffscreenCanvas === 'undefined' || typeof createImageBitmap === 'undefined')
      return false;
    const { width, height } = c.canvas,
      { a, d, e, f } = m;
    const key = [width, height, a, d, e, f, Math.round(sun.x*128), Math.round(sun.y*128), Math.round(sun.power*128)].join('/');
    if (previous !== key) {
      previous = key;
      return false;
    }
    if (!pending && !(last?.key === key && last.t === t)) {
      pending = true;
      if (!worker) void start();
      else worker.postMessage({ key, t, width, height, a, d, e, f, sun } satisfies Frame);
    }
    if (!last || last.key !== key || Math.abs(last.t - t) > 0.2) return false;
    c.resetTransform();
    c.drawImage(last.image, 0, 0);
    return true;
  }
  return { draw, dispose };
}

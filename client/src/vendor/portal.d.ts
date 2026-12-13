export const portal: {
  meta: { size: [number, number]; origin: [number, number]; duration: number };
};
export function createFrame(w: number, h: number, x: number, y: number): unknown;
export function createFx(module: typeof portal): {
  update(dt: number): void;
  draw(frame: unknown): void;
};
export function composite(frame: unknown, out: Uint8ClampedArray): void;

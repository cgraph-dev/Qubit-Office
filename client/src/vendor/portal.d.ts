export const portal: {
  meta: { size: [number, number]; origin: [number, number]; duration: number; loop: boolean };
};
export function createFrame(w: number, h: number, x: number, y: number): {color: Uint32Array; light: Uint32Array};
export function createFx(module: typeof portal): {
  update(dt: number): void;
  draw(frame: unknown): void;
};
export function composite(frame: unknown, out: Uint8ClampedArray): void;
export const rain: typeof portal;
export const snow: typeof portal;
export const leaves: typeof portal;
export const fireflies: typeof portal;
export const bat: typeof portal;
export const slime: typeof portal;
export const butterfly: typeof portal;
export const fish: typeof portal;
export const strike: typeof portal;
export const guard: typeof portal;
export const potion: typeof portal;

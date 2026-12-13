export function frameAt(t: number, fps: number, frames: number, loop: boolean): number;
export class Flipbook {
  constructor(asset: {
    meta: { frames: number; fps: number; grid: number[]; cell: number[] };
    image: HTMLCanvasElement;
  });
  time: number;
  draw(ctx: CanvasRenderingContext2D, x: number, y: number, scale?: number): void;
}

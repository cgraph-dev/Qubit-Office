type Params = Record<string, string | number | string[] | boolean>;
export class VfxCanvas {
  constructor(host: HTMLElement);
  dark: boolean;
  clear(): void;
  compressRings(x: number, y: number, options: Params): void;
  impactFrame(x: number, y: number, options: Params): void;
  sparks(x: number, y: number, options: Params): void;
  glint(x: number, y: number, options: Params): void;
  ring(x: number, y: number, options: Params): void;
  slash(x: number, y: number, x2: number, y2: number, options: Params): void;
  speedLines(x: number, y: number, x2: number, y2: number, options: Params): void;
  bolt(x: number, y: number, x2: number, y2: number, options: Params): void;
}

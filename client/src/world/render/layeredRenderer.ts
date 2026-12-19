import { Renderer as WorldRenderer } from './renderer';
import type { ArtModule } from '../../art/api';
import type { WorldOptions } from '../api';
import type { WorldAssets } from '../assets';
import type { Camera } from '../camera';
import type { Sim } from '../sim/sim';
import type { HeadInfo } from './renderer';
import type { AreaVis } from './scene';

/**
 * The replacement presentation pipeline.
 *
 * World simulation and hit testing stay in WorldRenderer. Its output is now a
 * scene pass, followed by a separate grade, bloom and vignette pass on the
 * target canvas. Keeping this boundary lets the City switch to the new
 * renderer without changing venue navigation, agent movement or overlay code.
 */
export class LayeredRenderer {
  readonly ctx: CanvasRenderingContext2D;
  private readonly world: WorldRenderer;
  private target: HTMLCanvasElement;
  private targetCtx: CanvasRenderingContext2D;
  private scene: HTMLCanvasElement;
  private sceneCtx: CanvasRenderingContext2D;
  private lastW = 0;
  private lastH = 0;

  constructor(canvas: HTMLCanvasElement, art: ArtModule, sim: Sim, camera: Camera) {
    this.target = canvas;
    this.targetCtx = canvas.getContext('2d', { alpha: false })!;
    this.ctx = this.targetCtx;
    this.scene = document.createElement('canvas');
    this.sceneCtx = this.scene.getContext('2d', { alpha: false })!;
    this.world = new WorldRenderer(this.scene, art, sim, camera);
    this.resizePasses();
  }

  get venueStage(): HTMLCanvasElement | undefined { return this.world.venueStage; }
  set venueStage(value: HTMLCanvasElement | undefined) { this.world.venueStage = value; }
  get heads(): Map<string, HeadInfo> { return this.world.heads; }
  get areas(): Map<string, AreaVis> { return this.world.areas; }
  get stageRect(): { x: number; y: number; w: number; h: number } | undefined { return this.world.stageRect; }
  get motion(): boolean { return this.world.motion; }
  get clock(): () => number { return this.world.clock; }
  set clock(value: () => number) { this.world.clock = value; }
  get hourOverride(): number | null { return this.world.hourOverride; }
  set hourOverride(value: number | null) { this.world.hourOverride = value; }

  setTarget(canvas: HTMLCanvasElement): void {
    this.target = canvas;
    this.targetCtx = canvas.getContext('2d', { alpha: false })!;
    this.resizePasses();
    this.world.setTarget(this.scene);
  }

  setAssets(assets: WorldAssets | null): void { this.world.setAssets(assets); }
  sync(theme: Parameters<WorldRenderer['sync']>[0]): void { this.world.sync(theme); }
  pruneHeads(): void { this.world.pruneHeads(); }
  paintingRect(areaId: string): ReturnType<WorldRenderer['paintingRect']> { return this.world.paintingRect(areaId); }
  signRect(vis: AreaVis): ReturnType<WorldRenderer['signRect']> { return this.world.signRect(vis); }
  signIsDark(vis: AreaVis): boolean { return this.world.signIsDark(vis); }

  frame(now: number, dt: number, opts: WorldOptions, sel: { agent: string | null; room: string | null; hover: string | null }): void {
    this.resizePasses();
    this.world.frame(now, dt, opts, sel);
    const c = this.targetCtx;
    const w = this.target.width;
    const h = this.target.height;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.imageSmoothingEnabled = false;
    c.clearRect(0, 0, w, h);
    c.drawImage(this.scene, 0, 0, w, h);
    this.grade(c, w, h, now, opts.powerSave === true);
  }

  private resizePasses(): void {
    const w = Math.max(1, this.target.width);
    const h = Math.max(1, this.target.height);
    if (w === this.lastW && h === this.lastH) return;
    this.lastW = w;
    this.lastH = h;
    this.scene.width = w;
    this.scene.height = h;
    this.sceneCtx = this.scene.getContext('2d', { alpha: false })!;
    this.world.setTarget(this.scene);
  }

  private grade(c: CanvasRenderingContext2D, w: number, h: number, now: number, powerSave: boolean): void {
    // A restrained grade keeps the existing palette intact while adding the
    // reference's dark depth and focused light. All passes are screen-space.
    c.save();
    c.globalCompositeOperation = 'multiply';
    const shade = c.createLinearGradient(0, 0, 0, h);
    shade.addColorStop(0, 'rgba(20, 17, 45, .16)');
    shade.addColorStop(.5, 'rgba(18, 30, 48, .02)');
    shade.addColorStop(1, 'rgba(7, 13, 30, .22)');
    c.fillStyle = shade;
    c.fillRect(0, 0, w, h);
    c.globalCompositeOperation = 'screen';
    const glow = c.createRadialGradient(w * .5, h * .38, 0, w * .5, h * .38, Math.max(w, h) * .55);
    glow.addColorStop(0, 'rgba(92, 238, 255, .055)');
    glow.addColorStop(.55, 'rgba(95, 106, 255, .018)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    c.fillStyle = glow;
    c.fillRect(0, 0, w, h);
    c.globalCompositeOperation = 'source-over';
    const vignette = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .28, w / 2, h / 2, Math.max(w, h) * .72);
    vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vignette.addColorStop(1, 'rgba(6, 8, 24, .26)');
    c.fillStyle = vignette;
    c.fillRect(0, 0, w, h);
    if (!powerSave && !this.reducedMotion()) {
      c.globalAlpha = .035 + .01 * Math.sin(now / 1700);
      c.fillStyle = '#d9faff';
      for (let y = 0; y < h; y += 4) c.fillRect(0, y, w, 1);
    }
    c.restore();
  }

  private reducedMotion(): boolean {
    return typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
}

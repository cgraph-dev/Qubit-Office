import { CityRenderer as SceneRenderer, type BuildingVis, type CharVis, type CityFx } from './scene';
import type { ArtModule } from '../../art/api';
import type { Camera as CityCamera } from '../camera';
import type { CityState } from './state';
import type { LocalPlayer } from './players';
import type { WorldSceneMe } from '../../../../shared/world/api';
import { drawCitySurface } from './citySurface';
import type { WorldOptions } from '../api';

/** Layered presentation pipeline for the full-city map. */
export class LayeredCityRenderer {
  readonly ctx: CanvasRenderingContext2D;
  readonly canvas: HTMLCanvasElement;
  private readonly world: SceneRenderer;
  private readonly scene: HTMLCanvasElement;
  private readonly sceneCtx: CanvasRenderingContext2D;
  private lastW = 0;
  private lastH = 0;

  constructor(canvas: HTMLCanvasElement, art: ArtModule, camera: CityCamera, state: CityState) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false })!;
    this.scene = document.createElement('canvas');
    this.sceneCtx = this.scene.getContext('2d', { alpha: false })!;
    this.world = new SceneRenderer(this.scene, art, camera, state);
    this.resize();
  }

  get buildingsDrawn(): BuildingVis[] { return this.world.buildingsDrawn; }
  get charsDrawn(): CharVis[] { return this.world.charsDrawn; }
  get fx(): CityFx | null { return this.world.fx; }
  set fx(value: CityFx | null) { this.world.fx = value; }
  get lastFrameMs(): number { return this.world.lastFrameMs; }
  get night(): number { return this.world.night; }
  get hourOverride(): number | null { return this.world.hourOverride; }
  set hourOverride(value: number | null) { this.world.hourOverride = value; }

  frame(now: number, dt: number, opts: WorldOptions, me: { player: LocalPlayer; self: WorldSceneMe } | null, hl: Parameters<SceneRenderer['frame']>[4]): void {
    this.resize();
    this.world.frame(now, dt, opts, me, hl);
    const c = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.imageSmoothingEnabled = false;
    c.clearRect(0, 0, w, h);
    c.drawImage(this.scene, 0, 0, w, h);
    drawCitySurface(c, w, h, now, opts.powerSave === true || (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches));
    this.grade(c, w, h, now, opts.powerSave === true);
  }

  onBench(x: number, y: number): boolean { return this.world.onBench(x, y); }

  private resize(): void {
    const w = Math.max(1, this.canvas.width);
    const h = Math.max(1, this.canvas.height);
    if (w === this.lastW && h === this.lastH) return;
    this.lastW = w;
    this.lastH = h;
    this.scene.width = w;
    this.scene.height = h;
  }

  private grade(c: CanvasRenderingContext2D, w: number, h: number, now: number, powerSave: boolean): void {
    c.save();
    c.globalCompositeOperation = 'multiply';
    const shade = c.createLinearGradient(0, 0, 0, h);
    shade.addColorStop(0, 'rgba(17, 15, 42, .12)');
    shade.addColorStop(.52, 'rgba(17, 30, 48, .01)');
    shade.addColorStop(1, 'rgba(5, 10, 28, .2)');
    c.fillStyle = shade; c.fillRect(0, 0, w, h);
    c.globalCompositeOperation = 'screen';
    const bloom = c.createRadialGradient(w * .5, h * .42, 0, w * .5, h * .42, Math.max(w, h) * .58);
    bloom.addColorStop(0, 'rgba(70, 223, 255, .035)');
    bloom.addColorStop(1, 'rgba(0, 0, 0, 0)');
    c.fillStyle = bloom; c.fillRect(0, 0, w, h);
    c.globalCompositeOperation = 'source-over';
    const vignette = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .3, w / 2, h / 2, Math.max(w, h) * .72);
    vignette.addColorStop(0, 'rgba(0, 0, 0, 0)'); vignette.addColorStop(1, 'rgba(7, 9, 28, .25)');
    c.fillStyle = vignette; c.fillRect(0, 0, w, h);
    if (!powerSave && !(typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches)) {
      c.globalAlpha = .025 + .008 * Math.sin(now / 1700);
      c.fillStyle = '#d9faff';
      for (let y = 0; y < h; y += 4) c.fillRect(0, y, w, 1);
    }
    c.restore();
  }
}

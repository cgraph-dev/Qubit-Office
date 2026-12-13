import type { CharacterFrameRequest, FurnitureKind, Sprite, WallStyle } from '../../art/api';
import { mix } from '../../art/core/color';
import { hash32 } from '../../../../shared/hash';
import { renderSeasonalProp, type SeasonalProp } from '../../art/seasonal';
import type { SeasonalTheme } from '../api';
import type { AreaLayout, WallSegment } from '../layout/types';

const sprites = new Map<SeasonalProp, Sprite>();
function prop(kind: SeasonalProp): Sprite {
  let sprite = sprites.get(kind);
  if (!sprite) {
    const { buf, ax, ay } = renderSeasonalProp(kind);
    const canvas = document.createElement('canvas');
    canvas.width = buf.w;
    canvas.height = buf.h;
    canvas.getContext('2d')!.putImageData(new ImageData(buf.data, buf.w, buf.h), 0, 0);
    sprites.set(kind, sprite = { canvas, ax, ay });
  }
  return sprite;
}

export function seasonalCostume(theme: SeasonalTheme, seed: number): CharacterFrameRequest['costume'] {
  if (theme === 'christmas') return 'santa';
  if (theme === 'halloween') return (['witch', 'pumpkin', 'vampire'] as const)[(seed >>> 0) % 3];
  return undefined;
}

// Only use surveyed corners. Tile coordinates are relative to the room.
export function treeAnchor(area: AreaLayout) {
  const corner = area.kind === 'reception' ? [14, 4] : area.kind === 'lounge' ? [6, 2] : null;
  if (!corner) return undefined;
  return area.furniture.find(f => f.kind === 'plant_tall' &&
    f.tx - area.rect.x === corner[0] && f.ty - area.rect.y === corner[1]);
}

const counters = new WeakMap<HTMLCanvasElement, Sprite>();

function festiveDesk(base: Sprite) {
  const cached = counters.get(base.canvas);
  if (cached) return cached;
  const canvas = document.createElement('canvas');
  canvas.width = base.canvas.width;
  canvas.height = base.canvas.height;
  const g = canvas.getContext('2d')!;
  g.drawImage(base.canvas, 0, 0);
  g.translate(base.ax, base.ay);
  g.fillStyle = '#9b243b';
  g.fillRect(-23, -11, 46, 3);
  for (let x = -22; x <= 22; x++) {
    const y = Math.round(4 * Math.sin(Math.PI * Math.abs(x) / 22)) - 14;
    g.fillStyle = '#184237';
    g.fillRect(x, y, 1, 4);
    g.fillStyle = x % 2 ? '#3d8755' : '#74ad5c';
    g.fillRect(x, y, 1, 2);
    if (x % 5 === 0) {
      g.fillStyle = '#ffdb86';
      g.fillRect(x, y + 2, 1, 2);
    }
  }
  g.imageSmoothingEnabled = false;
  g.drawImage(prop('wreath').canvas, 8, 37, 24, 24, -8, -16, 16, 16);
  const sprite = { ...base, canvas };
  counters.set(base.canvas, sprite);
  return sprite;
}

export function toyGuard(area: AreaLayout, seed: number) {
  const row = area.kind === 'reception' ? 9 : area.kind === 'lounge' ? 10 : -1;
  return row >= 0 && area.furniture.some(f => f.kind === 'plant_tall' &&
    f.tx - area.rect.x === 14 && f.ty - area.rect.y === row && hash32(f.id) === seed);
}

/** Reutiliza footprints de plantas: nenhuma nova colisão ou mudança de caminhos. */
export function seasonalFurniture(theme: SeasonalTheme, kind: FurnitureKind, area: AreaLayout, seed: number, base?: Sprite): Sprite | null {
  if (theme === 'none' || area.kind === 'restroom') return null;
  if (theme === 'christmas' && kind === 'reception_desk' && base) return festiveDesk(base);
  if (kind === 'plant_tall') {
    if (theme === 'christmas' && toyGuard(area, seed)) return prop('soldier');
    const first = theme === 'christmas' ? treeAnchor(area) : area.furniture.find((f) => f.kind === 'plant_tall');
    if (!first || hash32(first.id) !== seed) return null;
    return prop(theme === 'christmas' ? 'tree' : seed % 3 === 0 ? 'ghost' : 'pumpkin');
  }
  if (kind === 'plant_small' && theme === 'halloween') return prop('pumpkin');
  return null;
}

export function seasonalRugColor(theme: SeasonalTheme, original: string): string {
  return theme === 'christmas' ? '#a93649' : theme === 'halloween' ? '#60416f' : original;
}

export function seasonalWallStyle(theme: SeasonalTheme, original: WallStyle): WallStyle {
  if (theme === 'none' || original.pattern === 'glass') return original;
  return { ...original, base: mix(original.base, theme === 'christmas' ? '#ffe3b4' : '#bc97d1', 0.18), trim: theme === 'christmas' ? '#4e7756' : '#725486' };
}

/** Motivos de tapete (cacheados junto com o piso). */
export function decorateSeasonalRug(ctx: CanvasRenderingContext2D, theme: SeasonalTheme, rug: { x: number; y: number; w: number; h: number }): void {
  if (theme === 'none') return;
  const x = Math.round(rug.x), y = Math.round(rug.y), w = Math.floor(rug.w), h = Math.floor(rug.h);
  if (w < 25 || h < 16) return;
  ctx.save();
  ctx.fillStyle = theme === 'christmas' ? '#ddb66e' : '#e5a457';
  ctx.fillRect(x + 4, y + 4, w - 8, 1);
  ctx.fillRect(x + 4, y + h - 5, w - 8, 1);
  for (let cx = x + 14; cx < x + w - 10; cx += 28) {
    const cy = Math.round(y + h / 2);
    if (theme === 'christmas') {
      ctx.fillRect(cx - 4, cy, 9, 1);
      ctx.fillRect(cx, cy - 4, 1, 9);
      for (const d of [-2, 2]) {
        ctx.fillRect(cx + d, cy + d, 1, 1);
        ctx.fillRect(cx + d, cy - d, 1, 1);
      }
    } else {
      ctx.fillRect(cx - 3, cy - 2, 7, 5);
      ctx.fillRect(cx, cy - 4, 1, 2);
      ctx.fillStyle = '#60416f';
      ctx.fillRect(cx - 2, cy - 1, 1, 1);
      ctx.fillRect(cx + 2, cy - 1, 1, 1);
      ctx.fillStyle = '#e5a457';
    }
  }
  ctx.restore();
}

/** Enfeites no alto da parede, longe das telas e placas. Os vãos ficam livres. */
export function decorateSeasonalWall(ctx: CanvasRenderingContext2D, theme: SeasonalTheme, wall: WallSegment): void {
  if (theme === 'none' || wall.kind !== 'face') return;
  ctx.save();
  const x0 = Math.round(wall.x + 3), end = Math.floor(wall.x + wall.w - 3), y = Math.round(wall.y + 5);
  for (let x = x0; x < end; x++) {
    if (wall.doorways?.some((d) => x >= d.x - 1 && x < d.x + d.w + 1)) continue;
    if (theme === 'christmas' && (x - x0) % 48 === 0 && x + 5 < end &&
        !wall.doorways?.some(d => x >= d.x - 6 && x < d.x + d.w + 1)) {
      ctx.fillStyle = '#9b233c';
      ctx.fillRect(x, y - 2, 5, 5);
      ctx.fillStyle = '#f6bd63';
      ctx.fillRect(x+2, y-1, 1, 3);
    }
    const sag = Math.round(Math.sin(((x - x0) % 48) / 48 * Math.PI) * 3);
    ctx.fillStyle = theme === 'christmas' ? '#347653' : '#584068';
    ctx.fillRect(x, y + sag, 1, theme === 'christmas' ? 3 : 1);
    if (theme === 'christmas' && (x - x0) % 3 === 1) {
      ctx.fillStyle = x % 2 ? '#568e47' : '#80ae5d';
      ctx.fillRect(x, y + sag, 1, 2);
    }
    if ((x - x0) % 12 === 6 && x + 1 < end && !wall.doorways?.some(d => x + 1 === d.x - 1)) {
      ctx.fillStyle = theme === 'christmas' ? ['#ffc357', '#eb4053', '#69c5ef', '#ffed90'][Math.floor((x-x0)/12)%4] : '#eea24d';
      ctx.fillRect(x, y + sag + 3, 2, 3);
      ctx.fillStyle = theme === 'christmas' ? '#fff0be' : '#ffd78a';
      ctx.fillRect(x, y + sag + 3, 1, 1);
    }
  }
  if (theme === 'halloween') {
    // Teias pequenas nos cantos; não cobrem os equipamentos.
    ctx.strokeStyle = '#d6bfdd';
    ctx.lineWidth = 1;
    for (const side of [1, -1]) {
      const x = side === 1 ? x0 : end;
      ctx.beginPath();
      for (const [dx, dy] of [[15, 0], [13, 7], [7, 13], [0, 15]]) {
        ctx.moveTo(x, y + 2);
        ctx.lineTo(x + side * dx, y + 2 + dy);
      }
      for (const r of [5, 10, 15]) {
        ctx.moveTo(x + side * r, y + 2);
        ctx.lineTo(x + side * Math.round(r * 0.7), y + 2 + Math.round(r * 0.7));
        ctx.lineTo(x, y + 2 + r);
      }
      ctx.stroke();
    }
    if (wall.w > 90) {
      const bat = prop('bat');
      ctx.drawImage(bat.canvas, Math.round(wall.x + wall.w / 2 - bat.ax), y + 18 - bat.ay);
    }
  }
  ctx.restore();
}

/** Guirlandas nas molduras dos elevadores (sem cobrir a porta animada). */
export function decorateElevator(ctx: CanvasRenderingContext2D, theme: SeasonalTheme, x: number, y: number): void {
  if (theme === 'none') return;
  if (theme === 'christmas') {
    // Leave the central floor indicator and moving door leaves uncovered.
    ctx.save();
    for (const side of [-1, 1]) {
      const px = Math.round(x + side * 13);
      ctx.fillStyle = '#205741';
      ctx.fillRect(px - 2, y - 28, 5, 4);
      ctx.fillStyle = '#ad293a';
      ctx.fillRect(px - 1, y - 27, 3, 3);
      ctx.fillStyle = '#ffda80';
      ctx.fillRect(px, y - 27, 1, 2);
    }
    ctx.restore();
    return;
  }
  const sprite = prop('bat');
  ctx.drawImage(sprite.canvas, Math.round(x - sprite.ax), Math.round(y - 19 - sprite.ay));
}

const glows = new Map<SeasonalTheme, HTMLCanvasElement>();
function glowSprite(theme: SeasonalTheme): HTMLCanvasElement {
  let canvas = glows.get(theme);
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.width = canvas.height = 34;
    const ctx = canvas.getContext('2d')!;
    const glow = ctx.createRadialGradient(17, 17, 1, 17, 17, 17);
    glow.addColorStop(0, theme === 'christmas' ? '#ffd58b' : '#d8a5ed');
    glow.addColorStop(1, 'rgba(255,220,180,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 34, 34);
    glows.set(theme, canvas);
  }
  return canvas;
}

/** Luz decorativa suave, limitada à face da parede. Não interfere com salas apagadas. */
export function drawSeasonalLights(ctx: CanvasRenderingContext2D, theme: SeasonalTheme, layout: AreaLayout, light: number, now = 0): void {
  if (theme === 'none' || light <= 0.01) return;
  ctx.save();
  for (const wall of layout.walls) {
    if (wall.kind !== 'face') continue;
    ctx.save();
    ctx.beginPath();
    ctx.rect(wall.x, wall.y + 4, wall.w, 27);
    ctx.clip();
    if (theme === 'christmas') {
      const start = Math.round(wall.x + 3);
      for (let x = start + 6; x + 1 < wall.x + wall.w - 3; x += 12) {
        if (wall.doorways?.some(d => x >= d.x - 2 && x < d.x + d.w + 1)) continue;
        if (layout.wallItems.some(it => it.on === 'face' && Math.abs(it.cx - x) <= 17 && Math.abs(it.baseY - wall.y - 32) < 8)) continue;
        const y = Math.round(wall.y + 8) + Math.round(Math.sin(((x - start) % 48) / 48 * Math.PI) * 3);
        ctx.globalAlpha = light * (0.25 + 0.13 * Math.sin(now / 710 + x));
        ctx.drawImage(glowSprite(theme), x - 16, y - 16);
      }
      ctx.restore();
      continue;
    }
    for (let x = wall.x + 14; x < wall.x + wall.w - 6; x += 24) {
      if (wall.doorways?.some((d) => x >= d.x - 10 && x <= d.x + d.w + 10)) continue;
      ctx.globalAlpha = light * 0.3;
      ctx.drawImage(glowSprite(theme), Math.round(x - 17), wall.y - 8);
      ctx.globalAlpha = light * 0.85;
      ctx.fillStyle = '#ffd181';
      ctx.fillRect(Math.round(x), wall.y + 9, 2, 2);
    }
    ctx.restore();
  }
  ctx.restore();
}

export function drawSeasonalWindow(ctx: CanvasRenderingContext2D, theme: SeasonalTheme, glass: { x: number; y: number; w: number; h: number }, now: number, seed: number): void {
  if (theme !== 'christmas') return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(glass.x, glass.y, glass.w, glass.h);
  ctx.clip();
  ctx.fillStyle = '#edf3f3';
  ctx.globalAlpha *= 0.7;
  ctx.fillRect(glass.x, glass.y + glass.h - 2, glass.w, 2);
  for (let i = 0; i < 12; i++) {
    const x = ((seed >>> 0) + i * 17) % Math.max(1, Math.floor(glass.w));
    const y = (Math.floor(now / 180) + i * 11) % Math.max(1, Math.floor(glass.h));
    ctx.fillRect(Math.floor(glass.x + x), Math.floor(glass.y + y), 1, 1);
  }
  ctx.restore();
}

// A holiday channel on the lounge's 28 × 15 display. A social session always takes priority.
export function holidayHearth(ctx: CanvasRenderingContext2D, x: number, y: number, now: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#462337';
  ctx.fillRect(0, 0, 28, 15);
  for (let row = 0; row < 5; row++) {
    ctx.fillStyle = row % 2 ? '#934840' : '#bb6549';
    for (let u = (row % 2) * 2; u < 28; u += 5) ctx.fillRect(u, row * 3, Math.min(4, 28 - u), 2);
  }
  ctx.fillStyle = '#271626';
  ctx.fillRect(5, 3, 18, 12);
  ctx.fillStyle = '#cf9355';
  ctx.fillRect(0, 1, 28, 2);
  for (const u of [1, 23]) {
    ctx.fillStyle = '#e53740';
    ctx.fillRect(u, 4, 3, 5);
    ctx.fillRect(u, 8, 4, 2);
    ctx.fillStyle = '#fff1c8';
    ctx.fillRect(u, 3, 4, 2);
  }
  const beat = Math.floor(now / 110);
  for (let u = 7; u <= 20; u++) {
    const n = Math.round(5 + 2 * Math.sin(u * 1.4 + beat) + 1.5 * Math.sin(beat / 3 + u));
    ctx.fillStyle = '#d54322';
    ctx.fillRect(u, 13 - n, 1, n);
    ctx.fillStyle = '#ffae32';
    ctx.fillRect(u, 15 - n, 1, Math.max(0, n - 2));
    if (n > 4) {
      ctx.fillStyle = '#fff7ab';
      ctx.fillRect(u, 17 - n, 1, n - 4);
    }
  }
  ctx.fillStyle = '#793628';
  ctx.fillRect(7, 13, 14, 2);
  ctx.fillStyle = '#ff8238';
  ctx.fillRect(8 + beat % 9, 13, 3, 1);
  ctx.restore();
}

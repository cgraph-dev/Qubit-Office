import type { CharacterFrameRequest, FurnitureKind, Sprite, WallStyle } from '../../art/api';
import { mix } from '../../art/core/color';
import { hash32 } from '../../../../shared/hash';
import { renderSeasonalProp, type SeasonalProp } from '../../art/seasonal';
import type { SeasonalTheme } from '../api';
import type { AreaLayout, WallSegment } from '../layout/types';

const sprites = new Map<SeasonalProp, Sprite>();
export function prop(kind: SeasonalProp): Sprite {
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

let smallTree: Sprite | undefined;
function loungeTree() {
  if (!smallTree) {
    const canvas = document.createElement('canvas');
    canvas.width = 24;
    canvas.height = 38;
    const c = canvas.getContext('2d')!;
    c.imageSmoothingEnabled = false;
    c.drawImage(prop('tree').canvas, 0, 0, 24, 38);
    smallTree = { canvas, ax: 12, ay: 36 };
  }
  return smallTree;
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
const trimmedPlants = new WeakMap<Sprite,Partial<Record<SeasonalTheme,Sprite>>>();
function holidayPlant(base: Sprite, theme: SeasonalTheme):Sprite {
  let cache=trimmedPlants.get(base);
  if(!cache)trimmedPlants.set(base,cache={});
  const placed=cache[theme];
  if(placed)return placed;
  const canvas=document.createElement('canvas');
  canvas.width=base.canvas.width; canvas.height=base.canvas.height;
  const c=canvas.getContext('2d')!;
  c.drawImage(base.canvas,0,0);
  c.globalCompositeOperation='source-atop';
  for(let i=0;i<5;i++){
    const x=base.ax-6+i*3;
    const y=Math.round(base.ay*.44)+Math.round(Math.sin(i*.9)*3);
    c.fillStyle=i%2?'#ffde7a':theme==='christmas'?'#ff3455':'#ff8213';
    c.fillRect(x,y,3,2);c.fillRect(x+1,y-1,1,4);
    c.fillStyle='#fff9cb';c.fillRect(x,y,1,1);
  }
  return cache[theme]={...base,canvas};
}

export function seasonalFurniture(theme: SeasonalTheme, kind: FurnitureKind, area: AreaLayout, seed: number, base?: Sprite): Sprite | null {
  if (theme === 'none' || area.kind === 'restroom') return null;
  // Large HQ-only replacements need surveyed space. Venue decorations
  // stay inside the original sprite bounds, including on outdoor lots.
  if(area.title && base){
    if(kind!=='plant_tall' && kind!=='plant_small')return null;
    return holidayPlant(base,theme);
  }
  if (theme === 'christmas' && kind === 'reception_desk' && base) return festiveDesk(base);
  if (theme === 'christmas') {
    if (kind === 'coffee_table' && area.kind === 'reception') return prop('santaTable');
    if (kind === 'binder_shelf' && area.kind === 'lounge') return prop('hearth');
  }
  if (kind === 'plant_tall') {
    if (theme === 'christmas' && toyGuard(area, seed)) return prop('soldier');
    const first = theme === 'christmas' ? treeAnchor(area) : area.furniture.find((f) => f.kind === 'plant_tall');
    if (!first || hash32(first.id) !== seed) return null;
    if (theme === 'christmas' && area.kind === 'lounge') return loungeTree();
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
    ctx.rect(wall.x, wall.y + 4, wall.w, 42);
    ctx.clip();
    if (theme === 'christmas') {
      const start = Math.round(wall.x + 3);
      for (let x = start + 6; x + 1 < wall.x + wall.w - 3; x += 12) {
        if (wall.doorways?.some(d => x >= d.x - 2 && x < d.x + d.w + 1)) continue;
        if (layout.wallItems.some(it => it.on === 'face' && Math.abs(it.cx - x) <= (it.kind==='window'?45:it.kind==='whiteboard'||it.kind==='sign'?26:17) && Math.abs(it.baseY - wall.y - 32) < 8)) continue;
        const y = Math.round(wall.y + 8) + Math.round(Math.sin(((x - start) % 48) / 48 * Math.PI) * 3);
        const shimmer=.5+.5*Math.sin(now/620+x*.07);
        ctx.globalAlpha = light * (.50+.45*shimmer);
        ctx.drawImage(glowSprite(theme), x - 16, y - 16);
        ctx.fillStyle=['#ffd250','#7fffdf','#ff5475','#c1efff'][Math.floor((x-start)/12)%4];
        ctx.fillRect(x-1,y-1,3,4);
        ctx.fillStyle='#fffee0';
        ctx.fillRect(x,y,1,1);
        if(shimmer>.85){
          ctx.fillRect(x-3,y,7,1);
          ctx.fillRect(x,y-3,1,7);
        }
        if ((x-start-6)%48===12 && x+6<wall.x+wall.w &&
            !wall.doorways?.some(d=>x>=d.x-6 && x<d.x+d.w+6)) {
          ctx.globalAlpha=light;
          ctx.fillStyle='#ffd383';ctx.fillRect(x,y+1,1,6);
          ctx.fillStyle='#132e32';ctx.fillRect(x-4,y+7,9,7);
          ctx.fillStyle='#22624a';ctx.fillRect(x-5,y+8,11,5);
          ctx.fillStyle='#519656';ctx.fillRect(x-3,y+6,7,2);
          ctx.fillStyle='#bc2647';ctx.fillRect(x-4,y+12,9,2);
          ctx.fillRect(x-3,y+14,2,3);ctx.fillRect(x+2,y+14,2,3);
          ctx.fillStyle='#ffdc81';ctx.fillRect(x,y+12,2,2);
          ctx.fillRect(x-3,y+8,1,1);ctx.fillRect(x+3,y+9,1,1);
        }
      }
      ctx.restore();
      continue;
    }
    for (let x = wall.x + 14; x < wall.x + wall.w - 6; x += 24) {
      if (wall.doorways?.some((d) => x >= d.x - 10 && x <= d.x + d.w + 10)) continue;
      ctx.globalAlpha = light * (0.36 + .12 * Math.sin(now / 580 + x));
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
  if (theme === 'none') return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(glass.x, glass.y, glass.w, glass.h);
  ctx.clip();
  if (theme === 'halloween') {
    // A passing silhouette crosses a low amber moon behind the window frame.
    ctx.translate(glass.x, glass.y);
    ctx.fillStyle = '#53206268';
    ctx.fillRect(0, 0, glass.w, glass.h);
    const moon = Math.floor(glass.w * .72);
    ctx.fillStyle = '#ffc66a';
    ctx.fillRect(moon - 2, 1, 5, 7);
    ctx.fillRect(moon - 3, 2, 7, 5);
    const tick = now / 120 + (seed >>> 0) % 500;
    const x = Math.floor(tick % (glass.w + 36)) - 6;
    const y = Math.round(glass.h * .5 + 2 * Math.sin(tick * .3));
    ctx.fillStyle = '#201632';
    ctx.fillRect(x, y, 2, 3);
    const flap = Math.sin(tick * 1.8) > 0 ? -1 : 1;
    for (const sign of [-1, 1]) {
      ctx.fillRect(x + 2 * sign, y + flap, 2, 2);
      ctx.fillRect(x + 4 * sign, y + 2 * flap, 2, 1);
    }
    ctx.restore();
    return;
  }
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

// Keep the borders below furniture and leave the walking lane readable.
export function seasonalFloor(c:CanvasRenderingContext2D,theme:SeasonalTheme,x:number,y:number,w:number,h:number,t:number,aisle:boolean){
  if(theme==='none') return;
  const winter=theme==='christmas';
  c.save();
  c.translate(x,y);
  c.fillStyle=winter?'#277d8626':'#51166e45';
  c.fillRect(0,0,w,h);
  const mid=aisle?h/2:h-11;
  const d=aisle?13:7;
  c.fillStyle=winter?'#93203ee6':'#361646ee';
  c.fillRect(0,mid-d,w,2*d);
  c.fillStyle=winter?'#ffd790':'#f68138';
  for(const s of [-1,1]) c.fillRect(0,mid+s*(d-2),w,1);
  for(let i=14;i<w-7;i+=32){
    c.save(); c.translate(i,mid);
    c.globalAlpha*=.78+.21*Math.sin(t*2+i);
    c.strokeStyle=winter?'#fffad3':'#ffb35a';
    c.beginPath();
    for(let k=0;k<(winter?6:8);k++){
      c.rotate(Math.PI/(winter?3:4));
      c.moveTo(0,0);c.lineTo(0,d*.74);
      if(winter){c.moveTo(-2,d*.58);c.lineTo(0,d*.35);c.lineTo(2,d*.58)}
      else {c.moveTo(0,d*.56);c.quadraticCurveTo(1,d*.32,d*.396,d*.396)}
    }
    c.stroke(); c.restore();
  }
  c.restore();
}

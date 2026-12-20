import { salon } from './salon';
import { mix } from '../../art/core/color';
import {houseStyle, mosaic, panel, miniature, motif} from './districtArt';
import {venueDye} from './venueCrests';
import {parquet} from './interiorArt';
import { finishSurface } from './floorFinish';
import { roomStyle, finishes, type Finish } from '../layout/roomStyle';
import { officeInlay, roomFinish, styledFurnitureVariant } from './roomDetails';
import { cavernSprite } from './cavern';
import { paintPromenade } from './promenade';
import { paintGround, paintFeature } from './grounds';
import { departmentArt } from './departmentArt';
import type { Department } from '../layout/departments';
import { exhibitSprite } from './exhibits';
import type { Exhibit } from '../layout/venue';
// Representação visual das áreas: caches estáticos (piso, paredes, itens de parede fixos) e
// listas de móveis/itens dinâmicos prontos para o desenho por frame.
import { FURNITURE, TILE, type ArtModule, type FurnitureKind, type FurnitureSprites, type Sprite } from '../../art/api';
import { hash32 } from '../../../../shared/hash';
import type { AreaLayout, WallItemPlacement, WallSegment } from '../layout/types';
import type { RoomState } from '../sim/room-state';
import type { WallArtAsset, WorldAssets } from '../assets';
import type { SeasonalTheme } from '../api';
import { decorateSeasonalRug, decorateSeasonalWall, seasonalRugColor, seasonalWallStyle } from './seasonal';

/** Margem acima da área no cache de paredes (itens que passam do topo da face). */
export const WALL_MARGIN = 16;

/** Itens de parede redesenhados a cada frame (o resto vai para o cache). */
const DYNAMIC_WALL: ReadonlySet<FurnitureKind> = new Set<FurnitureKind>(['window', 'clock', 'whiteboard', 'tv', 'elevator', 'light_switch', 'sign', 'mirror']);

export interface FurnVis {
  house?: Finish;
  season?: SeasonalTheme;
  dye?: string;
  id: string;
  kind: FurnitureKind;
  variant?: string;
  seed: number;
  /** Âncora no mundo (centro inferior do footprint + deslocamento). */
  ax: number;
  ay: number;
  order: number;
  areaId: string;
  /** Mesa: spot do assento cuja atividade aparece na tela. */
  seatSpot?: string;
  /** Sprites por estado (resolvidos sob demanda). */
  states: (FurnitureSprites | null | undefined)[];
}

export interface WallVis {
  id: string;
  kind: FurnitureKind;
  variant?: string;
  seed: number;
  cx: number;
  baseY: number;
  on: 'face' | 'south';
  order: number;
  areaId: string;
}

export interface AreaVis {
  id: string;
  layout: AreaLayout;
  room?: RoomState;
  px: { x: number; y: number; w: number; h: number };
  floor: HTMLCanvasElement;
  walls: HTMLCanvasElement;
  furniture: FurnVis[];
  wallItems: WallVis[];
  sign?: WallVis;
  version: number;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w));
  c.height = Math.max(1, Math.ceil(h));
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return [c, ctx];
}

/** Sprites de um móvel com tolerância a falhas da arte (stub, variante desconhecida...). */
const dyedSprites = new WeakMap<Sprite,Map<string,Sprite>>();
function upholstered(sprite:Sprite,dye:string,house:Finish|undefined,emblemY?:number){
  const key=dye+'|'+house+'|'+emblemY;
  let variants=dyedSprites.get(sprite);
  if(!variants)dyedSprites.set(sprite,variants=new Map());
  const cached=variants.get(key);
  if(cached)return cached;
  const [canvas,c]=makeCanvas(sprite.canvas.width,sprite.canvas.height);
  c.drawImage(sprite.canvas,0,0);
  // Preserve the artist's original shading, metal feet and transparent edges.
  const pixels=c.getImageData(0,0,canvas.width,canvas.height);
  const bytes=pixels.data;
  const rgb=[0,2,4].map(n=>parseInt(dye.slice(n,n+2),16));
  for(let i=0;i<bytes.length;i+=4){
    const value=Math.max(bytes[i],bytes[i+1],bytes[i+2]);
    if(bytes[i+3]<230||value<66||value>230||bytes[i]>215&&bytes[i+1]>144)continue;
    for(let n=0;n<3;n++)bytes[i+n]=bytes[i+n]*.18+rgb[n]*value/165*.82+Math.max(0,value-140)*.65;
  }
  c.putImageData(pixels,0,0);
  if(house && emblemY!==undefined) {
    c.globalCompositeOperation='source-atop';
    motif(c,house,sprite.ax-4,sprite.ay+emblemY,finishes[house][2]);
    c.globalCompositeOperation='source-over';
  }
  const result={...sprite,canvas};
  variants.set(key,result);
  return result;
}

export function furnitureSprites(art: ArtModule, f: { kind: FurnitureKind; season?:SeasonalTheme; house?:Finish; dye?:string; variant?: string; seed: number; states: (FurnitureSprites | null | undefined)[] }, state = 0): FurnitureSprites | null {
  const hit = f.states[state];
  if (hit !== undefined) return hit;
  let s: FurnitureSprites | null = null;
  try {
    s = f.variant?.startsWith('rock:') ? cavernSprite(f.variant.slice(5)) : f.variant?.startsWith('department:') ? departmentArt(f.variant.slice(11) as Department) : (f.kind === 'meeting_table' || f.kind === 'coffee_table') && f.variant?.startsWith('venue:')
      ? exhibitSprite(f.variant.slice(6) as Exhibit, f.kind === 'coffee_table')
      : art.furnitureSprites(f.kind, f.variant, state, { seed: f.seed }) ?? null;
    if (s && !s.base?.canvas) s = null;
  } catch {
    s = null;
  }
  if(s && f.dye && !f.variant?.startsWith('rock:') &&
      ['armchair','sofa','bench','office_chair','office_chair_front','cafe_chair','stool','cafe_seat'].includes(f.kind)){
    const cushioned = f.kind === 'armchair' || f.kind === 'sofa';
    const crest = cushioned && (f.variant === 'down' || !f.variant) ? -24 : f.kind === 'office_chair_front' ? -20 : undefined;
    s={base:upholstered(s.base,f.dye,f.house,crest),front:s.front&&upholstered(s.front,f.dye,f.house,cushioned ? -11 : undefined)};
  }
  if (s && f.house && f.dye) {
    const base=salon(s.base,f.kind,f.variant,f.house,f.dye,f.season ?? 'none',f.seed);
    if(base!==s.base)s={...s,base};
  }
  f.states[state] = s;
  return s;
}

const opaqueCache = new WeakMap<HTMLCanvasElement, { x: number; y: number; w: number; h: number }>();

/** Caixa dos pixels opacos de um canvas (cache por canvas). */
export function opaqueBounds(c: HTMLCanvasElement): { x: number; y: number; w: number; h: number } {
  const hit = opaqueCache.get(c);
  if (hit) return hit;
  let box = { x: 0, y: 0, w: c.width, h: c.height };
  try {
    const ctx = c.getContext('2d');
    if (ctx && c.width > 0 && c.height > 0) {
      const d = ctx.getImageData(0, 0, c.width, c.height).data;
      let x0 = c.width;
      let y0 = c.height;
      let x1 = -1;
      let y1 = -1;
      for (let y = 0; y < c.height; y++) {
        for (let x = 0; x < c.width; x++) {
          if (d[(y * c.width + x) * 4 + 3] > 16) {
            if (x < x0) x0 = x;
            if (x > x1) x1 = x;
            if (y < y0) y0 = y;
            if (y > y1) y1 = y;
          }
        }
      }
      if (x1 >= 0) box = { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
    }
  } catch {
    // canvas "tainted" ou indisponível: usa o tamanho inteiro
  }
  opaqueCache.set(c, box);
  return box;
}

/** Posição de desenho de um item de parede (canto superior esquerdo, px de mundo). */
export function wallItemOrigin(w: WallVis, s: Sprite): { x: number; y: number } {
  if (w.on === 'south') {
    // sobre a mureta: centraliza o conteúdo opaco pouco abaixo do topo da parede sul
    const b = opaqueBounds(s.canvas);
    const top = w.baseY - TILE;
    return { x: Math.round(w.cx - (b.x + b.w / 2)), y: Math.round(top + 9 - (b.y + b.h / 2)) };
  }
  return { x: Math.round(w.cx - s.ax), y: Math.round(w.baseY - s.ay) };
}

export function wallSprites(art: ArtModule, kind: FurnitureKind, variant: string | undefined, state: number, seed: number): FurnitureSprites | null {
  try {
    const s = art.furnitureSprites(kind, variant, state, { seed });
    return s && s.base?.canvas ? s : null;
  } catch {
    return null;
  }
}

function drawWallSegment(art: ArtModule, ctx: CanvasRenderingContext2D, w: WallSegment): void {
  try {
    if (w.kind === 'face') art.drawWallFace(ctx, w.x, w.y, w.w, w.style, w.doorways ? { doorways: w.doorways } : undefined);
    else if (w.kind === 'south') art.drawSouthWall(ctx, w.x, w.y, w.w, w.style, w.doorways ? { doorways: w.doorways } : undefined);
    else art.drawWallTop(ctx, w.x, w.y, w.w, w.h, w.style);
  } catch {
    ctx.fillStyle = w.style.base;
    ctx.fillRect(w.x, w.y, w.w, w.kind === 'face' ? 2 * TILE : w.kind === 'south' ? TILE : w.h);
  }
}

/** Topo (px acima do rodapé) de quadros e pôsteres na face da parede (logo abaixo da tampa). */
const WALL_ART_TOP = 28;

/**
 * Arte gerada por IA para um quadro/pôster: só do tamanho do lugar (quadros de 2 tiles nunca
 * recebem as pinturas largas); pôsteres preferem a mesma variante do procedural. Puro.
 */
export function pickWallArt(assets: WorldAssets | null, kind: 'painting' | 'poster', tiles: number, variant: string | undefined, seed: number): WallArtAsset | null {
  if (!assets) return null;
  let pool = assets.wallArt.filter((a) => a.kind === kind && a.tiles === tiles);
  if (kind === 'poster' && variant) {
    const same = pool.filter((a) => a.variant === variant);
    if (same.length) pool = same;
  }
  if (!pool.length) return null;
  return pool[(seed >>> 0) % pool.length];
}

/**
 * Desenha a arte pronta (com moldura/contorno próprios) no lugar do item procedural, em tamanho
 * nativo e pixels inteiros. Retorna false se o asset não tem versão pronta (pintura sem moldura).
 */
function drawWallArtAsset(ctx: CanvasRenderingContext2D, item: WallVis, a: WallArtAsset): boolean {
  const img = a.framed ?? (a.kind === 'poster' ? a : null);
  if (!img) return false;
  const x = Math.round(item.cx - img.w / 2);
  const y = item.baseY - WALL_ART_TOP;
  // sombra suave na parede (direita e embaixo), como nos itens procedurais
  ctx.fillStyle = 'rgba(30,34,52,0.16)';
  ctx.fillRect(x + img.w, y + 1, 1, img.h);
  ctx.fillRect(x + 1, y + img.h, img.w, 1);
  ctx.drawImage(img.img, x, y);
  return true;
}

/** Pintura sem moldura pronta: recorte central em tamanho nativo dentro da moldura procedural. */
function drawRawPainting(ctx: CanvasRenderingContext2D, s: Sprite, ox: number, oy: number, a: WallArtAsset): void {
  let r = s.rects?.art;
  if (!r) {
    const b = opaqueBounds(s.canvas);
    r = { x: b.x + 2, y: b.y + 2, w: b.w - 4, h: b.h - 4 };
  }
  if (r.w <= 2 || r.h <= 2) return;
  const sw = Math.min(a.w, r.w);
  const sh = Math.min(a.h, r.h);
  const sx = Math.floor((a.w - sw) / 2);
  const sy = Math.floor((a.h - sh) / 2);
  ctx.drawImage(a.img, sx, sy, sw, sh, ox + r.x + Math.floor((r.w - sw) / 2), oy + r.y + Math.floor((r.h - sh) / 2), sw, sh);
}

/** Tom leve da sala sobre o piso (multiplicação: mantém veios e rejunte). */
function tintFloor(ctx: CanvasRenderingContext2D, px: { x: number; y: number; w: number; h: number }, color: string, strength = 0.1): void {
  const m = /^#?([0-9a-f]{6})$/i.exec(color.trim());
  if (!m) return;
  const n = parseInt(m[1], 16);
  const k = strength;
  const ch = (v: number) => Math.round(255 + (v - 255) * k);
  ctx.save();
  ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = `rgb(${ch((n >> 16) & 255)},${ch((n >> 8) & 255)},${ch(n & 255)})`;
  ctx.fillRect(px.x, px.y, px.w, px.h);
  ctx.restore();
}

export function buildAreaVis(art: ArtModule, layout: AreaLayout, room: RoomState | undefined, assets: WorldAssets | null, theme: SeasonalTheme = 'none', place?: string): AreaVis {
  const r = layout.rect;
  const px = { x: r.x * TILE, y: r.y * TILE, w: r.w * TILE, h: r.h * TILE };

  // ---- piso + tapetes
  const [floor, fctx] = makeCanvas(px.w, px.h);
  fctx.translate(-px.x, -px.y);
  for (const f of layout.floors) {
    try {
      art.drawFloor(fctx, f.kind, f.x, f.y, f.w, f.h, { seed: f.seed, tint: f.tint, tint2: f.tint2 });
      if (!layout.ground) finishSurface(fctx,f.kind,f.x,f.y,f.w,f.h);
    } catch {
      fctx.fillStyle = '#d9dde2';
      fctx.fillRect(f.x, f.y, f.w, f.h);
    }
  }
  if (layout.floorTint) tintFloor(fctx, px, layout.floorTint, layout.title ? 0.38 : 0.1);
  if (layout.ground || layout.feature || layout.promenade) {
    fctx.save();
    fctx.translate(px.x, px.y);
    paintGround(fctx, layout);
    if (layout.promenade) paintPromenade(fctx, layout.promenade, px.w, px.h, theme);
    if (layout.feature) {
      fctx.translate(2 * TILE, 3 * TILE);
      paintFeature(fctx, layout.feature);
    }
    fctx.restore();
  }
  const house = houseStyle(layout, place);
  const style = roomStyle(layout, place);
  const dye = venueDye(place) ?? (finishes[style][1].slice(1)+' '+finishes[style][3].slice(1));
  const fabric = theme === 'none' ? dye : mix('#'+dye.slice(0,6), seasonalRugColor(theme,''),.55).slice(1)+dye.slice(6);
  roomFinish(fctx, layout);
  officeInlay(fctx, layout);
  parquet(fctx,layout,place??layout.promenade??layout.feature);
  mosaic(fctx,layout,house,place);
  for (const rug of layout.rugs) {
    const [ground,,gold] = finishes[house];
    const weave = mix(ground,'#'+dye.slice(0,6),.54);
    const color = mix(weave,seasonalRugColor(theme,weave),.68);
    try {
      art.drawRug(fctx, rug.x, rug.y, rug.w, rug.h, color, rug.seed);
    } catch {
      fctx.fillStyle = color;
      fctx.fillRect(rug.x, rug.y, rug.w, rug.h);
    }
    if(layout.kind!=='corridor' && rug.w>=40 && rug.h>=32){
      const x=Math.round(rug.x),y=Math.round(rug.y),w=Math.floor(rug.w),h=Math.floor(rug.h);
      fctx.fillStyle=gold;
      for(const u of [x+3,x+w-4]) fctx.fillRect(u,y+4,1,h-8);
      for(const v of [y+3,y+h-4]) fctx.fillRect(x+4,v,w-8,1);
      for(const u of [x+5,x+w-12])for(const v of [y+5,y+h-12])motif(fctx,house,u,v,gold);
    }
    decorateSeasonalRug(fctx, theme, rug);
  }

  if (layout.kind === 'reception' && !layout.title) {
    // The entrance runner leads through the open rails to the lift carpet.
    const holiday = theme === 'christmas';
    const x = px.x + 5 * TILE, y = px.y + (holiday ? 8 : 5) * TILE;
    const w = 3 * TILE, h = px.y + px.h - y;
    fctx.fillStyle = holiday ? '#9b243b' : '#1c5066';
    fctx.fillRect(x, y, w, h);
    fctx.fillStyle = '#ffd685';
    for (const edge of [x + 2, x + w - 4]) fctx.fillRect(edge, y, 2, h);
    if (holiday) decorateSeasonalRug(fctx, theme, { x, y, w, h });
    else {
      for (let v = y; v < y + h; v += TILE) {
        for (let i = 0; i < 7; i++) {
          const offset = Math.abs(i - 3);
          fctx.fillStyle = i === 3 ? '#ffdd91' : '#55a29e';
          for (const d of [-1, 1]) fctx.fillRect(x + w / 2 + d * offset - 1, v + 5 + i, 2, 1);
        }
        for (const edge of [x + 5, x + w - 6]) fctx.fillRect(edge, v, 1, 12);
      }
    }
  }

  // ---- paredes + itens de parede fixos
  const [walls, wctx] = makeCanvas(px.w, px.h + WALL_MARGIN);
  wctx.translate(-px.x, -px.y + WALL_MARGIN);
  const order = { face: 0, south: 1, cap: 2 } as const;
  for (const w of [...layout.walls].sort((a, b) => order[a.kind] - order[b.kind])) drawWallSegment(art, wctx, { ...w, style: seasonalWallStyle(theme, layout.ground || w.kind === 'cap' ? w.style : panel(w.style,house)) });
  for (const w of layout.walls) decorateSeasonalWall(wctx, theme, w);

  const wallItems: WallVis[] = [];
  let sign: WallVis | undefined;
  for (const it of layout.wallItems) {
    const vis = toWallVis(it, layout.id);
    if (DYNAMIC_WALL.has(it.kind)) {
      if (it.kind === 'sign') sign = vis;
      else wallItems.push(vis);
      continue;
    }
    // quadros e pôsteres: arte de IA pronta (quando houver) no lugar do procedural
    const ai = it.kind === 'painting' || it.kind === 'poster' ? pickWallArt(assets, it.kind, it.kind === 'poster' ? 1 : it.variant === 'wide' ? 4 : 2, it.variant, vis.seed) : null;
    if (ai && vis.on === 'face' && drawWallArtAsset(wctx, vis, ai)) continue;
    const s = wallSprites(art, it.kind, it.variant === 'wide' ? undefined : it.variant, 0, vis.seed);
    if (!s) continue;
    const o = wallItemOrigin(vis, s.base);
    wctx.drawImage(s.base.canvas, o.x, o.y);
    if (!ai && it.kind === 'painting' && vis.on === 'face') miniature(wctx, house, vis.cx - 11, vis.baseY - 25);
    if (ai && it.kind === 'painting') drawRawPainting(wctx, s.base, o.x, o.y, ai);
  }

  // ---- móveis
  const furniture: FurnVis[] = layout.furniture.map((f) => {
    const def = FURNITURE[f.kind];
    const ax = (f.tx + def.footprint.w / 2) * TILE + (f.dx ?? 0);
    const ay = (f.ty + def.footprint.h) * TILE + (f.dy ?? 0);
    return {
      id: f.id,
      kind: f.kind,
      house,
      dye: fabric,
      season: theme,
      variant: styledFurnitureVariant(f.kind, f.variant, style),
      seed: hash32(f.id),
      ax,
      ay,
      order: f.order,
      areaId: layout.id,
      seatSpot: layout.spots.find((s) => s.deskId === f.id)?.id,
      states: [],
    };
  });

  return { id: layout.id, layout, room, px, floor, walls, furniture, wallItems, sign, version: room?.version ?? 0 };
}

export function toWallVis(it: WallItemPlacement, areaId: string): WallVis {
  return { id: it.id, kind: it.kind, variant: it.variant, seed: hash32(it.id), cx: it.cx, baseY: it.baseY, on: it.on, order: it.order, areaId };
}

/** Desenha paredes e piso de um conjunto de segmentos/pisos num contexto já transformado (camada base). */
export function paintShell(art: ArtModule, ctx: CanvasRenderingContext2D, floors: AreaLayout['floors'], walls: WallSegment[]): void {
  for (const f of floors) {
    try {
      art.drawFloor(ctx, f.kind, f.x, f.y, f.w, f.h, { seed: f.seed, tint: f.tint, tint2: f.tint2 });
    } catch {
      ctx.fillStyle = '#9fc77f';
      ctx.fillRect(f.x, f.y, f.w, f.h);
    }
  }
  for (const w of walls) drawWallSegment(art, ctx, w);
}

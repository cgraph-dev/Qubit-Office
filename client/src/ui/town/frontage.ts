import type { StreetExtent } from './streetVisibility';
import type { Occluder } from './trackedWalker';
import { deckSlope } from '../../art/town/deckSlope';
import {districts, flueMount} from './districtRoofs';
import {streetOptics,type GroundPass} from './streetOptics';
import { roofSection, cityRise, roofSignals, behindUpperFloors, streetCutout } from './metropolitan';
import { groundPitch } from '../../art/town/projection';
import { facadeDensity } from '../../art/town/cityScale';
import { streetDoor } from './automaticDoor';
import { canopyLights, winterStrip } from './festivals';
import { ambulance, ambulanceAt } from './ambulance';
import { prisonWindows } from './prisonWindows';
import type { SeasonalTheme } from '../../world/api';
import { holiday } from './holiday';
import { lettering } from './signage';
import { beginWindows, paintWindows, type WindowVisit } from './windows';
import { lanterns, roofAtmosphere, roofLife } from './regional';
import { meteor } from './incidents';
import { streetLife } from './streetLife';
import { cityEffect } from './cityEffect';
import { building, entranceScale, type Sign } from './architecture';
import { facade } from './facades';

type C = CanvasRenderingContext2D;
export type StreetLayer = {
  /** Light spill only, composited after the night wash and before aircraft. */
  groundPass?: GroundPass;
  signBounds?: {x:number; y:number; width:number; height:number}[];
  occluder?: Occluder;
  extent?: StreetExtent;
  patrolPadHidden?: boolean;
  streetMask?: Path2D;
  streetCutout?: Path2D;
  reveal?: (p: {x:number;y:number}) => StreetLayer | undefined;
  glow?: (c:C, time:number, night:number)=>void;
  x?: number;
  y: number;
  paint: (c: C, time: number, openings: Map<string, number>, night?: number, drill?: number,
    visitors?: ReadonlyMap<string, WindowVisit>, zooAge?: number, theme?: SeasonalTheme, fireLift?: number, bypass?: boolean) => void;
};

// Authored coordinates are half world units. Cache each silhouette separately so
// a roof can hide a passerby and the same passerby can walk in front of the steps.
export function frontage(id: string, cx: number, base: number, w: number, h: number, rise = cityRise(id)): StreetLayer {
  // The footprint controls collisions. The parapet projects above its back
  // edge, while the entry, door animation and sign retain one ground anchor.
  const sprite = document.createElement('canvas');
  const liveOverlay = document.createElement('canvas');
  const pad = 10;
  const density = facadeDensity(w);
  sprite.width = (w + 2 * pad) * density;
  sprite.height = (h + rise + 2 * pad) * density;
  liveOverlay.width = sprite.width; liveOverlay.height = sprite.height;
  const g = sprite.getContext('2d')!;
  const live = liveOverlay.getContext('2d')!;
  g.scale(density, density);
  g.translate(pad, pad + rise);
  const cavern = id === 'cave' || id === 'dungeon';
  const built = !cavern && id !== 'zoo';
  let signBounds: StreetLayer['signBounds'];
  let lamp: ReturnType<typeof neonSign> | undefined;
  if (!built) {
    g.scale(w / 122, h / 65);
    facade(g, id, 2);
  } else {
    beginWindows(sprite, id);
    building(g, id, w / 2, h, w, h, (sign) => {
      // Only the threshold follows ground projection. Signs stand upright.
      signBounds = [{
        x: cx * 2 - w * sign.width / 100,
        y: base * 2 * groundPitch - 2 * h * (1 - sign.v / 100),
        width: 2 * w * sign.width / 100,
        height: 2 * h * 14 / 100,
      }];
      lamp = neonSign(id, w, h, sign);
    }, rise);
    // A recessed return wall behind the street elevation. Its joints run
    // towards the back of the lot and meet the base of each pier.
    if (!cityRise(id) && id !== 'prison' && id !== 'castle' && id !== 'restaurant') {
      g.save();
      g.globalCompositeOperation = 'destination-over';
      g.translate(w * 0.95, h * 0.97);
      g.transform(1, -deckSlope, 0, 1, 0, 0);
      const depth = w * 0.048,
        rise = h * 0.72;
      for (let j = 7; j >= 1; j--) {
        g.fillStyle = '#21193b88';
        g.fillRect(0, (-rise * j) / 8, depth, 0.65);
      }
      g.fillStyle = '#ffcb8866';
      g.fillRect(depth - 1, -rise, 0.5, rise);
      g.fillStyle = '#484156';
      g.fillRect(0, -rise, depth, rise);
      g.restore();
    }
    // Upper-left light, straight vertical walls. Cast shade on the actual
    // facade rather than duplicating the silhouette behind its roofline.
    g.save();
    g.globalCompositeOperation = 'source-atop';
    const sun = g.createLinearGradient(0, 0, w, h * 0.3);
    sun.addColorStop(0, '#ffecbc28');
    sun.addColorStop(0.46, '#ffecbc00');
    sun.addColorStop(1, '#29143628');
    g.fillStyle = sun;
    g.fillRect(0, -rise, w, h + rise);
    // Bake the contact shadow under source-atop so it cannot shade streets
    // through the open corners of a vault, stepped roof or pediment.
    if (!rise) {
      const depth=Math.max(9,Math.min(18,h*.18));
      const shade=g.createLinearGradient(0,0,0,depth);
      shade.addColorStop(0,'#10172d66');
      shade.addColorStop(1,'#10172d00');
      g.fillStyle=shade;
      g.fillRect(0,0,w,depth);
    }
    g.restore();
  }
  const x = cx * 2,
    y = base * 2;
  const left = x - w - pad * 2,
    top = y - 2 * (h + rise + pad);
  const width = (sprite.width * 2) / density,
    height = (sprite.height * 2) / density;
  const { sx, sy } = entranceScale(w, h,id);
  // Keep the full elevation for street zoom. Avoid shrinking 4x art
  // on every frame when a facade occupies only a few dozen pixels.
  const overview=document.createElement('canvas');
  overview.width=Math.ceil(width/2);
  overview.height=Math.ceil(height/2);
  const reduced=overview.getContext('2d')!;
  reduced.imageSmoothingQuality='high';
  reduced.drawImage(sprite,0,0,overview.width,overview.height);
  // Mount seasonal trim on the actual ledges. Split around the dispatch
  // gallery, rooftop garden and FX towers so equipment and signs stay clear.
  const ledges: Record<string, number[][]> = {
    homes: [[4,24,92]],
    suburb: [[4,24,92]],
    hall: [[4,54,23],[73,54,23]],
    school: [[4,36,23],[73,36,23]],
    theatre: [[3,33,22],[75,33,22]],
    market: [[4,22,92]],
    cafe: [[3,24,25],[72,24,25]],
    restaurant: [[4,38,92]],
    hotel: [[4,54,23],[73,54,23]],
    tower: [[5,67,22],[73,67,22]],
    bank: [[4,24,92]],
    exchange: [[4,22,92]],
    brokerage: [[8,13,25],[34,22,32],[67,13,25]],
    police: [[3,30,26],[71,30,26]],
    hospital: [[3,30,32],[65,30,32]],
    tech: [[2,21,96]],
    studio: [[3,21,94]],
    cinema: [[4,20,92]],
    cabaret: [[4,20,92]],
    alley: [[4,20,92]],
    arcade: [[3,23,94]],
    fire: [[3,22,30],[67,22,30]],
    depot: [[5,22,23],[30,22,40],[72,22,23]],
    prison: [[2,19,20],[25,43,50],[78,19,20]],
    station: [[4,59,23],[28,44,44],[73,59,23]],
  };
  const trimRuns = cityRise(id) && !districts[id] ? [[ -w*.94,-64,w*.6 ],[w*.34,-64,w*.6]] : ledges[id]?.map(([x,y,span]) => [(x-50)*w/50,(y-100)*h/50,span*w/50]);
  const strip = winterStrip(w * .87);
  // Distant eave details share a small looping strip. Keep all interactive
  // features (doors, window occupants and the lights below) on the live clock.
  const eaves = new Map<number,HTMLCanvasElement>();
  const neon = ['cabaret', 'arcade', 'cinema', 'alley'].includes(id);
  const cutout = rise ? streetCutout(id,cx,base,w,h,rise) : undefined;
  let compact: StreetLayer | undefined;
  return {
    groundPass: rise ? streetOptics(x,y,w,h,roofSection(id),overview,pad) : undefined,
    signBounds,
    occluder: built ? {source:sprite,left,top:y*groundPitch+top-y,width,height} : undefined,
    patrolPadHidden: id==='police' && !rise,
    streetMask: id === 'tower' ? cutout : undefined,
    streetCutout: id === 'tower' ? undefined : cutout,
    reveal: rise && !['tower','tech','police'].includes(id) ? p => behindUpperFloors(id,cx,base,w,h,p)
      ? compact ??= frontage(id,cx,base,w,h,0) : undefined : undefined,
    y,
    paint(c, t, openings, night = 0, drill = -1, visitors, _age, theme = "none", fireLift, bypass) {
      const m = c.getTransform();
      if (
        left * m.a + m.e > c.canvas.width ||
        (left + width) * m.a + m.e < 0 ||
        y * m.d + (top - y) * m.a + m.f > c.canvas.height ||
        (top + height + (id === 'hospital' ? 42 : 0)) * m.d + m.f < 0
      )
        return;
      c.save();
      c.imageSmoothingEnabled = m.a < density/2;
      // Raise the facade above its footprint. Keep its threshold anchored.
      c.translate(x, y);
      c.scale(1, m.a / m.d);
      paintWindows(c, sprite, left - x, top - y, width, height, t, night, id === 'prison' ? undefined : visitors?.get(id), theme === 'christmas');
      // Occupants share the room layer under the permanent frame and grille.
      if (id === 'prison') prisonWindows(c, w, h, t, visitors?.get(id));
      c.drawImage(m.a<.45?overview:sprite, left - x, top - y, width, height);
      if (id === 'brokerage' || id === 'cabaret') {
        live.resetTransform(); live.clearRect(0, 0, liveOverlay.width, liveOverlay.height);
        live.save(); live.scale(density, density); live.translate(pad, pad + rise);
        live.globalAlpha = .65 + .3 * Math.sin(t * 5);
        live.fillStyle = id === 'cabaret' ? '#ff8ed2' : '#ffd083';
        for (let i = 0; i < 6; i++) live.fillRect(10 + i * 16, id === 'cabaret' ? 68 + (i % 2) * 8 : 30 + (i % 2) * 22, 2.2, 1.4);
        live.restore();
        c.drawImage(liveOverlay, left - x, top - y, width, height);
      }
      if (id === 'depot' && drill >= 0) meteor(c, drill, h * 1.72);
      if (id === 'station' || id === 'theatre' || id === 'school') lanterns(c, id, t, night, w, h);
      if (cityRise(id) && !districts[id]) roofSignals(c,id,w,h,rise,t);
      else roofLife(c, id, w, h, t, rise);
      if (!['tower','tech','hospital','police'].includes(id)) roofAtmosphere(c, id, w, h, t, night);
      streetLife(c, id, t, w, h, fireLift, bypass);
      if (lamp) {
        c.save();
        const phase = (t / 5 + cx * 0.037) % 1;
        c.globalAlpha = 0.08 + night * (0.82 + 0.09 * Math.sin(t * 1.6 + x));
        c.globalCompositeOperation = 'screen';
        c.drawImage(lamp.canvas, -lamp.width / 2, lamp.top, lamp.width, lamp.height);
        // Brief reflected sweep through the actual neon glyphs, not the wall.
        if (phase < 0.28 && m.a > 0.5) {
          const u = (phase / 0.28 - 0.5) * lamp.width;
          c.beginPath();
          c.moveTo(u, lamp.top);
          c.lineTo(u + 14, lamp.top);
          c.lineTo(u - 4, lamp.top + lamp.height);
          c.lineTo(u - 18, lamp.top + lamp.height);
          c.clip();
          c.globalAlpha = 0.62;
          c.drawImage(lamp.canvas, -lamp.width / 2, lamp.top, lamp.width, lamp.height);
        }
        c.restore();
      }
      if (trimRuns && theme !== 'none') {
        for (const [start, y, span] of trimRuns) {
          if (theme === 'christmas') {
            c.fillStyle = '#afcfe5';
            c.fillRect(start,y-2,span,3);
            c.fillStyle = '#f2fcff';
            c.fillRect(start,y-2,span,1.5);
          }
          const count = Math.max(2, Math.round(span/8));
          for (let i=0;i<count;i++) {
            c.fillStyle = (i+Math.floor(t*2))%3 ? '#ffcd71' : theme === 'christmas' ? '#7dfff8' : '#f77843';
            c.fillRect(start+(i+.5)*span/count-1,y+1,2,2);
          }
        }
      } else if (built && theme!=='none') {
        if (m.a<.32 && theme==='christmas') {
          const index=Math.floor(t*6)%12;
          let stamp=eaves.get(index);
          if(!stamp){
            stamp=document.createElement('canvas');
            stamp.width=Math.ceil(w+24);
            stamp.height=Math.ceil(h+24);
            const g=stamp.getContext('2d')!;
            g.translate(stamp.width/2,h+12);
            g.scale(.5,.5);
            canopyLights(g,theme,index*Math.PI/18,w,h,cx,strip);
            eaves.set(index,stamp);
          }
          c.drawImage(stamp,-stamp.width,-2*h-24,stamp.width*2,stamp.height*2);
        } else canopyLights(c,theme,t,w,h,cx,strip);
      }
      holiday(c, id, theme, t, w, h, visitors?.has(id));
      const drillPose = id === 'hospital' ? ambulanceAt(t) : undefined;
      const open = Math.max(openings.get(id) ?? 0, drillPose?.door ?? 0);
      if(built && open>0) streetDoor(c,id,0,-.06*h,w*sx*.2,h*sy*.32,open);
      if (built) {
        // Warm entrance sconces pulse independently of the door animation.
        for (const side of [-1, 1]) {
          const u = side * w * sx * 0.32;
          const v = -h * (0.06 + sy * 0.26);
          const radius = 5 + Math.sin(t * 2 + x + side) * 0.8;
          const light = c.createRadialGradient(u, v, 0, u, v, radius);
          light.addColorStop(0, '#fff5a8b0');
          light.addColorStop(1, '#ffab3d00');
          c.fillStyle = light;
          c.fillRect(u - radius, v - radius, radius * 2, radius * 2);
        }
      }
      if (id === 'fire') {
        for (const d of [-1, 1]) {
          c.fillStyle = Math.sin(t * 5) * d > 0 ? '#fff6db' : '#f85243';
          c.fillRect(d * w * 0.65 - 2, -h * 1.63, 4, 2);
        }
      }
      if (neon && lamp) {
        for (let j = -4; j <= 4; j++) {
          c.fillStyle = (Math.floor(t * 6) + j + 4) % 4 ? (districts[id]?.accent ?? '#ff7b99') : '#fff3a7';
          c.fillRect((j * w) / 5 - 1, lamp.canopyY - 1, 2, 2);
        }
      }
      if (id === 'restaurant') {
        const flue=flueMount(id,w,h);
        for (let i = 0; i < 7; i++) {
          const u = (t * 0.45 + i / 7) % 1;
          c.globalAlpha = (1 - u) * 0.68;
          c.fillStyle = '#fff8ec';
          c.fillRect(2*flue.x-w-1.5 + Math.sin(7 * u + t) * 4*u + u * 9, 2*(flue.y-h-7) - u * 23, 3 + u * 3, 4);
        }
      }
      if (cavern) {
        const span = Math.min(w * .47, h * .72);
        cityEffect(c, 'portal.open', 0, -h * .08, t, span / 43);
        cityEffect(c, 'ghost.appear', 0, -h * .35, t % 6, .75);
        for (let j = 0; j < 12; j++) {
          const u = (t * 0.3 + j / 12) % 1;
          c.globalAlpha = Math.sin(Math.PI * u);
          c.fillStyle = id === 'cave' ? '#86f7ff' : '#ffa356';
          c.fillRect(Math.sin(j * 47 + u * 3) * w * 0.28, -u * h * 0.8, 2, 3);
        }
      }
      c.restore();
      if (drillPose) {
        c.save();
        c.translate(x, y);
        ambulance(c, t, drillPose);
        c.restore();
      }
    },
  };
}

// Cache only the luminous tubing around the original lettering. The sprite
// remains depth sorted with the building, including during dusk transitions.
function neonSign(id: string, w: number, h: number, sign: Sign) {
  const { label, width, v, size } = sign;
  const canvas = document.createElement('canvas');
  const sx = w * 0.03,
    sy = h * 0.03;
  canvas.width = Math.ceil(width * sx + 48);
  canvas.height = Math.ceil(12 * sy + 48);
  const g = canvas.getContext('2d')!;
  g.translate(canvas.width / 2, 24);
  g.scale(sx, sy);
  const tint = districts[id] && ['studio','alley','cabaret','cinema'].includes(id)
    ? districts[id].accent
    : id === 'arcade'
    ? '#ff207d'
    : ['hotel', 'tower', 'police', 'tech', 'market'].includes(id)
      ? '#14edff'
      : '#ff9229';
  g.shadowColor = tint;
  g.shadowBlur = 10;
  g.strokeStyle = tint;
  g.lineWidth = 0.8;
  g.strokeRect(-width / 2 + 1, 1, width - 2, 10);
  g.scale(sy / sx, 1);
  for (const blur of [14, 6, 2]) {
    g.shadowBlur = blur;
    lettering(g, label, size, 6, blur === 2 ? '#fffdea' : tint);
  }
  return {
    canvas,
    width: (canvas.width * 2) / 3,
    height: (canvas.height * 2) / 3,
    top: ((v - 100) * h) / 50 - 16,
    canopyY: (v + 14 - 100) * h / 50,
  };
}

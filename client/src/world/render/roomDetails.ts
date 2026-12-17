import { recital } from './performance';
import { FURNITURE, TILE } from '../../art/api';
import type { AreaLayout } from '../layout/types';
import type { FurnVis } from './scene';

type C = CanvasRenderingContext2D;
const ink = '#30283e',
  brass = '#ffc465',
  ivory = '#fff2c0';

// Grounded accents share the existing footprints, including movable desks.
export function roomFinish(c: C, area: AreaLayout) {
  const { x, y, w, h } = area.rect;
  c.save();
  c.translate(x * TILE, y * TILE);
  if (!area.ground && area.kind !== 'corridor') {
    const trim = area.kind === 'restroom' ? '#367281' : area.floorTint || '#72494c';
    for (const side of [7, w * TILE - 9]) {
      c.fillStyle = '#35253835';
      c.fillRect(side - 2, 12, 6, h * TILE - 24);
      c.fillStyle = trim;
      c.fillRect(side, 12, 2, h * TILE - 24);
      for (let j = 20; j < h * TILE - 12; j += 32) {
        c.fillStyle = ink;
        c.fillRect(side - 1, j, 4, 5);
        c.fillStyle = brass;
        c.fillRect(side, j + 1, 2, 3);
      }
    }
    const shade = c.createLinearGradient(0, 0, 0, 52);
    shade.addColorStop(0, '#1b142c66');
    shade.addColorStop(1, '#1b142c00');
    c.fillStyle = shade;
    c.fillRect(0, 0, w * TILE, 52);
  }
  for (const f of area.furniture) {
    const def = FURNITURE[f.kind];
    if (!def.blocks) continue;
    const px = (f.tx - x) * TILE + (f.dx ?? 0),
      py = (f.ty - y + def.footprint.h) * TILE + (f.dy ?? 0);
    const width = def.footprint.w * TILE;
    c.fillStyle = '#24133224';
    c.fillRect(px + 2, py - 5, width, 7);
    c.fillStyle = '#231a342d';
    c.fillRect(px + 2, py - 3, width - 4, 4);
  }
  c.restore();
}

// Small ambient loops stay below people, speech, and foreground furniture.
export function roomAir(c: C, a: AreaLayout, t: number, daylight = 0) {
  if (a.kind === 'corridor') return aisleLights(c,a,t);
  const w = a.rect.w * TILE,
    h = a.rect.h * TILE;
  const phase = a.rect.x * 13 + a.rect.y * 7;
  const stone = a.ground === 'rock',
    green = a.ground === 'grass';
  const shore = a.ground === 'sand' || a.ground === 'pier' || a.ground === 'pool';
  c.save();
  c.translate(a.rect.x * TILE, a.rect.y * TILE);
  // Project the actual window panes onto the floor before drawing furniture.
  if (!a.ground && daylight > 0) {
    for (const item of a.wallItems) {
      if (item.kind !== 'window' || item.on === 'south') continue;
      const x = item.cx - a.rect.x * TILE;
      c.save();
      c.beginPath();
      c.rect(0, 0, w, h);
      c.clip();
      c.translate(x, 12);
      const slant=(x<w/2?1:-1)*(.18+.28*(1-daylight));
      c.transform(1,0,slant,1,0,0);
      c.globalAlpha = daylight * (0.25 + 0.035 * Math.sin(t * 0.7 + phase));
      const light = c.createLinearGradient(0, 0, 0, 82);
      light.addColorStop(0, '#fff3bb');
      light.addColorStop(1, '#fff3bb00');
      c.fillStyle = light;
      for (const pane of [-18, 1]) {
        c.fillRect(pane, 0, 17, 26);
        c.fillRect(pane, 29, 17, 53);
        c.fillStyle='#fff7d3';
        for(let i=0;i<6;i++) {
          const u=t*.14+i*.618;
          c.globalAlpha=daylight*.55*Math.sin(Math.PI*(u%1));
          c.fillRect(pane+7+5*Math.sin(i+t*.57),70-60*(u%1),1.2,1.2);
        }
        c.globalAlpha=daylight*(.25+.035*Math.sin(t*.7+phase));
        c.fillStyle=light;
      }
      c.restore();
    }
  }
  for (let i = 0; i < (a.ground ? 5 : 2); i++) {
    const angle = t * 0.84 + i * 3.1 + phase;
    const x = Math.round(20 + ((i * 47 + phase) % (w - 40)) + Math.sin(angle) * 9);
    const y = Math.round(h * 0.72 + Math.cos(angle * 0.73) * 12 + (i % 3) * 8);
    c.globalAlpha = 0.5 + 0.46 * Math.sin(angle);
    if (green && i % 2 === 0) {
      const wing = 1 + Math.round(1 + Math.cos(t * 13 + i));
      c.fillStyle = i === 0 ? '#ffe477' : '#fff3cd';
      c.fillRect(x - wing, y, wing, 3);
      c.fillRect(x + 1, y, wing, 3);
      c.fillStyle = ink;
      c.fillRect(x, y + 1, 1, 3);
    } else {
      c.globalAlpha *= a.ground ? 0.85 : 0.45;
      c.fillStyle = stone ? '#93f5ff' : shore ? '#deffff' : ivory;
      c.fillRect(x, y, 1, stone ? 5 : 2);
      if (stone || shore) c.fillRect(x - 2, y + 2, 5, 1);
    }
  }
  c.restore();
}

// Sprite-local props. Never draw over the monitor or over a seated character.
export function furnishings(c: C, f: FurnVis, x: number, y: number, width: number, t: number) {
  const tick = t + (f.seed % 73);
  const kind = f.kind;
  if (f.variant?.startsWith('rock:')) return;
  if (f.variant?.startsWith('department:')) {
    const part = f.variant.slice(11);
    const pulse = 0.5 + 0.5 * Math.sin(tick * 3);
    const pixel = (u: number, v: number, w: number, h: number, color: string) => {
      c.fillStyle = color;
      c.fillRect(x + u, y + v, w, h);
    };
    switch (part) {
      case 'shrine':
        for (let i = 0; i < 5; i++) {
          const u = 28 + i * 10;
          const flicker = Math.round(Math.sin(tick * 9 + i * 7));
          pixel(u - 3, 17 + flicker, 8, 9, '#ffa43530');
          pixel(u + flicker, 18 + flicker, 2, 5, '#ff962e');
          pixel(u, 21, 2, 4, '#fffcc2');
        }
        break;
      case 'guard':
        pixel(39, 32, 1 + Math.round(13 * pulse), 2, '#caffad');
        break;
      case 'clinic': {
        pixel(10, 12, 21, 16, ink);
        const trace = [0,0,0,-1,0,0,2,-5,4,0,0,0,-1,0,0,0,0,0];
        const head = Math.floor(tick * 12) % trace.length;
        trace.forEach((v, i) => {
          const prev = trace[i - 1] ?? 0;
          pixel(11 + i, 20 + Math.min(v, prev), 1, Math.abs(v - prev) + 1,
            (head - i + trace.length) % trace.length < 6 ? '#89ffbb' : '#377563');
        });
        break;
      }
      case 'flight':
      case 'checkin':
        pixel(70, 9 + 6 * (Math.floor(tick * 0.6) % 4), 16, 3, pulse > 0.5 ? ivory : '#77dbdf');
        break;
      case 'trade':
      case 'data': {
        const i = Math.floor(tick * 4) % 19;
        pixel(9 + 4 * i, 30 - i + Math.round(6 * Math.sin(i)), 3, 5, ivory);
        pixel(10 + 4 * i, 6, 1, 32, '#ffffff27');
        break;
      }
      case 'stage':
        c.save();
        c.translate(x, y + 4);
        c.scale(.5, .5);
        recital(c, tick, true);
        c.restore();
        break;
      case 'sound':
        for (let i=0; i<10; i++) {
          const h=2+Math.round(7+7*Math.sin(tick*5+i*2.7));
          pixel(11+i*7,12,5,17,ink);
          pixel(11+i*7,29-h,5,h,'#66d9d4');
          pixel(11+i*7,27-h,5,2,'#ffb44d');
        }
        break;
      case 'velvet':
        for (let i = 0; i < 7; i++)
          pixel(28 + 6 * i, 40, 2, 2, Math.sin(tick * 4 + i) > 0.2 ? ivory : '#ed9340');
        break;
      case 'tickets':
      case 'office':
        for (let i = 0; i < 3; i++) {
          const u = 10 + i * 29;
          pixel(u, 12, 2, 18, '#ffffff42');
          pixel(u + 4, 12, 1, 18, '#ffffff42');
          pixel(u + 6, 23, 9, 7, '#23344b');
          pixel(u + 7, 24, 7, 4, '#80e4db');
          pixel(u + 9, 30, 3, 3, ink);
        }
        pixel(7 + 6 * (Math.floor(tick * 6) % 14), 6, 2, 2, '#fff');
        break;
      case 'bakery':
      case 'dining':
      case 'bar':
        pixel(6 + 6 * (Math.floor(tick * 4) % 14), 46, 2, 2, ivory);
        for (let i = 0; i < 2; i++) {
          const u = i ? 78 : 13;
          pixel(u, 30, 6, 6, ink);
          pixel(u + 1, 31, 4, 4, ivory);
          pixel(
            u + 2 + Math.round(Math.sin(tick * 4 + i)),
            26 - (Math.floor(tick * 4) % 5),
            2,
            3,
            '#fff6dcac',
          );
        }
        break;
      case 'water':
      case 'boats':
        for (let i = 0; i < 6; i++)
          pixel(10 + i * 14, 40 - (Math.floor(tick * 8 + i * 7) % 21), 2, 2, '#ddffffb0');
        break;
    }
    return;
  }
  if (kind === 'desk' && f.seed % 3 === 0) {
    const left = x + width - 7,
      top = f.ay - 11;
    c.fillStyle = ink;
    c.fillRect(left, top, 5, 5);
    c.fillStyle = f.seed % 2 ? '#79ddd7' : brass;
    c.fillRect(left + 1, top + 1, 3, 3);
    c.fillRect(left + 5, top + 1, 2, 3);
    c.fillStyle = ink;
    c.fillRect(left + 5, top + 2, 1, 1);
    c.fillStyle = '#fffbea9e';
    c.fillRect(left + 2 + Math.round(Math.sin(tick * 4)), top - 2 - (Math.floor(tick * 3) % 4), 1, 2);
  } else if (kind === 'desk') {
    const left = x + width - 10, top = f.ay - 12;
    c.fillStyle = '#291d3f80';
    c.fillRect(left + 1, top + 2, 8, 7);
    c.fillStyle = f.seed % 2 ? '#f4c578' : '#7bacc5';
    c.fillRect(left, top, 8, 8);
    c.fillStyle = '#f6f1dc';
    c.fillRect(left + 2, top, 6, 7);
    c.fillStyle = '#67748a';
    for (let i = 1; i < 6; i += 2) c.fillRect(left + 3, top + i, i === 5 ? 2 : 4, 1);
  } else if (kind === 'water_cooler') {
    c.fillStyle = '#c7f7ff';
    for (let i = 0; i < 2; i++)
      c.fillRect(x + width / 2 - 2 + 3 * i, y + 9 - (Math.floor(tick * 5 + i * 4) % 7), 1, 2);
  } else if (kind === 'printer' || kind === 'arcade' || kind === 'coffee_machine') {
    c.fillStyle = Math.sin(tick * 3) > 0.4 ? '#a2ffe4' : '#3e8983';
    c.fillRect(x + width - 5, y + 5, 2, 1);
  }
}

// Inlaid stone and brass details are baked into the floor cache. The moving
// points of light below use the same inset and never cover desks or people.
export function officeInlay(c:C, a:AreaLayout) {
  if(a.title || a.ground || a.promenade || a.feature) return;
  const {x,y,w,h}=a.rect;
  const width=w*TILE,height=h*TILE;
  c.save();
  c.translate(x*TILE,y*TILE);
  if(a.kind==='corridor'){
    const marble=c.createLinearGradient(0,0,0,height);
    marble.addColorStop(0,'#112438');
    marble.addColorStop(.42,'#385769');
    marble.addColorStop(1,'#192e41');
    c.fillStyle=marble;
    c.fillRect(0,0,width,height);
    for(let i=0;i<width;i+=32){
      c.fillStyle='#0f1f3455';
      c.fillRect(i,0,1,height);
      c.fillStyle='#d9faff26';
      c.fillRect(i+1,0,1,height);
      for(const row of [0,height-12]){
        c.fillStyle='#729ca628';
        c.fillRect(i+3,row,26,12);
        c.fillStyle=brass;
        c.fillRect(i+14,row+5,4,2);
      }
    }
  } else {
    const tone={reception:'#ecae5728',lounge:'#77345826',room:'#37849b25',cafe:'#36638125',restroom:'#1c78902f'}[a.kind];
    c.fillStyle=tone;
    c.fillRect(0,0,width,height);
  }
  for(const yy of [9,height-10]){
    c.fillStyle='#1f3146';
    c.fillRect(0,yy-2,width,4);
    c.fillStyle=a.kind==='corridor'?'#6bdada':brass;
    c.fillRect(0,yy,width,1);
    for(let i=16;i<width;i+=32){
      c.fillStyle='#203045';
      c.fillRect(i-3,yy-3,7,7);
      c.fillStyle=brass;
      c.fillRect(i-2,yy-1,5,3);
      c.fillRect(i-1,yy-2,3,5);
      c.fillStyle=ivory;
      c.fillRect(i,yy,1,1);
    }
  }
  c.restore();
}

export function aisleLights(c:C,a:AreaLayout,t:number){
  if(a.title || a.promenade || a.ground)return;
  const {x,y,w,h}=a.rect;
  c.save();
  c.translate(x*TILE,y*TILE);
  c.beginPath();c.rect(0,0,w*TILE,h*TILE);c.clip();
  for(const [side,v] of [[1,9],[-1,h*TILE-10]]){
    for(let i=-1;i<w/12+1;i++){
      const u=Math.round((i*192 + side*((t*25)%192)));
      const glow=c.createRadialGradient(u,v,0,u,v,13);
      glow.addColorStop(0,'#89ffffa1');glow.addColorStop(1,'#54e6ff00');
      c.fillStyle=glow;c.fillRect(u-13,v-13,26,26);
      c.fillStyle='#e3ffff';c.fillRect(u-3,v,7,1);
    }
  }
  c.restore();
}

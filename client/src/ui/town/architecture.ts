import { pendant } from '../../world/render/architectureDetails';
import { districtStyle } from '../../world/layout/roomStyle';
import { streetDoor } from './automaticDoor';
import { tools } from '../../world/render/drawingTools';
import { soffit } from '../../art/town/facadeLights';
import {pot} from './roomPlants';
import { crown, cupola, gable, ledge, returns } from '../../art/town/roofForms';
import { insignia, lettering, signFace } from './signage';
import { cutPane } from './windows';
import { eaves, clockFace, neighbourhood, theatreWings, timberStation, coachHouse } from './regional';
import { residentialRoof, roofDeck, masonry, windowBay } from './materials';
import { tr } from '../../../../shared/i18n';
type C = CanvasRenderingContext2D;
const ink = '#25233d',
  cream = '#fff0c8',
  gold = '#ffd164',
  blue = '#36628a',
  teal = '#21726b',
  red = '#b73440';
import { civicSignY, entranceScale, facadeSignY, displayCases, serviceOpening } from '../../art/town/cityScale';
import {bed} from '../../art/town/horticulture';
export {entranceScale};

export type Sign = { label: string; width: number; v: number; size: number };
export function building(
  c: C,
  id: string,
  x: number,
  y: number,
  w: number,
  h: number,
  sign?: (data: Sign) => void,
  house?: { wall: string; sun: string; shade: string; door: string; solar: boolean; porch: number },
  rise = 0,
) {
  c.save();
  c.translate(x - w / 2, y - h);
  c.scale(w / 100, h / 100);
  const { box: r } = tools(c);
  const box = (x: number, y: number, w: number, h: number, color: string) => {
    r(x, y, w, h, ink);
    r(x + 1, y + 1, w - 2, h - 2, color);
    r(x + 1, y + 1, w - 2, 1, '#ffffff8a');
    r(x + w - 3, y + 1, 2, h - 2, '#24173045');
    r(x + 1, y + h - 3, w - 2, 2, '#1b163544');
  };
  const { disc } = tools(c);
  function oval(x: number, y: number, rx: number, ry: number, col: string) {
    c.fillStyle = col;
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    c.fill();
  }
  function crest(x: number, y: number, radius: number, color: string) {
    disc(x, y, radius, ink);
    disc(x, y, radius - 0.8, gold);
    disc(x, y, radius - 1.6, ink);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      disc(
        x + Math.cos(a) * radius * 0.5,
        y + Math.sin(a) * radius * 0.5,
        radius * 0.17,
        i % 2 ? cream : color,
      );
    }
    disc(x, y, radius * 0.27, color);
    disc(x - 0.5, y - 0.5, radius * 0.11, cream);
  }
  function banner(label: string, color = ink, v = 68) {
    const limit = id === 'tower' ? 45 : id === 'hotel' ? 56 : id === 'hospital' || id === 'police' ? 32 :
      id === 'station' || id === 'fire' ? 44 : civic ? 52 : 78;
    label = label.toUpperCase();
    c.font = signFace;
    const advance = c.measureText(label).width / 64;
    const size = Math.min(9.2, (limit - 9) * w / (advance * h));
    const width = Math.min(limit, Math.max(30, 9 + size * advance * h / w));
    const left = 50 - width / 2;
    const edge = night ? '#ff90bc' : gold;
    const gloss = c.createLinearGradient(0,v,0,v+12);
    gloss.addColorStop(0, color);
    gloss.addColorStop(1, '#18142d');
    r(left+1, v+3, width, 11, '#1b142c77');
    r(left, v, width, 12, ink);
    c.fillStyle = gloss;
    c.fillRect(left+1,v+1,width-2,10);
    for(const dy of [0.7,10.8]) r(left+1,v+dy,width-2,0.5,edge);
    r(left+1,v+1.3,width-2,3,'#fff5de1c');
    for (const x of [left+2, 98-left]) {
      r(x-0.7,v+2,1.4,8,'#ffb46544');
      disc(x, v+6, 0.8, edge);
    }
    c.save();
    c.translate(50,v+6);
    c.scale(h/w,1);
    lettering(c,label,size,0.7,'#160d24');
    lettering(c,label,size,0,cream);
    c.restore();
    sign?.({ label, width, v, size });
  }
  function roof(x: number, y: number, w: number, h: number, col: string) {
    for (let j = 0; j < h; j++) {
      const d = ((w - 2) * (1 - j / h)) / 2;
      r(x + d - 1, y + j, w - 2 * d + 2, 2, ink);
      r(x + d, y + j, w - 2 * d, 1.5, col);
      if (j%4===0) r(x+d,y+j,w-2*d,0.65,'#ffeab84d');
    }
    // Split the pitch at its ridge and stagger the individual shingle joints.
    for (let j = 2; j < h; j++) {
      const half = ((w - 2) * j) / (2 * h),
        mid = x + w / 2;
      r(mid - half, y + j, half * 0.48, 1, '#ffd99141');
      r(mid + half * 0.35, y + j, half * 0.65, 1, '#25163666');
      if (j % 4 === 2)
        for (let u = mid - half + 1; u < mid + half - 1; u += 4) r(u, y + j, 0.5, 1.8, '#26193475');
    }
    for (let j=0;j<h;j++) {
      const offset=(w-2)*(1-j/h)/2;
      r(x+offset,y+j,1.3,1.35,'#ffd899');
      r(x+w-offset-1.3,y+j,1.3,1.35,'#613c50');
    }
    r(x, y + h, w, 2, ink);
    r(x, y + h + 2, w, 2, '#24173840');
    r(x + 1, y + h, w - 2, 0.8, gold);
    soffit(c,x+1,y+h,w-2);
  }
  function glass(x: number, y: number, w: number, h: number, lit: boolean) {
    const light = lit ? '#efa650' : '#396b91';
    r(x + 1, y + 1, w + 1, h + 1, '#23162d55');
    if (['hotel', 'hall', 'theatre', 'castle'].includes(id)) {
      disc(x + w / 2, y + 1, w / 2 + 1, ink);
      disc(x + w / 2, y + 1, w / 2 - 0.4, light);
      r(x + w / 2 - 0.5, y - w / 2 + 1, 1, w / 2, ink);
    }
    if (w >= 8 && h >= 7) {
      // Split long shop windows into paired bays to retain the same
      // mullion proportions as the agent-scale windows at HQ.
      const count = w > 20 ? 2 : 1;
      for (let bay = 0; bay < count; bay++) windowBay(c, x + bay * w / count, y, w / count, h, lit);
    } else {
      box(x, y, w, h, light);
      r(x + 1, y + 1, w - 2, h * 0.35, lit ? '#fff5b4' : '#92d6e0');
      if (w >= 4 && h >= 4) cutPane(c,x+1,y+1,w-2,h-2,lit,true);
      if (w >= 5) r(x + w / 2, y + 1, 0.8, h - 1, ink);
      r(x - 1, y + h, w + 2, 1.6, cream);
    }
    r(x - 1, y + h + 1.6, w + 2, 1.3, '#21152f66');
    // Recessed windows with projecting flower boxes on residential floors.
    if (w >= 8 && h >= 8 && ['hotel', 'homes', 'suburb', 'cafe', 'restaurant'].includes(id)) {
      c.save();
      c.translate(x,y+h+2);
      c.scale(.5,.4);
      bed(c,0,0,Math.round(w*2),id==='hotel'?2:1);
      c.restore();
    }
    if (w >= 9 && h >= 10) {
      for (const u of [x + 0.6, x + w - 2]) {
        r(u, y + h + 1, 1.5, 2.4, '#423047');
        r(u, y + h + 1, 0.7, 1.7, '#ffd991');
      }
      r(x - 1, y + h, w + 2, 0.6, '#fff9e6');
      r(x + 1, y + 1, 0.6, h - 2, '#fff9ec88');
    }
  }
  function awning(x: number, y: number, span: number, n: number, color: string) {
    const stripe = span / n;
    r(x, y, span, 12, '#251c3644');
    for (let j = 0; j < n; j++) {
      const col = j % 2 ? color : cream;
      const u = x + j * stripe;
      for (let k = 0; k < 6; k++) {
        const taper = 0.1 * (1 - k / 5);
        r(u + (x + span / 2 - u) * taper, y + k, stripe * (1 - taper) + 0.2, 1.1, col);
      }
      disc(u + stripe / 2, y + 6, stripe / 2, col);
    }
    r(x + 4, y, span - 8, 1, '#fff3d4a0');
    r(x, y + 5, span, 2, '#4d28465c');
  }
  function door() {
    const { sx, sy } = house ? {sx:1.28,sy:1.32} : entranceScale(w, h);
    c.save();
    c.translate(50, 97);
    c.scale(sx, sy);
    c.translate(-50, -97);
    r(37, 79, 26, 18, '#15133077');
    if (['hotel', 'hall', 'theatre', 'castle'].includes(id)) {
      for (const [size, col] of [
        [13, ink],
        [12, gold],
        [11, ink],
        [10, '#feac40'],
      ] as const)
        disc(50, 81, size, col);
      for (let j = 1; j < 6; j++) {
        c.strokeStyle = ink;
        c.lineWidth = 0.85;
        c.beginPath();
        c.moveTo(50, 81);
        c.lineTo(50 + 11 * Math.cos(j * 0.524), 81 - 11 * Math.sin(j * 0.524));
        c.stroke();
      }
    }
    for (const x of [34, 66]) {
      c.save();
      c.translate(x,78);
      c.scale(.44,.5);
      pendant(c,districtStyle(id),0,4,true);
      c.restore();
      const g = c.createRadialGradient(x, 84, 0, x, 84, 7);
      g.addColorStop(0, '#ffec8980');
      g.addColorStop(1, '#ffb30000');
      c.fillStyle = g;
      c.fillRect(x - 7, 77, 14, 14);
    }
    box(39, 80, 22, 17, ink);
    streetDoor(c,id,50,97,10,16,0);
    c.restore();
    for (let i = 0; i < 3; i++) r(38 - i * 2, 96 + i, 24 + 4 * i, 1, i % 2 ? ink : cream);
  }

  const names: Record<string, string> = {
    market: tr('Mercado'),
    hotel: tr('Hotel'),
    theatre: tr('Teatro'),
    hospital: tr('Hospital'),
    hall: tr('Prefeitura'),
    police: tr('Polícia'),
    cafe: 'CAFÉ',
    school: tr('Escola'),
    station: 'Ⓜ METRO',
    cabaret: tr('Striptease'),
    arcade: tr('Fliperama'),
    alley: tr('Clube Neon'),
    cinema: tr('Cinema'),
    bank: tr('Banco'),
    restaurant: 'RAMEN',
    tech: 'LAB',
    studio: 'TV',
    exchange: 'QX',
    brokerage: 'FX',
    fire: '112',
  };
  const civic = ['theatre', 'hall', 'school'].includes(id),
    retail = id === 'market' || id === 'cafe',
    night = ['cabaret', 'arcade', 'cinema'].includes(id);
  if (id === 'tower') {
    // Setbacks face the street. Each wing owns its own bays so there are no
    // hidden cutouts behind the central shaft or the entrance canopy.
    const slate = '#1c3450', jade = '#286076', bronze = '#a76946';
    function cornice(u: number, v: number, span: number) {
      r(u, v, span, 2.8, ink);
      r(u + 0.6, v, span - 1.2, 1.7, bronze);
      r(u + 0.6, v, span - 1.2, 0.9, cream);
      r(u + 1, v + 1.7, span - 2, 0.35, gold);
    }
    function pier(u: number, v: number, end: number) {
      r(u - 2, v, 4, end - v, ink);
      r(u - 1.5, v, 3, end - v, bronze);
      r(u - 1.5, v, 1.9, end - v, '#ebbb73');
      r(u - 1.5, v, 0.65, end - v, cream);
      for (const y of [v, end - 2]) cornice(u - 2.2, y, 4.4);
    }
    function office(u: number, v: number, span: number, height: number, warm: boolean) {
      r(u - 1, v - 1, span + 2, height + 2, ink);
      r(u, v, span, height, warm ? '#ffda82' : '#73bfd8');
      cutPane(c, u, v, span, height, warm, span < 8);
      r(u - 0.5, v + height, span + 1, 0.55, '#89b6c1');
      r(u - 0.5, v + height + 0.55, span + 1, 0.65, '#13223f');
    }

    // Keep the walk behind HQ clear. The lobby retains street scale while
    // the upper offices recede into a slender, faceted curtain wall.
    const facet = (path: string, color: string) => {
      c.fillStyle = color;
      c.fill(new Path2D(path));
    };
    // Only the office shaft changes projection. The door, terrace and
    // accessible floor stay at street scale in both views.
    const tip = -100 * rise / h;
    const floorPitch = (63 - (tip + 15)) / 10;
    const crownY = tip + 15;
    r(27, crownY, 46, 50-tip, ink);
    facet(`M27 ${crownY}L34 ${tip+7}L50 ${tip+3}L66 ${tip+7}L73 ${crownY}Z`, ink);
    facet(`M29 ${crownY}L35 ${tip+8}L50 ${tip+4}V${crownY}Z`, jade);
    facet(`M50 ${tip+4}L65 ${tip+8}L71 ${crownY}H50Z`, slate);
    r(49.4, tip, 1.2, 8, ink);
    r(49.6, tip+1, .4, 6, cream);
    disc(50, tip+.8, .9, red);
    for (let floor = 0; floor < 10; floor++) {
      const v = crownY + floor * floorPitch;
      const half = floor < 3 ? 17 : floor < 7 ? 19 : 21;
      const span = half / 3;
      for (let bay = 0; bay < 6; bay++) {
        const u = 50 - half + bay * span;
        const warm = (floor * 13 + bay * 7) % 17 < 3;
        const wall = bay < 3 ? jade : slate;
        r(u, v, span, floorPitch, wall);
        const pane = floorPitch * .74;
        r(u+.5, v+.5, span-1, pane, warm ? gold : bay < 3 ? '#75c5d2' : '#497398');
        cutPane(c,u+.5,v+.5,span-1,pane,warm,true);
        r(u+.5,v+.5,span-1,.55,'#c7ffff66');
        r(u+.5,v+pane,span-1,.5,'#13223f88');
        if (rise) {
          r(u+.5,v+pane*.7,span-1,.6,ink);
          r(u+.5,v+pane+1,span-1,.65,'#8ab1bc');
          r(u+.5,v+pane+2,span-1,1,'#13223f');
        }
      }
      for (const side of [-1,1]) {
        const rail = 50 + side * (half + .7);
        r(rail-.75,v,1.5,floorPitch,bronze);
        r(rail-.75,v,.6,floorPitch,cream);
        r(49.5+side*span,v,1,floorPitch,'#9bdfdb');
      }
      if ([0,3,7].includes(floor)) {
        r(48-half,v-.65,half*2+4,1.3,bronze);
        r(48-half,v-.65,half*2+4,.6,gold);
      }
    }
    for (const side of [-1,1]) {
      c.save();
      c.translate(50,tip);
      c.scale(side,1);
      facet('M0 3L16 7L23 15H21L15 8L0 4Z', gold);
      facet('M0 6L14 10L17 14H15L13 11L0 7Z', cream);
      c.restore();
    }
    insignia(c,id,50,tip+13,6,w/h);
    // The two lower roof gardens sit on the lobby wings.
    for (const x of [5,73]) {
      box(x,68,22,29,slate);
      for (let j=0;j<7;j++) {
        const u=x+3+j*2.7;
        disc(u,66,2.4,'#16444b');
        disc(u,65-j%2,1.7,'#459175');
        r(u-1,64-j%2,1.2,.6,'#c0d980');
      }
      cornice(x-1,67,24);
      pier(x+2,69,95);
      office(x+5,71,14,6,false);
      cornice(x,78,22);
      office(x+5,82,14,10,true);
      cornice(x,94,22);
    }
    // Projecting marquee and a double-height, glass-fronted lobby.
    r(26, 64, 48, 33, ink);
    r(29, 78, 42, 18, jade);
    for (const u of [33, 59]) {
      office(u, 81, 8, 12, false);
      r(u, 94, 8, 1, bronze);
    }
    for (const u of [29, 71]) pier(u, 79, 95);
    for (const u of [22, 72]) {
      for (let j = 0; j < 3; j++) cornice(u + (u === 22 ? j : 0), 67 + j * 3, 6 - j);
    }
    cornice(25, 63, 50);
    banner('QUBIT HQ', '#163b54', 65);
    cornice(24, 77, 52);
    door();
  } else if (civic) {
    const hall = id === 'hall', school = id === 'school';
    const signY = civicSignY(id, w, h);
    const stone = hall ? '#efdab0' : school ? '#e5b97f' : '#983c49';
    const frame = hall ? '#275460' : school ? '#81343a' : '#5c233e';
    box(4, 36, 92, 60, frame);
    box(6, 39, 88, 54, stone);
    masonry(c, 7, 40, 86, 52, hall ? 5 : 3);
    if (hall) roofDeck(c, id);
    else if (school) eaves(c, 1, 17, 98, 19, 5);
    else eaves(c, 1, 23, 98, 13, 5);
    for (const x of [10, 75]) {
      if (hall) {
        // Limestone surrounds and verdigris balconies between council floors.
        for (const y of [49, 73]) {
          glass(x+1, y, 13, 12, y === 73 || x === 10);
          ledge(c, x-1, y+13, 17, 2, frame, cream);
        }
        for (let j = 0; j < 8; j++) r(x+.4+j*2, 58, .7, 4, frame);
        r(x, 57, 15, 1, gold);
        r(x, 58, 15, .55, ink);
      } else if (school) {
        // Timber classroom bays stop above the swept gallery roof.
        for (const y of [45, 70]) {
          box(x-1,y-1,17,16,frame);
          glass(x,y,15,13,y === 45 || x === 75);
          r(x+7,y,1,13,frame);
          ledge(c,x-1,y+14,17,2,frame,gold);
        }
        box(x,87,15,5,frame);
        for (let j=0;j<5;j++) r(x+1+j*2.7,88,2,2,'#d58c60');
      } else {
        // Solid stage walls behind the masks. Only the ticket booths are glazed.
        box(x-1,38,17,21,frame);
        for (let j=0;j<6;j++) r(x+1+j*2.5,39,1,18,'#b74350');
        glass(x+1,73,13,10,true);
        ledge(c,x-1,84,17,3,frame,gold);
        for (let j=0;j<5;j++) r(x+1+j*3,87,1,5,'#efab65');
      }
    }
    box(32, 27, 36, 68, cream);
    if (id === 'theatre') {
      cupola(c, 50, 24, 23, 21, '#7ce9bb', '#1d837c', '#102e4c', gold);
      disc(50, 3.5, 3, ink);
      disc(50, 3.5, 2, gold);
      box(26, 26, 48, 17, '#773748');

      ledge(c, 25, 28, 50, 2, '#4d987e', gold);
      returns(c, 26, 30, 48, 11, 4);
      for (let x = 30; x <= 70; x += 5) {
        disc(x, 34, 1.8, ink);
        r(x - 1.8, 34, 3.6, 6, ink);
        r(x - 1, 34, 2, 5, '#ffc367');
        r(x - 1, 34, 2, 2, cream);
      }
      box(24, 40, 52, 4, gold);
      box(35, 52, 30, 44, '#841836');
      for (const d of [37, 40, 59, 62]) r(d, 53, 2, 36, red);
    } else {
      box(37, 11, 26, 32, id === 'hall' ? '#dba669' : '#a64138');
      for (const x of [38, 60]) r(x, 14, 2, 26, cream);
      returns(c, 37, 11, 26, 23, 5);
      if (id === 'hall') crown(c, 34, 0, 32, 12, red, cream);
      else eaves(c, 33, 5, 34, 7, 4);
      clockFace(c, id, w, h);
      if (school) {
        box(27, 33, 46, 11, '#693640');
        for (const x of [30, 58]) {
          r(x, 37, 12, 1, gold);
          r(x, 39, 12, 1, '#ce884a');
        }
        insignia(c, id, 50, 38, 5, w/h);
      }
    }
    if (hall) {
      ledge(c, 26, signY + 13, 48, 2, frame, gold);
      for (const x of [4, 73]) ledge(c,x,39,23,3,frame,gold);
    }
    for (const d of [4, 27, 33, 62, 68, 91]) {
      box(d, 45, 5, 49, cream);
      r(d + 1, 49, 1, 40, '#ffffffa6');
      r(d + 3, 49, 1, 40, '#ab7e5b');
      r(d, 89, 5, 1, '#8e624e');
      box(d - 1, 91, 7, 5, '#c49b71');
      box(d - 1, 43, 7, 4, gold);
    }
    if (id === 'school') {
      box(39, 61, 22, 12, '#5e4035');
      for (let j = 0; j < 2; j++) {
        const x = 41 + j * 9;
        r(x, 63, 8, 7, cream);
        for (const y of [65, 67]) r(x + 1, y, 6, 0.7, '#ac7657');
      }
    }
    banner(names[id], frame, signY);
    door();
  } else if (id === 'castle') {
    box(4, 33, 92, 63, '#574361');
    roof(2, 18, 96, 23, '#4d386c');
    for (const x of [6, 17, 78, 89]) {
      box(x, 23, 5, 14, '#897987');
      box(x - 1, 21, 7, 5, '#b3a5a2');
      r(x + 2, 14, 1, 7, ink);
      disc(x + 2.5, 14, 1.5, gold);
    }
    for (const d of [5, 71, 38]) {
      const v = d === 38 ? 0 : 15;
      box(d, v + 30, 24, 64 - v, '#746586');
      masonry(c, d + 1, v + 31, 22, 61 - v, 4);
      for (const u of [d + 1, d + 19]) {
        r(u, v + 32, 4, 61 - v, u < d + 10 ? '#ffd4b53b' : '#27163865');
        box(u - 1, 86, 6, 9, '#918596');
      }
      returns(c, d, v + 32, 24, 61 - v, 4);
      crown(c, d - 3, v, 30, 32, '#734597', '#fac587');
      for (const y of d === 38 ? [57] : [v + 36, v + 53]) glass(d + 8, y, 8, 12, true);
    }
    disc(50, 45, 11, ink);
    disc(50, 45, 10, gold);
    disc(50, 45, 9, '#522869');
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      disc(50 + Math.cos(a) * 6, 45 + Math.sin(a) * 6, 1.9, i % 2 ? '#ff8b79' : '#d18bff');
    }
    crest(50, 45, 4, cream);
    for (const x of [29, 62]) {
      box(x, 43, 9, 47, '#473356');
      crown(c, x - 1, 28, 11, 16, '#603979', '#e1ae79');
      for (const y of [51, 65]) glass(x + 2, y, 5, 10, true);
    }
    door();
  } else if (id === 'suburb') {
    // Seen from the south. The ridge runs north/south, so the two roof
    // planes extend behind the gable while the porch projects towards us.
    box(7, 38, 86, 56, house?.wall ?? '#b8885c');
    for (let j = 40; j < 93; j += 3) {
      r(8, j, 84, 0.8, '#562b3e88');
      r(8, j + 1, 84, 0.8, '#ffe4ae88');
    }
    residentialRoof(c, house?.sun ?? '#4095ae', house?.shade ?? '#2e5a84',
      house?.wall ?? '#e1b580', house?.solar ?? true);
    if (house?.porch === 1) {
      // Louvred attic vent with a projecting sill.
      box(45, 33, 10, 10, house.shade);
      for (let j = 0; j < 3; j++) r(46, 34 + j * 2.5, 8, 1, cream);
      r(44, 43, 12, 1.4, ink);
    } else crest(50, 37, 6, house?.door ?? teal);
    for (const x of [13, 66]) {
      glass(x, 48, 21, 14, x < 50);
      glass(x, 76, 21, 13, x > 50);
    }
    glass(42, 47, 16, 15, false);
    box(5, 65, 90, 6, '#885147');
    r(6, 71, 88, 4, '#1b142c66');
    for (const x of [7, 36, 61, 90]) box(x, 68, 4, 26, '#e2b581');
    for (const x of [8, 63]) {
      box(x, 89, 29, 6, '#ac6b45');
      for (let j = 0; j < 7; j++) r(x + 1 + j * 4, 85, 1.4, 8, '#492e3b');
      r(x, 84, 29, 2, '#e6bb7c');
    }
    door();
    if (house?.porch === 1) {
      awning(35, 66, 30, 7, house.door);
    } else if (house?.porch === 2) {
      box(33, 66, 34, 6, house.shade);
      r(34, 72, 32, 5, '#25162e55');
      for (const x of [36, 61]) box(x, 71, 3, 24, cream);
      for (let x = 35; x < 66; x += 4) r(x, 60, 1.4, 7, ink);
      box(33, 59, 34, 3, gold);
    } else roof(34, 56, 32, 14, house?.sun ?? '#34718d');
  } else if (retail || id === 'hotel' || id === 'homes') {
    const hotel = id === 'hotel',
      home = id === 'homes',
      color = hotel ? teal : home ? '#94614d' : id === 'market' ? '#407955' : red;
    box(4, 16, 92, 81, hotel ? '#d8b98f' : '#bd825a');
    masonry(c, 5, 17, 90, 78, hotel ? 5 : 3);
    if (home) {
      // The apartment block keeps all three floors beneath a shallower attic.
      c.save();
      c.scale(1, 0.48);
      residentialRoof(c, '#41788a', '#293e61', '#d2a674', true);
      c.restore();
      crest(50, 18, 4.5, teal);
    } else if (id === 'cafe') {
      gable(c, 1, 0, 98, 23, '#477b87', '#243854', '#a35446', cream, 9);
      ledge(c, 2, 24, 96, 2, '#85403c', cream);
    } else roofDeck(c, id);
    for (const y of (retail ? [28] : hotel ? [32, 54, 76] : [26,47,72])) {
      for (const x of [11, 31, 56, 76]) {
        if (y >= (hotel ? 54 : 72) && (x===31 || x===56)) continue;
        if (hotel) box(x - 2, y - 2, 17, 21, teal);
        glass(x, y, 13, 16, (x + y) % 3 !== 0);
        if (home || retail) {
          box(x - 1, y + 13, 15, 4, '#34764e');
          for (let j = 0; j < 4; j++) disc(x + 2 + j * 3, y + 13, 1.2, j % 2 ? '#ff8b89' : cream);
        }
      }
    }
    if (hotel) {
      // Stone banding, copper crown, gilded lamps and luggage carts.
      for (const x of [5, 44, 88]) {
        box(x, 8, x === 44 ? 12 : 7, x === 44 ? 39 : 86, teal);
        for (const y of (x === 44 ? [26] : [26, 47, 68])) {
          r(x, y, x === 44 ? 12 : 7, 1, '#174149');
          disc(x === 44 ? 50 : x + 3, y + 6, 2.2, ink);
          disc(x === 44 ? 50 : x + 3, y + 5.7, 1.65, gold);
          disc(x === 44 ? 49.5 : x + 2.5, y + 5, 0.8, cream);
        }
      }
      // Recess the arch between the two bedroom wings.
      box(30, 47, 40, 48, '#214452');
      for (const x of [30, 67]) ledge(c, x, 48, 3, 47, teal, gold);
      ledge(c, 29, 46, 42, 3, '#714439', gold);
      box(31, 4, 38, 9, teal);
      box(40, 0, 20, 7, teal);
      for (const x of [12, 72]) {
        r(x, 14, 16, 1, gold);
        r(x, 16, 16, 1, '#1b3d42');
      }
      banner(names[id], teal, 11);
      for (const x of [27, 68]) {
        for (const [radius, col] of [
          [4, ink],
          [3.3, gold],
          [2.5, '#663e30'],
        ] as const)
          disc(x + 3, 89, radius, col);
        box(x - 1, 89, 8, 7, '#ac5f2f');
        for (const dx of [0, 5]) {
          r(x + dx, 90, 1, 5, gold);
          disc(x + dx, 96, 1, ink);
        }
      }
    }
    if (retail) {
      const signY = facadeSignY(w,h,49);
      banner(names[id], color, signY);
      ledge(c, 30, signY + 12, 40, 3, '#542b30', gold);
      for (const x of [4, 68]) awning(x, signY + 12, 28, 7, color);
      if (id === 'cafe') {
        ledge(c, 29, 25, 42, 5, '#904938', gold);
        c.save();
        c.translate(8, 4);
        c.scale(.84, .82);
        disc(60, 14, 7, ink);
        disc(60, 14, 5, cream);
        oval(49, 23, 18, 4, ink);
        oval(49, 22, 16, 3, cream);
        oval(49, 13, 13, 11, ink);
        oval(49, 13, 12, 10, '#e4b587');
        oval(47, 13, 10, 9, cream);
        oval(49, 9, 13, 4, ink);
        oval(49, 9, 12, 3, cream);
        oval(49, 9, 10, 2, '#763720');
        c.restore();
      }
    }
    if (retail) {
      for (const x of [8, 74]) {
        glass(x, 71, 18, 12, true);
        box(x - 1, 84, 20, 10, '#63362c');
        for (let j = 0; j < 5; j++) r(x + j * 4, 85, 3, 8, '#ae6943');
        ledge(c, x - 2, 83, 22, 2, '#76412d', gold);
        if (id === 'market') {
          for (let j = 0; j < 5; j++) {
            const u = x + j * 3.6 + 1.8;
            const v = 81 - (j % 2);
            oval(u + 1, v - 2, 1.5, 0.8, '#46712c');
            disc(u, v, 2, x === 8 ? '#ec533b' : '#f29827');
            disc(u - 0.6, v - 0.6, 0.7, cream);
          }
          r(x, 82, 18, 1, '#ffc375');
        } else {
          for (const u of [x + 4, x + 13]) {
            disc(u + 3, 80, 1.6, cream);
            disc(u + 3, 80, 0.8, ink);
            oval(u, 82, 4, 0.8, cream);
            r(u - 2.5, 78, 5, 4, '#ffd9a5');
            oval(u, 78, 2.6, 1, cream);
            oval(u, 78, 2, 0.6, '#63362c');
          }
        }
      }
    }
    if (home) {
      // The pitched roof has no terrace. Suspend the laundry in the
      // center bay below the second floor and clear of the entry lamps.
      c.save();
      c.translate(32, 68);
      c.scale(0.36, 0.53);
      for (const x of [30, 70]) box(x - 1, 1, 3, 21, '#ae7156');
      for (let j = 0; j < 40; j++) r(30 + j, 4 + Math.floor(3 * Math.sin(j * Math.PI / 40)), 1.1, 1, ink);
      for (const [j, color] of [blue, cream, '#ed685e', '#92e4cf'].entries()) {
        const x = 34 + 9 * j, y = j === 0 || j === 3 ? 5 : 6;
        r(x, y, 6, 11, ink);
        r(x + 0.6, y, 4.8, 10, color);
        if (j % 2) r(x - 1, y + 1, 8, 3, color);
        r(x + 1, y + 8, 4, 1, '#371f4944');
        for (const u of [x + 1, x + 4]) r(u, y - 1, 0.8, 2, gold);
      }
      c.restore();
      // Trailing ivy grows down both end walls from terracotta planters.
      for (const x of [7, 93]) {
        box(x - 4, 17, 8, 6, '#ba5738');
        for (let j = 0; j < (x === 7 ? 23 : 15); j++) {
          const u = x + Math.sin(j * 0.8), v = 16 + j * 2.8;
          r(u, v, 1, 4, '#244132');
          const leaf = u + (j % 2 ? 1.6 : -1);
          oval(leaf, v, 1.9, 2.8, '#224637');
          oval(leaf - 0.3, v - 0.6, 1.5, 2, j % 3 ? '#619e47' : '#9fc957');
        }
      }
    }
    door();
  } else if (id === 'hospital' || id === 'police') {
    const med = id === 'hospital';
    box(3, 29, 94, 67, med ? '#dedce1' : '#797b90');
    const frame = med ? '#346877' : '#273952';
    const coping = med ? '#fff6df' : '#d6aa66';
    masonry(c, 4, 30, 92, 65, med ? 5 : 3.5);
    roofDeck(c, id);
    // Keep the entire centre clear for the sign, badge and working doors.
    for (const x of [10, 65]) {
      const outer = x === 10 ? 4 : 92;
      r(outer, 33, 4, 62, frame);
      r(outer + .6, 33, 1, 61, coping);
      for (const y of [34, 65, 92]) ledge(c, outer - .5, y, 5, 2, frame, coping);
      if (med) {
        // Ward ribbons, a continuous emergency band and frosted intake glazing.
        for (const y of [35, 51]) {
          r(x - 1, y - 1, 27, 14, frame);
          glass(x, y, 25, 12, false);
          ledge(c, x - 1, y + 12, 27, 2, frame, coping);
        }
        box(x - 1, 66, 27, 10, cream);
        r(x, 69, 25, 4, '#be423c');
        r(x + 8, 67, 9, 8, cream);
        r(x + 9, 70, 7, 2, red);
        r(x + 11, 68, 3, 6, red);
        glass(x, 78, 25, 12, false);
        r(x, 86, 25, 4, '#bcf4efae');
        ledge(c, x - 1, 90, 27, 2, frame, coping);
      } else {
        // Tall paired bronze bays over a recessed public enquiry counter.
        for (const u of [x, x + 14]) {
          box(u - 1, 35, 13, 30, frame);
          glass(u, 37, 11, 11, false);
          glass(u, 51, 11, 11, x === u);
          r(u, 49, 11, 1, coping);
          ledge(c, u - 1, 63, 13, 2, frame, coping);
        }
        box(x - 1, 69, 27, 24, frame);
        for (let j = 0; j < 5; j++) {
          const u = x + j * 5;
          r(u, 70, 4, 4, '#508291');
          r(u, 70, 4, 1, '#a8ddd9');
        }
        ledge(c, x - 1, 75, 27, 2, frame, coping);
        glass(x + 2, 78, 21, 10, true);
        ledge(c, x, 88, 25, 3, '#60433a', coping);
      }
    }
    box(37, 26, 26, 68, med ? '#fcf5e4' : '#6a7899');
    returns(c, 37, 26, 26, 68, 4);
    ledge(c, 36, 30, 28, 4, med ? '#8596b2' : '#434e70', cream);
    insignia(c, id, 50, med ? 45 : 49, med ? 11 : 8, w/h);
    if (med) {
      oval(56, 17, 17, 12, ink);
      oval(56, 15, 17, 12, gold);
      oval(56, 15, 15, 10, '#515a73');
      r(50, 8, 3, 14, cream);
      r(59, 8, 3, 14, cream);
      r(50, 14, 10, 3, cream);
    } else {
      // A dispatch gallery and radio mast occupy the space between ducts.
      r(30, 22, 43, 5, '#16183366');
      box(31, 10, 38, 15, frame);
      for (let j=0; j<6; j++) {
        const u=33+j*5.8;
        r(u,13,5,8,ink);
        r(u+.5,14,4,6,j===2 ? '#f5bc67' : '#528eaa');
        r(u+.5,14,4,1.5,'#c2f0ef');
      }
      ledge(c,29,9,42,4,frame,coping);
      ledge(c,30,22,40,3,frame,coping);
      r(49,1,2,8,ink);
      for (const y of [4,7]) r(46,y,8,1,cream);
    }
    banner(names[id], ink, med ? 59 : 26);
    door();
  } else if (['fire', 'depot', 'station', 'prison'].includes(id)) {
    const fire = id === 'fire',
      station = id === 'station',
      secure = id === 'prison';
    const trim = fire ? '#bc3934' : station ? '#168a91' : secure ? '#575967' : '#9d6242';
    const wallTop = station ? 35 : 17;
    box(4, wallTop, 92, 97 - wallTop, trim);
    masonry(c, 5, wallTop + 1, 90, 94 - wallTop, 4);
    if (!station) roofDeck(c, id);

    if (fire || id === 'depot') {
      const bay = serviceOpening(fire ? 'fire' : 'depot', w, h);
      for (const side of [-1, 1]) {
        const mid = 50 + side * bay.offset;
        const span = 2 * bay.halfWidth;
        const left = mid - bay.halfWidth;
        // The motor housing occupies the top three units of the shutter.
        // Leave the entire swept rectangle free, including the side guides.
        const sill = bay.top - 3;
        const head = Math.min(50, sill - 8);
        glass(left,head,span,sill-head,fire);
        ledge(c,left-1,sill+1,span+2,1.5,trim,cream);
        for (const x of [left-2, left+span]) {
          r(x,bay.top,2,97-bay.top,ink);
          for (let y=bay.top;y<94;y+=4) r(x+.2,y,1.6,3.2,fire ? '#e57550' : '#d39463');
        }
        if (!fire) {
          const office = side < 0 ? 17 : 72;
          box(office-1,50,13,44,'#423240');
          for (const y of [52,73]) {
            glass(office,y,11,15,side < 0);
            ledge(c,office-1,y+16,13,2,'#326778',gold);
          }
        }
      }
    }
    if (!station) for (let j = 0; j < 6; j++) {
      if (fire && (j===2 || j===3)) continue;
      if (secure && (j===0 || j===5)) continue;
      glass(7 + j * 15, 28, 12, 12, j % 3 === 0);
    }
    box(30, 45, 40, 50, station ? '#124763' : '#806957');
    box(28, 42, 44, 8, cream);
    if (station || fire) banner(names[id], station ? blue : red, facadeSignY(w,h,53));

    if (secure) {
      // Towers project forward of the lower limestone curtain wall.
      for (const x of [2, 78]) {
        box(x, 8, 20, 87, '#796978');
        masonry(c, x + 1, 19, 18, 74, 5);
        for (const y of [26, 48, 70]) {
          box(x + 3, y, 14, 16, '#3b4660');
          for (let k = 0; k < 4; k++) r(x + 5 + k * 3, y + 1, 1, 13, '#c7b9a2');
          box(x + 1, y + 15, 18, 3, '#b4a195');
        }
        box(x - 1, 4, 22, 17, '#916656');
        glass(x + 2, 7, 16, 10, true);
        returns(c, x, 6, 20, 89, 2);
        ledge(c, x - 2, 5, 24, 5, '#a69482', cream);
        for (const v of [0, 7, 14]) box(x + v, 0, 6, 5, '#716477');
        box(x - 1, 18, 22, 5, '#b9aa9f');
      }
      // Separate the vaulted gatehouse from the occupied cells.
      const lintel = facadeSignY(w,h,54) + 12;
      box(25,42,50,53,'#34445a');
      masonry(c,26,43,48,50,5);
      for (const x of [24,69]) {
        box(x,43,7,52,'#ae9983');
        for (let y=45;y<93;y+=6) r(x+1,y,5,1,'#645569');
        box(x-1,89,9,6,'#645569');
      }
      ledge(c,23,43,54,3,'#65758a',cream);
      box(32,lintel,36,35,'#253046');
      ledge(c,30,lintel,40,3,'#7a6765',gold);
      const center = (45+lintel)/2;
      insignia(c,id,50,center,(lintel-47)/2,w/h);
      for (const x of [33,59]) {
        box(x,center-4,8,8,ink);
        for (let i=0;i<3;i++) r(x+1,center-3+i*2,6,1,'#91bac6');
      }
    } else if (station) {
      // Single glazed vault springing from the concourse beam.
      const sky = c.createLinearGradient(0, 3, 0, 36);
      sky.addColorStop(0, '#a4e5e3');
      sky.addColorStop(0.55, '#458698');
      sky.addColorStop(1, '#213958');
      for (const inset of [0, 2, 4]) {
        c.beginPath();
        c.ellipse(50, 37, 47 - inset, 36 - inset, 0, Math.PI, 2 * Math.PI);
        c.fillStyle = inset === 0 ? ink : inset === 2 ? '#cf924e' : sky;
        c.fill();
      }
      for (let j = 1; j < 12; j++) {
        const a = j * Math.PI / 12;
        c.strokeStyle = '#24445a';
        c.lineWidth = 1.3;
        c.beginPath();
        const u = Math.cos(a);
        c.moveTo(50 + 36 * u, 37 - 25 * Math.sin(a));
        c.lineTo(50 + 43 * u, 37 - 32 * Math.sin(a));
        c.stroke();
      }
      // A recessed fanlight behind the projecting rim of the barrel vault.
      c.beginPath();
      c.ellipse(50, 37, 36, 25, 0, Math.PI, 2 * Math.PI);
      c.fillStyle = '#142541aa';
      c.fill();
      for (let i = -4; i <= 4; i++) {
        const height = 24 * Math.sqrt(1 - (i * 7 / 36) ** 2);
        r(49.5 + i * 7, 37 - height, 1, height, '#86c9ce');
        r(50.5 + i * 7, 37 - height, 1.5, height, ink);
      }
      c.strokeStyle = cream;
      c.beginPath();
      c.ellipse(50, 37, 36, 25, 0, Math.PI, 2 * Math.PI);
      c.stroke();
      for (const x of [3, 76]) {
        ledge(c,x,39,21,6,'#397585',gold);
        returns(c,x+1,40,19,9,3);
      }
      clockFace(c, id, w, h);
    } else if (fire) {
      box(35, 12, 30, 39, '#9b3b38');
      crown(c, 31, 1, 38, 17, '#9d4c37', cream);
      insignia(c, id, 50, 34, 12, w/h);
      for (const x of [5, 73]) ledge(c,x,41,22,1.5,red,cream);
    } else {
      for (const x of [3, 65]) {
        box(x + 1, 44, 30, 5, '#e1aa56');
      }
      box(32,47,36,48,'#214452');
      returns(c,32,47,36,47,2);
      for (const x of [33,60]) {
        for (let i=0;i<5;i++) r(x,53+i*2.7,8,1,'#8eb9c4');
        box(x,75,7,16,'#162c40');
        for (const u of [x+1,x+4]) r(u,76,1.5,13,'#628b96');
      }
      insignia(c,id,50,58,10,w/h);
      ledge(c,31,70,38,3,'#316078',gold);
    }
    door();
  } else if(id==='restaurant'){
    box(5,23,90,74,'#73342c');
    for(let x=7;x<95;x+=3) r(x,24,1,71,'#a85737');
    for(const x of [10,29,53]) glass(x,27,17,11,true);
    for(const x of [9,67]){
      glass(x,70,24,22,true);
      for(let j=1;j<5;j++) r(x+j*5,73,1,18,'#683636');
      awning(x-3,66,30,12,red);
      box(x-1,91,26,5,'#502c27');
    }
    for(const x of [5,36,61,92]) box(x,25,3,72,'#b15533');
    roofDeck(c,id);
    ledge(c,3,38,94,3,'#48252b',gold);
    door();
    banner(names[id],'#812135',facadeSignY(w,h,44));
    for (const x of [14,86]) {
      c.save();
      c.translate(x,58);
      c.scale(h/w,1);
      r(-0.7,-13,1.4,8,ink);
      oval(0,0,6,8,ink);
      oval(0,0,5,7,red);
      for (const y of [-4,-2,0,2,4]) r(-4,y,8,0.6,'#a32a32');
      r(-3,-4,1.5,8,'#ffde82');
      for (const y of [-8,6]) box(-3,y,6,2,gold);
      c.restore();
    }
  } else if (id === 'bank' || id === 'exchange' || id === 'brokerage') {
    // The projected door stays human-sized even on the short stock-market
    // block. Reserve its entire lintel before laying out the upper storey.
    const signY = facadeSignY(w,h,49);
    const bank = id === 'bank';
    const exchange = id === 'exchange';
    const stone = bank ? '#d9b786' : exchange ? '#456581' : '#307272';
    const edge = bank ? '#804e39' : exchange ? '#254360' : '#164150';
    box(4,17,92,80,stone);
    masonry(c,5,19,90,76,bank ? 4 : 5);
    if (!bank) roofDeck(c,id);

    // Recessed ground floor with a continuous cap and a clear central aisle.
    ledge(c,4,signY+12,92,4,edge,cream);
    for (const x of [10,70]) {
      box(x,signY+17,20,78-signY,edge);
      glass(x+2,signY+19,16,72-signY,true);
      ledge(c,x-1,91,22,3,stone,gold);
      for (const u of [x-5,x+20]) {
        box(u,signY+16,5,80-signY,bank ? cream : stone);
        r(u+1,signY+18,1,74-signY,gold);
        box(u-1,92,7,4,edge);
      }
    }
    if (bank) {
      // A limestone portico with a copper pediment and four fluted columns.
      gable(c,2,0,96,23,'#377276','#224252','#985839',cream,9);
      insignia(c,id,50,16,5,w/h);
      ledge(c,3,23,94,4,edge,cream);
      for (const x of [15,39,69]) {
        const span = x === 39 ? 22 : 16;
        glass(x,29,span,signY-31,x===39);
        ledge(c,x-1,signY-2,span+2,2,edge,cream);
      }
      for (const x of [7,32,62,86]) {
        box(x,27,7,signY-11,cream);
        for (const u of [2,4]) r(x+u,30,1,signY-18,'#b48662');
        box(x-1,26,9,4,gold);
        box(x-1,signY+9,9,4,cream);
      }
    } else if (exchange) {
      box(9,24,82,signY-24,'#132b43');
      for (let x=15;x<90;x+=8) r(x,26,.4,signY-28,'#35506a');
      for (let v=28;v<signY-1;v+=4) r(11,v,78,.4,'#35506a');
      for (let j=0;j<23;j++) {
        const top = 27 + (signY-35)*(.85-.026*j+.17*Math.sin(j*.94));
        r(13+j*3.3,top,1,6,'#adbec7');
        r(12+j*3.3,top+1,2.8,4,j%3 ? '#66d8b8' : '#ff9166');
      }
      for (const x of [5,91]) box(x,24,4,signY-9,gold);
    } else {
      glass(35,26,30,signY-28,false);
      for (const x of [10,69]) {
        box(x,13,21,signY+1,edge);
        crown(c,x-2,0,25,13,'#317d72','#ffdf95');
        for (let i=0;i<4;i++) {
          const y=16+i*10;
          glass(x+3,y,15,8,i===2);
          r(x+2,y+8,17,1,gold);
        }
        ledge(c,x-2,signY+10,25,3,edge,gold);
      }
    }
    banner(names[id],edge,signY);
    door();
  } else {
    const wall = id === 'studio' ? '#9a503f' : id === 'cinema' ? '#753447' :
      id === 'alley' ? '#20475c' : id === 'arcade' ? '#383662' : night ? '#523350' : '#456d7d';
    const trim = id === 'studio' ? '#edaa6a' : night ? '#cd668d' : '#7fdad7';
    box(4, 17, 92, 80, wall);
    masonry(c, 5, 19, 90, 76, 3);
    if (id === 'studio') {
      // Keep the west wind catcher clear. The broadcast mast sits on the east parapet.
      ledge(c, 4, 11, 92, 10, '#633442', '#efc184');
      box(4, 10, 92, 12, '#7b4640');
      returns(c, 26, 10, 46, 11, 5);
      for (const x of [30, 40, 50, 60]) box(x, 12, 9, 6, '#276479');
      gable(c, 28, 0, 42, 12, '#b6604b', '#55334a', '#e59752', cream, 5);
      ledge(c, 27, 19, 44, 2, '#68384a', gold);
      for (let j = 0; j < 14; j++) {
        const d = 0.35 * j;
        r(80 - d, 3 + j, 2 * d + 1, 1.1, ink);
        r(80 - d, 3 + j, 1, 1.1, cream);
        r(80 + d * Math.cos(j * 0.75), 3 + j, 1, 1.1, '#cb9490');
      }
      for (const y of [6, 11]) box(74, y, 13, 3, '#ad6764');
      disc(80.5, 2.5, 2.3, ink);
      box(3, 18, 94, 6, '#c96d4d');
      r(5, 19, 90, 1, gold);
    } else if (id === 'tech') {
      // Sloping glazed roof with a raised ridge and recessed mechanical wings.
      box(4, 11, 92, 11, '#304766');
      for (const x of [7, 79]) {
        ledge(c, x, 7, 14, 6, '#749aa5', '#d2f1e4');
        box(x, 7, 14, 12, '#547389');
        returns(c, x, 7, 14, 12, 3);
        for (let j = 0; j < 4; j++) r(x + 2, 10 + 2 * j, 10, 1, ink);
      }
      for (let j = 0; j < 17; j++) {
        const half = 20 + j * 0.65;
        r(49 - half, 3 + j, half * 2 + 2, 1.2, ink);
        r(50 - half, 3 + j, half * 2, 1.2, j < 7 ? '#68b1bf' : '#407491');
        for (let i = -3; i <= 3; i++) {
          const u = 50 + half * i / 4;
          r(u - 2, 3 + j, 2, 1.2, '#c2faff69');
          r(u, 3 + j, 1, 1.2, ink);
        }
      }
      box(28, 1, 44, 4, '#93becd');
      box(2, 19, 96, 5, '#689cb4');
    } else roofDeck(c, id);
    const cases = displayCases(w, h);
    const signY = cases.sign;
    const neon = night || id === 'alley';
    const accent = id === 'arcade' || id === 'alley' ? '#7beae7' :
      id === 'cinema' ? '#ffcd78' : trim;
    const frame = neon ? '#351833' : '#1c344b';
    const canopy = id === 'cinema' ? '#a34044' : id === 'alley' ? '#207583' :
      night ? '#923858' : '#355570';

    // Leave the central shaft entirely free for the enamel emblem.
    box(31,24,38,signY-24,frame);
    returns(c,31,25,38,signY-26,2.5);
    for (const x of [32,66]) r(x,25,1.5,signY-27,accent);
    const radius = Math.min(15.5,(signY-27)/2);
    insignia(c,id,50,(24+signY)/2,radius,w/h);

    for (const side of [-1,1]) {
      const x = side < 0 ? 10 : 70;
      const pier = side < 0 ? 3 : 90;
      box(pier,23,7,72,frame);
      r(pier+1,24,1,69,accent);
      for (const y of [24,signY-2,91]) ledge(c,pier-1,y,9,3,canopy,accent);
      if (id === 'cinema') {
        // Stepped brass fins echo the ribs of the cinema dome.
        for (let j=0;j<3;j++) {
          const y=28+j*4;
          r(pier+1+j*2,y,1,signY-y-3,accent);
        }
      } else if (id === 'alley') {
        for (let j=0;j<8;j++) {
          const v=29+j*7.5;
          r(pier+2,v,3,4,'#216482');
          r(pier+2,v,3,1.4,accent);
        }
      } else if (night) {
        for (let j=0;j<6;j++) {
          disc(pier+3.5,31+j*10,2.1,accent);
          disc(pier+3,30.5+j*10,.85,cream);
        }
      }
      // The arcade blade signs occupy the upper two bays. Avoid creating
      // invisible visitor windows behind them.
      if (id === 'arcade') {
        box(x,25,20,signY-25,frame);
      } else {
        const rows = signY - 26 >= 32 ? 3 : 2;
        const pitch = (signY-26)/rows;
        box(x,24,20,signY-24,id === 'studio' ? '#843739' : frame);
        for (let i=0;i<rows;i++) {
          const y=26+i*pitch;
          glass(x+2,y,16,pitch-3.5,(i===1)===(side<0));
          r(x+1,y+pitch-3,18,1,accent);
        }
      }
      if (id === 'studio') box(x,signY,20,12,'#4e2034');
      const left = cases.starts[side < 0 ? 0 : 1];
      const { top, bottom, width } = cases;
      const height = bottom - top;
      box(left, top - 1, width, height + 2, frame);
      if (id === 'cinema') {
        // Brass ticket booths with a speaking grille and a projecting counter.
        glass(left + 2, top + 1, width - 4, height - 5, true);
        for (const dx of [-2, 0, 2]) r(left + width / 2 + dx, bottom - 7, 1, 2, gold);
        ledge(c, left - 1, bottom - 4, width + 2, 2, '#992e42', cream);
        for (let u = 2; u < width - 1; u += 3) r(left + u, bottom - 2, 1, 2, gold);
      } else if (id === 'arcade') {
        // Two cabinets under the hanging blade signs.
        const rim = side < 0 ? '#55e6e2' : '#ff6596';
        r(left + 1, top, width - 2, height, '#593775');
        r(left + 2, top, width - 4, 1, rim);
        box(left + 2, top + 2, width - 4, height - 7, '#132341');
        for (let j = 0; j < 3; j++) {
          r(left + 4 + j * 2.5, top + 3, 1.5, 1, rim);
        }
        r(left + width / 2 - 2, bottom - 7, 4, 1, cream);
        r(left + 1, bottom - 4, width - 2, 3, ink);
        r(left + 4, bottom - 6, 1, 4, cream);
        disc(left + 4.5, bottom - 6, 1.4, rim);
        for (const dx of [4, 7]) r(left + width - dx, bottom - 4, 2, 1, rim);
      } else if (id === 'studio') {
        // Soundproof control booth and a recessed tally lamp.
        glass(left + 2, top + 4, width - 4, height - 5, side > 0);
        r(left + 3, top, width - 6, 3, '#421e35');
        r(left + 4, top + 1, width - 8, 1, '#ff7153');
      } else if (id === 'tech') {
        glass(left + 1, top, width - 2, height - 3, false);
        for (let u = 2; u < width - 2; u += 2) r(left + u, bottom - 2, 1, 2, '#72bace');
        r(left + 1, top, width - 2, 1, '#d7ffff');
      } else if (id === 'alley') {
        glass(left + 2, top, width - 4, height - 4, true);
        for (let u = 1; u < width - 1; u += 3) r(left + u, bottom - 4, 2, 4, '#a35b3d');
        ledge(c, left, bottom - 5, width, 1, '#763b32', cream);
      } else {
        glass(left + 2, top, width - 4, height - 1, true);
        for (let j = 0; j < 5; j++) {
          const span = 5 - j;
          r(left + 1, top + j, span, 1, '#b93b68');
          r(left + width - 1 - span, top + j, span, 1, '#b93b68');
        }
        r(left + 1, top, width - 2, 1, gold);
      }
      ledge(c, left - 1, bottom, width + 2, 3, canopy, accent);
    }
    ledge(c,6,signY+12,88,4,canopy,accent);
    if (names[id]) banner(names[id],night ? '#922059' : ink,signY);
    door();
  }

  neighbourhood(c, id);
  if (id === 'depot') coachHouse(c);
  if (id === 'station') timberStation(c);
  if (id === 'theatre') theatreWings(c);
  if (['hotel', 'market', 'cafe', 'homes', 'theatre', 'castle', 'police', 'hospital', 'hall'].includes(id)) {
    const marble = c.createLinearGradient(4, 0, 96, 0);
    marble.addColorStop(0, '#ffd9a52a');
    marble.addColorStop(0.46, '#ffcb7000');
    marble.addColorStop(1, '#19092836');
    c.fillStyle = marble;
    c.fillRect(6, 43, 88, 54);
    if (!retail && !['theatre', 'hospital', 'police'].includes(id)) for (const x of [10, 77]) {
      pot(c,x+4,97,10,x===10?'ficus':'monstera',x);
      pot(c,x+12,97,8,'flower',x);
    }
    if (id === 'homes' || id === 'hotel') {
      for (const x of [9, 74])
        for (const y of (id === 'hotel' ? [43,65] : [37,58])) {
          for (let j = 0; j < 7; j++) r(x + j * 2.5, y, 1, 6, ink);
          r(x - 1, y, 18, 1, gold);
          r(x - 1, y + 5, 18, 2, ink);
          r(x - 1, y + 7, 18, 1, cream);
        }
    }
    if (id === 'theatre') {
      // Gathered velvet with gold tiebacks and a pair of enamel masks.
      for (const side of [-1, 1]) {
        c.save();
        c.translate(50, 0);
        c.scale(side, 1);
        c.fillStyle = '#661633';
        c.fill(new Path2D('M8 59H21V95H13L16 78Q9 70 8 59'));
        c.fillStyle = '#c82142';
        c.fill(new Path2D('M9 59H13Q14 70 17 78Q11 69 9 59M18 59H20V94H17L19 78Z'));
        r(15, 77, 6, 2, gold);
        r(15, 79, 1, 6, gold);
        disc(15.5, 86, 1.2, gold);
        c.restore();
        insignia(c, side < 0 ? 'theatre' : 'tragedy', 50 + side * 34, 47, 7, w / h);
      }
    }
    if (id === 'hall') {
      for (const x of [27, 68]) {
        box(x, 52, 5, 24, '#9e1d33');
        r(x - 1, 52, 7, 1, gold);
        r(x, 73, 5, 1, gold);
        disc(x + 2.5, 62, 1.65, gold);
        r(x + 2, 65, 1, 4, cream);
      }
    }
    if (id === 'castle')
      for (const x of [17, 50, 83]) {
        r(x, x === 50 ? 0 : 8, 1, 8, gold);
        disc(x + 0.5, x === 50 ? 1 : 8, 1.6, gold);
      }
  }
  // Corner returns and contact shade give the front a recessed center.
  if (id !== 'tower' && id !== 'castle' && id !== 'suburb') {
    const a = civic ? 41 : 26;
    for (let i = 0; i < 5; i++) {
      r(4 + i, a, 1, 96 - a, '#ffe7b224');
      r(91 + i, a, 1, 96 - a, '#19152c55');
    }
    r(4, 96, 92, 1.3, '#16112680');
    // Brass shoes and recessed end posts flank the public threshold.
    for(const x of [6,91]){
      r(x,74,3,22,ink);
      r(x+.4,75,2.1,19,civic?'#88634c':'#385064');
      r(x+.6,76,.5,16,'#ffe9b2');
      for(const y of [74,92,95]) r(x-.65,y,4.3,.85,gold);
      r(x+.65,78,1.7,3,'#ffcb64');
      r(x+.9,78,1,2.3,'#fff6cd');
    }
  }
  c.restore();
}

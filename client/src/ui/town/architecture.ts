import { podiums, districtRoof, districts, diningGallery } from './districtRoofs';
import { metropolis } from './metropolitan';
import { commercialRoof } from './commercial';
import { entranceSteps } from '../../art/town/forecourt';
import { pendant } from '../../world/render/architectureDetails';
import { districtStyle } from '../../world/layout/roomStyle';
import { streetDoor } from './automaticDoor';
import { tools } from '../../world/render/drawingTools';
import { soffit } from '../../art/town/facadeLights';
import {pot} from './roomPlants';
import { crown, cupola, ledge, returns } from '../../art/town/roofForms';
import { insignia, lettering, signFace } from './signage';
import { cutPane } from './windows';
import { clockFace, neighbourhood, theatreWings, timberStation, coachHouse } from './regional';
import { roofDeck, masonry, windowBay } from './materials';
import { tr } from '../../../../shared/i18n';
type C = CanvasRenderingContext2D;
const ink = '#132546',
  cream = '#fff3d6',
  gold = '#ffbd47',
  blue = '#36628a',
  teal = '#21726b',
  red = '#b73440';
import { civicSignY, entranceScale, facadeSignY, displayCases, residentialElevation, serviceOpening } from '../../art/town/cityScale';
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
    const limit = id === 'tower' ? 68 : id === 'hotel' ? 56 : id === 'hospital' || id === 'police' ? 32 :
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
    if (id === 'theatre' || id === 'castle') {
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
    const { sx, sy } = entranceScale(w, h,id);
    c.save();
    c.translate(50, 97);
    c.scale(sx, sy);
    c.translate(-50, -97);
    r(37, 79, 26, 18, '#15133077');
    if (id === 'theatre' || id === 'castle') {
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
  if (metropolis(c,id,w,h,rise)) {
    banner(id==='tower'?'QUBIT HQ':names[id],night?'#922059':ink,100-32*100/h);
    door();
    c.restore();
    return;
  }
  // The upper walls end at the actual podium. Never draw a complete
  // second house in front of this section or cut a roof across its panes.
  const podium = id==='restaurant' ? 38 : podiums[id];
  if (podium) {
    c.save();
    c.scale(100 / w, 100 / h);
    districtRoof(c,id,w,h,podium,id==='restaurant'?diningGallery:districts[id]);
    c.restore();
  }
  if (id === 'theatre' || id === 'hall' || id === 'hotel') {
    const { stone, metal, accent } = districts[id];
    const opera = id === 'theatre', hall = id === 'hall';
    box(3, podium-1, 94, 98-podium, metal);
    r(4, podium, 92, 95-podium, stone);
    masonry(c,4,podium,92,95-podium,5);
    if (opera) {
      // A single ribbed copper roof over the fly tower, with two flat
      // gallery wings. No second attic or roof behind the auditorium.
      const drum = 6;
      box(28, drum, 44, 90, '#622337');
      // Render the dome in circular coordinates. A tall ellipse puts
      // the radial gradient focus outside its radius and leaves holes.
      c.save();
      c.translate(50,drum);
      c.scale(1,(drum+rise*100/h-2)/22);
      cupola(c,0,0,22,22,'#83ecce','#20867f','#102e4c',gold);
      c.restore();
      ledge(c,27,drum+2,46,2,'#28636c',gold);
      for (let j=0;j<7;j++) {
        const u=30+j*5.8;
        r(u,10,5.4,29,ink);
        cutPane(c,u+.6,11,4.2,25,j%3===0);
        for (const v of [15,30]) r(u,v,5,.9,metal);
        r(u-.5,10,.65,28,accent);
      }
      for (const x of [4,74]) {
        box(x,34,22,27,metal);
        for (let i=0;i<7;i++) r(x+2+i*3,36,.7,22,'#ac4751');
      }
      box(27,39,46,57,'#721333');
      ledge(c,24,41,52,3,metal,gold);
      theatreWings(c);
      banner(names[id],metal,45);
    } else {
      // Recessed lobby and tall transoms behind the street colonnade.
      for (const left of [6,72]) {
        for (let i=0;i<3;i++) {
          const u=left+i*7.4;
          r(u,57,7,34,ink);
          cutPane(c,u+.65,58,5.7,31,(i===1)===hall);
          for (const v of [65,81]) r(u,v,7,1,metal);
          r(u,66,7,.55,accent);
        }
        ledge(c,left-1,91,24,2,metal,cream);
      }
      box(29,51,42,45,metal);
      for(const x of [4,28,69,93]){
        r(x-1,55,4,40,ink);
        r(x-.6,55,3,39,hall?cream:teal);
        r(x,55,.6,39,accent);
        for(const y of [56,90,94]) r(x-1.6,y,5,1.3,accent);
      }
      if (hall) {
        box(28,5,44,47,metal);
        for(const u of [30,36,59,65]){
          r(u,7,5,41,ink);
          cutPane(c,u+.7,8,3.6,39,true);
          r(u,34,5,1,accent);
        }
        ledge(c,27,6,46,2,metal,cream);
        r(42,6,16,43,stone);
        clockFace(c,id,w,h);
      }
      ledge(c,2,54,96,4,metal,accent);
      banner(names[id],metal,41);
      // The transom ends at the door lintel, even on shorter elevations.
      const lintel = 97 - 17 * entranceScale(w,h,id).sy;
      for(let j=0;j<5;j++) {
        const u=35+j*6;
        r(u,55,6,lintel-55,ink);
        cutPane(c,u+.55,56,4.9,lintel-57,j%2===0);
      }
      ledge(c,32,lintel,36,2,metal,gold);
      if (!hall) {
        awning(31,54,38,9,teal);
        for(const x of [7,75])bed(c,x,95,18,3);
      }
    }
    door();
  } else if (id === 'school') {
    const signY = civicSignY(id,w,h);
    const frame = '#862d26';
    box(4,36,92,60,frame);
    box(6,39,88,54,'#ffc06f');
    masonry(c,7,40,86,52,3);
    ledge(c,3,37,94,3,frame,gold);
    for(const x of [10,75]){
        // Timber classroom bays stop above the swept gallery roof.
        for (const y of [45, 70]) {
          box(x-1,y-1,17,16,frame);
          glass(x,y,15,13,y === 45 || x === 75);
          r(x+7,y,1,13,frame);
          ledge(c,x-1,y+14,17,2,frame,gold);
        }
        box(x,87,15,5,frame);
        for (let j=0;j<5;j++) r(x+1+j*2.7,88,2,2,'#d58c60');
    }
    box(32,27,36,68,cream);
    box(37,11,26,32,'#a64138');
    for (const x of [38,60]) r(x,14,2,26,cream);
    returns(c,37,11,26,23,5);
    ledge(c,36,11,28,2,frame,gold);
    clockFace(c,id,w,h);
    {
        box(27, 33, 46, 11, '#693640');
        for (const x of [30, 58]) {
          r(x, 37, 12, 1, gold);
          r(x, 39, 12, 1, '#ce884a');
        }
        insignia(c, id, 50, 38, 5, w/h);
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
      // Library bridge above the doors, with a projecting copper canopy.
      box(38, 60, 24, 13, frame);
      for (const x of [39, 46.5, 54]) {
        glass(x, 61, 7, 9, x === 46.5);
        r(x, 67, 7, .6, ink);
      }
      ledge(c, 35, 70, 30, 3, frame, gold);
      for (let i=0;i<10;i++) {
        r(35+i*3,70,2.7,1.8,'#28556a');
        r(35+i*3,70,.6,1.8,'#7db0b2');
      }
      // Reading balconies. Keep the rails below the occupants' faces.
      for (const x of [10,75]) {
        r(x-1,86,17,2,'#43243d');
        for (let i=0;i<8;i++) r(x+i*2,81,.65,5,ink);
        r(x-1,81,17,1,frame);
        r(x-1,80.5,17,.6,gold);
        for(let i=0;i<4;i++) {
          const u=x+i*3.6;
          r(u,88,3,3,'#163d44');
          r(u+.5,87,2,2,'#54854b');
          r(u+1,87,1,1,i%2 ? '#f89783' : cream);
        }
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
  } else if (id === 'suburb' || id === 'homes') {
    const lodge = id === 'suburb';
    const { canopy, inner, span, wings } = residentialElevation(w, h);
    const frame = lodge ? '#234965' : '#153359';
    const trim = lodge ? '#75babc' : '#4195b5';
    box(5, 22, 90, 75, lodge ? '#ffdc9b' : '#e88848');
    if (lodge) {
      for (let v = 26; v < 95; v += 5) {
        r(6, v, 88, 1, '#955d48');
        r(6, v + 1, 88, .8, '#ffe4ae');
      }
    } else masonry(c, 6, 24, 88, 71, 4);
    ledge(c, 4, 23, 92, 3, frame, cream);
    // The stairwell ends above the porch even where the rear street caps the roof.
    box(inner + 2, 26, 96 - 2 * inner, 69, frame);
    if (lodge) {
      crest(50, 36, 7, gold);
      for (const x of [38, 60]) r(x, 29, 2, canopy - 30, trim);
    } else {
      glass(41, 28, 18, canopy - 32, true);
    }
    for (const x of wings) {
      box(x - 2, 27, span + 4, 67, frame);
      glass(x, 29, span, 15, x < 50);
      ledge(c, x - 2, 47, span + 4, 3, frame, gold);
      if (lodge) {
        // Cedar sun shades above the recessed porch windows.
        for (let u = 0; u < span; u += 3) {
          r(x + u, 50, 2, 9, '#744537');
          r(x + u, 50, .8, 8, '#f4c985');
        }
      } else {
        r(x,49,span,11,'#4689ab');
        for(let d=0;d<3;d++){
          const u=x+d*span/3;
          cutPane(c,u+.6,49,span/3-1,10,d===1,true);
        }
        r(x,54,span,5,'#22678c75');
        for(let u=1;u<span;u+=4) r(x+u,54,.7,6,ink);
        r(x,54,span,1,gold);
      }
      ledge(c, x - 2, 60, span + 4, 4, frame, trim);
      glass(x, 66, span, 19, x > 50);
      ledge(c, x - 1, 88, span + 2, 4, frame, cream);
    }
    for (const x of [6, 90]) {
      box(x, 26, 4, 69, trim);
      for (const y of [27, 60, 91]) ledge(c, x - 1, y, 6, 3, frame, gold);
    }
    ledge(c, inner, canopy, 100 - inner * 2, 4, frame, gold);
    soffit(c, inner + 1, canopy + 4, 98 - inner * 2);
    door();
  } else if (retail) {
    const color = id === 'market' ? '#407955' : red;
    const start=id==='cafe'?23:16;
    box(4,start,92,97-start,'#e98c49');
    masonry(c,5,start+1,90,94-start,3);
    if (id === 'cafe') {
      r(4,21,92,3,'#255767');
      ledge(c,2,24,96,2,'#85403c',cream);
    } else commercialRoof(c,id);
    for(const x of [11,31,56,76]){
      glass(x,28,13,16,(x+28)%3!==0);
      box(x-1,41,15,4,'#34764e');
      for(let j=0;j<4;j++)disc(x+2+j*3,41,1.2,j%2?'#ff8b89':cream);
    }
    {
      const signY = facadeSignY(w,h,49,id);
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
    door();
  } else if (id === 'hospital' || id === 'police') {
    const med = id === 'hospital';
    box(3, 29, 94, 67, med ? '#ecf6ff' : '#91a5c9');
    const frame = med ? '#165a9e' : '#112f60';
    const coping = med ? '#fff6df' : '#d6aa66';
    masonry(c, 4, 30, 92, 65, med ? 5 : 3.5);
    if(med) roofDeck(c,id);
    else ledge(c,3,30,94,2,frame,coping);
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
          for(let bay=0;bay<4;bay++){
            const u=x+bay*6.25;
            cutPane(c,u,y,6,12,(bay+x+y)%5===0,true);
            r(u,y+3,6,.8,frame);
            r(u,y+10,6,.6,'#a2dbf9');
          }
          for(const j of [6,12,18]){
            r(x+j,y,1.1,12,'#103d78');
            r(x+j,y,.35,12,'#f3ffff');
          }
          r(x-1,y+12,27,2,'#2163a4');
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
        for(const d of [0,8,16]){
          cutPane(c,x+1+d,77,7,12,d!==8,true);
          r(x+1+d,77,.5,12,'#8bdcff');
        }
        ledge(c,x,89,25,3,frame,coping);
        for(let u=1;u<25;u+=3)r(x+u,90,1,3,'#6282a6');
      }
    }
    box(37, 26, 26, 68, med ? '#fbfbef' : '#456896');
    returns(c, 37, 26, 26, 68, 4);
    ledge(c, 36, 30, 28, 4, med ? '#8596b2' : '#434e70', cream);
    insignia(c, id, 50, med ? 45 : 49, med ? 11 : 8, w/h);
    if (med) {
      // A raised landing deck with a stair and a pair of perimeter beacons.
      for (const x of [32,75]) {
        box(x,8,4,14,'#49647c');
        for(let i=0;i<5;i++) r(x+.4,10+i*2,3,.6,cream);
        r(x+1,6,2,2,'#ff694a');
      }
      oval(56, 17, 17, 12, ink);
      oval(56, 15, 17, 12, gold);
      oval(56, 15, 15, 10, '#515a73');
      r(50, 8, 3, 14, cream);
      r(59, 8, 3, 14, cream);
      r(50, 14, 10, 3, cream);
    } else {
      // Radio aerial and beacon sit on the dispatch tower.
      const peak = -rise * 100 / h;
      r(64.5,peak-6,1,9,ink);
      for(const v of [peak-3,peak-1])r(62,v,6,.55,cream);
      ledge(c,36,59,28,2,frame,coping);
    }
    banner(names[id], ink, med ? 59 : 26);
    door();
  } else if (['fire', 'depot', 'station', 'prison'].includes(id)) {
    const fire = id === 'fire',
      station = id === 'station',
      secure = id === 'prison';
    const trim = fire ? '#d53127' : station ? '#097ea2' : secure ? '#41587b' : '#bb5733';
    const wallTop = station ? 35 : 17;
    box(4, wallTop, 92, 97 - wallTop, trim);
    masonry(c, 5, wallTop + 1, 90, 94 - wallTop, 4);
    if (secure) roofDeck(c, id);
    else if (!station) {
      ledge(c,3,19,94,2,trim,gold);
      for(const x of [17.5,82.5]) {
        r(x-1.6,16,3.2,3,ink);
        r(x-1.1,16.5,2.2,1.8,fire ? '#ff463c' : cream);
      }
    }
    for(const x of [4,91]){
      box(x,wallTop+6,5,89-wallTop,'#284776');
      r(x+.8,wallTop+7,1,86-wallTop,'#bde0fa');
      for(const v of [wallTop+9,57,84])ledge(c,x-.5,v,6,2,ink,fire?gold:cream);
    }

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
        box(left,head,span,sill-head,'#153052');
        const panes=fire?4:3;
        const step=(span-1)/panes;
        for(let j=0;j<panes;j++){
          const u=left+1+j*step;
          cutPane(c,u,head+1,step-.8,sill-head-2,j===1,true);
          r(u,head+1,.5,sill-head-2,'#adf0ff');
        }
        ledge(c,left-1,head,span+2,2,fire?'#912935':'#265579',gold);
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
    const core=station?'#124763':fire?'#8a2235':secure?'#637793':'#225470';
    box(30,45,40,50,core);
    ledge(c,28,45,44,4,core,cream);
    if(fire || station){
      for(const x of [30,65]){
        box(x,46,5,49,fire?'#f4cc98':'#307d90');
        r(x+1,47,.8,46,cream);
        r(x+3,47,1,46,'#3b213969');
        for(const v of [48,88,94])ledge(c,x-1,v,7,2,core,gold);
      }
    }
    if (station || fire) banner(names[id], station ? blue : red, facadeSignY(w,h,53));

    if (secure) {
      // Towers project forward of the lower limestone curtain wall.
      for (const x of [2, 78]) {
        box(x, 8, 20, 87, '#796978');
        masonry(c, x + 1, 19, 18, 74, 5);
        for (const y of [26, 48, 70]) {
          box(x+3,y,14,16,'#192a47');
          cutPane(c,x+4,y+1,12,12,y===48,true);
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
      c.save();
      c.translate(0,37);
      c.scale(1,1+rise*100/(36*h));
      c.translate(0,-37);
      const sky = c.createLinearGradient(0, 3, 0, 36);
      sky.addColorStop(0, '#a4e5e3');
      sky.addColorStop(0.55, '#458698');
      sky.addColorStop(1, '#213958');
      // The vault recedes towards the same right vanishing direction as the bays.
      for(let d=4;d>0;d--){
        c.beginPath();
        c.ellipse(50+d,37-d*2.5/4*w/h,47,36,0,Math.PI,2*Math.PI);
        c.fillStyle=d===4?ink:d===2?'#477e91':'#1b3653';
        c.fill();
      }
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
        if (i<4) {
          const pane = Math.min(height,24*Math.sqrt(1-((i+1)*7/36)**2));
          cutPane(c,51+i*7,38-pane,5,pane-2,i===-3||i===2,true);
          r(51+i*7,30,5,.9,'#254358');
        }
        r(49.5 + i * 7, 37 - height, 1, height, '#86c9ce');
        r(50.5 + i * 7, 37 - height, 1.5, height, ink);
      }
      c.strokeStyle = cream;
      c.beginPath();
      c.ellipse(50, 37, 36, 25, 0, Math.PI, 2 * Math.PI);
      c.stroke();
      c.restore();
      for (const x of [3, 76]) {
        ledge(c,x,39,21,6,'#397585',gold);
        returns(c,x+1,40,19,9,3);
      }
      clockFace(c, id, w, h);
    } else if (fire) {
      box(35,12,30,39,'#b62532');
      masonry(c,36,13,28,37,3);
      for(const u of [34,63]){
        box(u,15,3,35,'#f8cb91');
        r(u+1,16,1,33,cream);
      }
      ledge(c,34,13,32,2,'#ac2735',gold);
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
    box(4,podium,93,97-podium,'#73342c');
    for(let x=7;x<95;x+=3) r(x,podium,1,96-podium,'#a85737');
    for(const x of [9,67]){
      glass(x,70,24,22,true);
      for(let j=1;j<5;j++) r(x+j*5,73,1,18,'#683636');
      awning(x-3,66,30,12,red);
      box(x-1,91,26,5,'#502c27');
    }
    for(const x of [5,36,61,93]) box(x,podium,3,97-podium,'#b15533');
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
    const signY = facadeSignY(w,h,49,id);
    const bank = id === 'bank';
    const exchange = id === 'exchange';
    const stone = bank ? '#f5dba5' : exchange ? '#3461a4' : '#167f8c';
    const edge = bank ? '#804e39' : exchange ? '#254360' : '#164150';
    const start=bank?23:17;
    box(4,start,92,97-start,stone);
    masonry(c,5,start+2,90,93-start,bank ? 4 : 5);
    if (exchange) commercialRoof(c,id);
    else if (!bank) roofDeck(c,id);

    // Recessed ground floor with a continuous cap and a clear central aisle.
    ledge(c,4,signY+12,92,4,edge,cream);
    for (const x of [10,70]) {
      box(x,signY+17,20,78-signY,edge);
      if(bank){
        glass(x+2,signY+19,16,72-signY,true);
        for(const d of [5,10,15])r(x+d,signY+19,.8,72-signY,edge);
      }else{
        const top=signY+18;
        r(x+1,top,18,91-top,'#146e9e');
        for(const d of [1,7,13]){
          cutPane(c,x+d,top,5.3,90-top,d===7,true);
          r(x+d,top,.5,90-top,'#a9eeff');
        }
        r(x+1,top+4,18,1,gold);
        ledge(c,x-1,top,22,3,edge,'#8bd9f9');
      }
      ledge(c,x-1,91,22,3,stone,gold);
      for (const u of [x-5,x+20]) {
        box(u,signY+16,5,80-signY,bank ? cream : stone);
        r(u+1,signY+18,1,74-signY,gold);
        box(u-1,92,7,4,edge);
      }
    }
    if (bank) {
      // A brass seal on the centre pier leaves the upper windows visible.
      box(43,9,14,14,edge);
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
      // Fit both ends of each candle inside the measured display.
      const displayHeight = signY - 23;
      box(9,23,82,displayHeight,'#132b43');
      for(let j=0;j<20;j++){
        const u=12+j*3.85;
        const value=.48+.22*Math.sin(j*.71)+.24*Math.cos(j*.33);
        const v=24+value*(displayHeight-8);
        r(u,24,.5,displayHeight-2,'#35506a');
        r(u+1,v,.7,6,'#adbec7');
        r(u,v+1,2.8,4,j%3 ? '#66d8b8' : '#ff9166');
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
    const wall = id === 'studio' ? '#30649a' : id === 'cinema' ? '#ae2740' :
      id === 'alley' ? '#154288' : id === 'arcade' ? '#383662' : night ? '#802c63' : '#356790';
    const trim = id === 'studio' ? '#edaa6a' : night ? '#cd668d' : '#7fdad7';
    box(4, 17, 92, 80, wall);
    masonry(c, 5, 19, 90, 76, 3);
    if (districts[id]) {
      ledge(c,3,20,94,3,wall,trim);
      r(4,21,92,1,ink);
      if(id==='studio'){
        const peak=-rise*100/h;
        for(let i=0;i<9;i++){
          const half=1+i*.24;
          r(80.5-half,peak-6+i,half*2,1,ink);
          r(80.5-half,peak-6+i,.65,1,cream);
        }
        for(const y of [peak-4,peak-1])r(77,y,7,1,'#ffb771');
      }
    } else if (id === 'tech' || id === 'arcade') commercialRoof(c,id);
    else roofDeck(c,id);
    const cases = displayCases(w, h,id);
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
      // Build the side wings around their actual use. Broadcast glass
      // spans both floors, theatre loggias have arched, recessed openings.
      const rise=signY-26;
      box(x,24,20,rise+2,frame);
      if (id==='studio'){
        for(let bay=0;bay<3;bay++){
          const u=x+1+bay*6;
          cutPane(c,u,26,5,rise-2,bay===1,true);
          r(u,26,.6,rise-2,'#b2f6ff');
        }
        for(const y of [26+rise*.35,26+rise*.72]){
          ledge(c,x-1,y,22,2,'#28487b','#fbc279');
          r(x+1,y+1,18,1,'#0c2747');
        }
      } else if(id==='cinema' || id==='cabaret'){
        const rim=id==='cinema'?'#ffbf5b':'#fe84ad';
        for(const u of [x+1,x+10]){
          disc(u+4,32,4.5,rim);
          disc(u+4,32,3.5,'#ffecac');
          r(u,32,8,rise-8,rim);
          cutPane(c,u+1,32,6,rise-9,true,true);
          for(let v=37;v<signY-4;v+=8)r(u,v,8,.8,frame);
        }
        ledge(c,x-1,signY-2,22,3,canopy,rim);
      } else if(id==='arcade'){
        // Keep painted glass out of the hanging sign footprint.
        for(let v=50;v<signY-1;v+=3)r(x+1,v,18,1,side<0?'#29a4ba':'#ca377a');
      }else{
        const rows = rise>=32?3:2;
        const pitch=rise/rows;
        for(let i=0;i<rows;i++){
          const y=26+i*pitch;
          glass(x+2,y,16,pitch-3.5,(i===1)===(side<0));
          ledge(c,x,y+pitch-2,20,2,canopy,accent);
          if(neon)for(let k=0;k<5;k++)r(x+2+k*3.5,y+pitch-5,1,3,accent);
        }
      }
      if (id === 'studio') box(x,signY,20,12,'#4e2034');
      if(id==='cinema'||id==='cabaret'||id==='alley'){
        // Recessed ornaments flank the fascia without entering its lettering.
        const panelWidth=id==='cabaret'?12:16;
        const u=side<0?10:90-panelWidth;
        box(u,signY,panelWidth,12,canopy);
        for(let j=0;j<3;j++){
          const inset=id==='alley'?j+1:3-j;
          r(u+inset,signY+2+j*3,panelWidth-2*inset,1.3,accent);
        }
      }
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
    if(id==='cinema'||night){
      // A stepped, lamp-lined marquee ends above the display cases.
      ledge(c,4,signY+12,92,4,canopy,accent);
      r(5,signY+13,90,3,frame);
      for(let j=0;j<30;j++)r(6+j*3,signY+13.5,1.5,1.4,j%3?cream:accent);
      r(8,signY+16,84,.8,accent);
    }else ledge(c,6,signY+12,88,4,canopy,accent);
    if (names[id]) banner(names[id],night ? '#922059' : ink,signY);
    door();
  }

  neighbourhood(c, id);
  if (id === 'depot') coachHouse(c);
  if (id === 'station') timberStation(c);
  if (['hotel', 'market', 'cafe', 'theatre', 'castle', 'police', 'hospital', 'hall'].includes(id)) {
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
  if (!districts[id] && id !== 'tower' && id !== 'castle') {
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
  // One threshold in plan units for both the live frontage and lot previews.
  entranceSteps(c, id, x, y, Math.min(13, w * .13));
}

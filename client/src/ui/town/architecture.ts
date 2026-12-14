import { cutPane } from './windows';
import { neighbourhood, theatreWings, timberStation, coachHouse } from './regional';
import { roofDeck, masonry, windowBay } from './materials';
import { tr } from '../../../../shared/i18n';
type C = CanvasRenderingContext2D;
const ink = '#25233d',
  cream = '#fff0c8',
  gold = '#ffd164',
  blue = '#36628a',
  teal = '#21726b',
  red = '#b73440';
export function entranceScale(w: number, h: number) {
  // Keep the doorway close to pedestrian scale on both sheds and thin towers.
  return { sx: Math.max(0.52, Math.min(1.35, 91 / w)), sy: Math.max(0.7, Math.min(1.35, 86 / h)) };
}

export type Sign = { label: string; width: number; v: number; size: number; span: number };
export function building(
  c: C,
  id: string,
  x: number,
  y: number,
  w: number,
  h: number,
  sign?: (data: Sign) => void,
) {
  c.save();
  c.translate(x - w / 2, y - h);
  c.scale(w / 100, h / 100);
  const r = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  const box = (x: number, y: number, w: number, h: number, color: string) => {
    r(x, y, w, h, ink);
    r(x + 1, y + 1, w - 2, h - 2, color);
    r(x + 1, y + 1, w - 2, 1, '#ffffff8a');
    r(x + w - 3, y + 1, 2, h - 2, '#24173045');
    r(x + 1, y + h - 3, w - 2, 2, '#1b163544');
  };
  const disc = (x: number, y: number, s: number, color: string) => {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, s, 0, Math.PI * 2);
    c.fill();
  };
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
    const limit = id === 'tower' ? 45 : id === 'hotel' ? 56 : id === 'hospital' ? 44 :
      id === 'station' || id === 'fire' ? 44 : civic ? 52 : 78;
    const width = Math.min(limit, Math.max(30, 12 + (label.length * 6 * h) / w));
    r(51 - width / 2, v + 3, width, 11, '#1b142c77');
    box(50 - width / 2, v, width, 12, color);
    r(51-width/2,v+1,width-2,0.65,'#ffe9b2');
    r(51-width/2,v+10,width-2,0.7,'#be885a');
    r(52-width/2,v+2,width-4,2,'#fff5de14');
    for (const x of [52 - width / 2, 47 + width / 2]) r(x, v + 5, 1, 2, gold);
    c.fillStyle = cream;
    const size = Math.min(8, ((width - 8) * w) / (0.62 * label.length * h));
    c.font = `bold ${size}px monospace`;
    c.textAlign = 'center';
    const span = Math.min(width - 8, (label.length * 5.2 * h) / w);
    // Cancel the facade's non-uniform projection for type only.
    c.save();
    c.translate(50, v + 6 + size * 0.36);
    c.scale(h / w, 1);
    c.fillText(label, 0, 0, span * w / h);
    c.restore();
    sign?.({ label, width, v, size, span });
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
      if (w >= 5) r(x + w / 2, y + 1, 0.8, h - 1, ink);
      r(x - 1, y + h, w + 2, 1.6, cream);
    }
    r(x - 1, y + h + 1.6, w + 2, 1.3, '#21152f66');
    // Recessed windows with projecting flower boxes on residential floors.
    if (w >= 8 && h >= 8 && ['hotel', 'homes', 'suburb', 'cafe', 'restaurant'].includes(id)) {
      r(x, y + h, w, 2.4, '#633e42');
      r(x + 0.5, y + h + 0.35, w - 1, 1, '#cf8055');
      for (let j = 1; j < w - 0.7; j += 1.4) {
        const lift = Math.sin(j * 3 + x) * 0.6;
        r(x + j - 0.7, y + h - 1.3 + lift, 1.6, 1.8, '#285a42');
        r(x + j - 0.5, y + h - 1.8 + lift, 1.1, 1.2, '#80b640');
        if (j % 4 < 2) r(x + j, y + h - 2.2 + lift, 0.9, 0.9, j % 3 < 1 ? '#fff1aa' : '#ff7596');
      }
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
        r(u + (50 - u) * taper, y + k, stripe * (1 - taper) + 0.2, 1.1, col);
      }
      disc(u + stripe / 2, y + 6, stripe / 2, col);
    }
    r(x + 4, y, span - 8, 1, '#fff3d4a0');
    r(x, y + 5, span, 2, '#4d28465c');
  }
  function door() {
    const { sx, sy } = entranceScale(w, h);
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
      box(x - 2, 81, 4, 7, ink);
      r(x - 1, 82, 2, 4, '#ffe680');
      const g = c.createRadialGradient(x, 84, 0, x, 84, 7);
      g.addColorStop(0, '#ffec8980');
      g.addColorStop(1, '#ffb30000');
      c.fillStyle = g;
      c.fillRect(x - 7, 77, 14, 14);
    }
    box(39, 80, 22, 17, ink);
    for (const d of [40, 50]) {
      const frame = ['castle', 'hall', 'theatre', 'cafe', 'restaurant'].includes(id)
        ? '#9a482f'
        : id === 'tower' || id === 'hospital' || id === 'police'
          ? '#235579'
          : teal;
      box(d, 81, 10, 16, frame);
      r(d + 2, 83, 6, 6, '#82c8da');
      r(d + 2, 83, 6, 1, '#fff7c0');
      r(d + 3, 84, 1, 5, '#ffffff8c');
      r(d + 1, 89, 8, 0.75, gold);
      r(d + 2, 90, 6, 4, '#150c2c66');
      r(d + 2, 94, 6, 0.6, '#ffe8ba99');
      r(d + (d === 40 ? 7 : 2), 90, 1, 3, gold);
    }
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
    alley: tr('Beco neon'),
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
    for (const [x, y, w] of [
      [4, 55, 92],
      [16, 34, 68],
      [26, 18, 48],
      [38, 6, 24],
    ]) {
      if (y === 55) roofDeck(c, id);
      else {
        for (let j = 0; j < 6; j++) {
          r(x + 3 - j * 0.5, y - 6 + j, w - 6 + j, 1.2, j === 0 ? cream : j === 5 ? ink : '#1d5569');
          if (j > 0 && j < 5) for (let k = 6; k < w - 2; k += 5) r(x + k, y - 6 + j, 0.6, 1.2, '#72939d');
        }
      }
      box(x, y, w, 97 - y, blue);
      for (let i = x + 3; i < x + w - 5; i += 6)
        for (let j = y + 4; j < 91; j += 6) {
          r(i, j, 4, 5, ink);
          r(i, j, 3.5, 4, (i + j) % 13 < 2 ? gold : '#55b5dd');
          if (x === 38 && j < 60) cutPane(c, i, j, 3.5, 4, (i + j) % 13 < 2, true);
          r(i, j, 3.5, 1, '#bddff6');
        }
      for (const dx of [x, x + w - 2]) r(dx, y, 1.5, 96 - y, gold);
      r(x, y, w, 1.5, cream);
      for (const u of [x + 2, x + w - 3]) r(u, y + 2, 1, 94 - y, '#9bdeff');
      for (let v = y + 9; v < 91; v += 12) {
        r(x + 2, v, w - 4, 1, '#142d54');
        r(x + 2, v + 1, w - 4, 0.6, '#fff4c285');
      }
    }
    r(49, 0, 2, 9, ink);
    disc(50, 1, 1.4, red);
    for (const x of [6, 77]) {
      box(x, 80, 17, 15, '#18476a');
      glass(x + 2, 82, 13, 11, false);
      box(x - 1, 77, 19, 4, gold);
    }
    box(23, 61, 54, 19, ink);
    for (const x of [24, 71]) {
      box(x, 62, 5, 34, gold);
      r(x + 1.5, 63, 1.5, 30, '#915623');
      disc(x + 2.5, 66, 1.4, cream);
    }
    r(28, 63, 44, 1, gold);
    r(28, 78, 44, 1, gold);
    banner('QUBIT HQ', ink, 65);
    door();
  } else if (civic) {
    box(4, 36, 92, 60, '#d58c60');
    box(6, 39, 88, 54, '#deb88b');
    masonry(c, 7, 40, 86, 52, 3);
    roofDeck(c, id);
    for (const d of [10, 23, 66, 79]) for (const v of [45, 68]) glass(d, v, 10, 17, true);
    box(32, 27, 36, 68, cream);
    if (id === 'theatre') {
      disc(50, 27, 24, ink);
      const dome = c.createRadialGradient(41, 15, 2, 50, 27, 23);
      dome.addColorStop(0, '#89e2be');
      dome.addColorStop(0.6, '#228079');
      dome.addColorStop(1, '#133b4b');
      c.fillStyle = dome;
      c.beginPath();
      c.arc(50, 27, 22, 0, Math.PI * 2);
      c.fill();
      for (let i = -2; i < 3; i++) {
        c.strokeStyle = gold;
        c.lineWidth = 1;
        c.beginPath();
        c.ellipse(50, 27, Math.abs(i) * 10 + 1, 22, 0, Math.PI, 2 * Math.PI);
        c.stroke();
      }
      disc(50, 4, 3, gold);
      box(35, 52, 30, 44, '#841836');
      for (const d of [37, 40, 59, 62]) r(d, 53, 2, 36, red);
    } else {
      box(39, 11, 22, 24, '#c27a50');
      if (id === 'hall') roof(36, 0, 28, 12, red);
      c.save();
      c.translate(50,22);
      c.scale(Math.min(1,h/w)*0.89, Math.min(1,w/h)*0.89);
      c.translate(-50,-23);
      disc(50, 23, 9, ink);
      disc(50, 23, 8, cream);
      for (let j = 0; j < 12; j++) {
        const a = (j * Math.PI) / 6;
        disc(50 + 6.6 * Math.cos(a), 23 + 6.6 * Math.sin(a), j % 3 ? 0.45 : 0.76, '#874230');
      }
      r(50, 17, 1, 6, ink);
      r(50, 23, 5, 1, ink);
      c.restore();
    }
    roof(23, 31, 54, 11, '#bf7944');
    crest(50, 38, 3.7, '#ad3c32');
    if (id !== 'school') {
      // Fanlight and carved archivolt below the marquee.
      for (const [radius, col] of [
        [14, ink],
        [13, cream],
        [11.5, '#9b552c'],
        [10, gold],
      ] as const)
        disc(50, 70, radius, col);
      for (let i = 1; i < 8; i++) {
        c.strokeStyle = ink;
        c.lineWidth = 0.85;
        c.beginPath();
        c.moveTo(50, 70);
        c.lineTo(50 + 10 * Math.cos((i * Math.PI) / 8), 70 - 10 * Math.sin((i * Math.PI) / 8));
        c.stroke();
      }
      box(39, 70, 22, 6, id === 'theatre' ? '#922540' : '#68402d');
      for (let j = 0; j < 5; j++) disc(42 + 4 * j, 73, 0.8, gold);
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
    banner(names[id], '#764137', 46);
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
      roof(d - 3, v, 30, 32, '#633585');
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
      roof(x - 1, 28, 11, 16, '#4c2863');
      for (const y of [51, 65]) glass(x + 2, y, 5, 10, true);
    }
    door();
  } else if (id === 'suburb') {
    // Seen from the south. The ridge runs north/south, so the two roof
    // planes extend behind the gable while the porch projects towards us.
    box(7, 38, 86, 56, '#b8885c');
    for (let j = 40; j < 93; j += 3) {
      r(8, j, 84, 1, '#6a433d');
      r(8, j + 1, 84, 0.8, '#edc688');
    }
    for (let u = 0; u <= 94; u++) {
      const v = Math.abs(u - 47) * 0.44;
      r(3 + u, v, 1.1, 27, ink);
      r(3 + u, v + 1, 1.1, 24, u < 47 ? '#4095ae' : '#2e5a84');
      if (u % 5 === 0) {
        r(3 + u, v, 1, 25, '#173657');
        r(4 + u, v + 1, 0.8, 24, '#c7fcff88');
      }
      r(3 + u, v + 25, 1.1, 3, ink);
      r(3 + u, v + 26, 1.1, 1.1, cream);
      if (u > 4 && u < 90) {
        r(3 + u, v + 28, 1.2, 46 - v - 25, '#e1b580');
        r(3 + u, v + 28, 1.1, 2.4, '#592e4244');
      }
    }
    box(48, 0, 4, 26, '#d7c68b');
    box(19, 5, 9, 13, '#935849');
    box(17, 4, 13, 5, '#c18a65');
    r(19, 5, 9, 2, ink);
    for (let j = 0; j < 12; j++) {
      const y = 9 + j * 0.44;
      r(64 + j, y, 1.1, 12, ink);
      r(64 + j, y + 1, 0.8, 10, j % 4 ? '#5a84bb' : '#afcfff');
      r(64 + j, y + 6, 1.1, 0.7, '#c4e6f8');
    }
    crest(50, 37, 6, teal);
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
    roof(34, 56, 32, 14, '#34718d');
  } else if (retail || id === 'hotel' || id === 'homes') {
    const hotel = id === 'hotel',
      home = id === 'homes',
      color = hotel ? teal : home ? '#94614d' : id === 'market' ? '#407955' : red;
    box(4, 16, 92, 81, hotel ? '#d8b98f' : '#bd825a');
    masonry(c, 5, 17, 90, 78, hotel ? 5 : 3);
    roofDeck(c, id);
    for (const y of (retail ? [28, 74] : hotel ? [32, 54, 76] : [26,47,72])) {
      for (const x of [11, 31, 56, 76]) {
        if (y >= 72 && (x===31 || x===56)) continue;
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
        box(x, 8, x === 44 ? 12 : 7, 86, teal);
        for (const y of [26, 47, 68]) {
          r(x, y, x === 44 ? 12 : 7, 1, '#174149');
          disc(x === 44 ? 50 : x + 3, y + 6, 2.2, ink);
          disc(x === 44 ? 50 : x + 3, y + 5.7, 1.65, gold);
          disc(x === 44 ? 49.5 : x + 2.5, y + 5, 0.8, cream);
        }
      }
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
      banner(names[id], color, 50);
      awning(2, 62, 96, 14, color);
      if (id === 'cafe') {
        disc(61, 14, 7, ink);
        disc(61, 14, 5, cream);
        oval(49, 23, 18, 4, ink);
        oval(49, 22, 16, 3, cream);
        oval(49, 13, 13, 11, ink);
        oval(49, 13, 12, 10, '#e4b587');
        oval(47, 13, 10, 9, cream);
        oval(49, 9, 13, 4, ink);
        oval(49, 9, 12, 3, cream);
        oval(49, 9, 10, 2, '#763720');
      }
    }
    if (retail) {
      for (const x of [9, 70]) {
        box(x, 78, 20, 11, '#64342a');
        for (let j = 0; j < 5; j++) {
          const u = x + j * 3.5 + 2;
          disc(u, 82, 1.7, id === 'market' ? '#f5ae47' : '#f5d6a5');
          disc(u, 86, 1.5, j % 2 ? '#ee6244' : '#86ae51');
        }
        r(x, 84, 20, 1, '#ffb95e');
      }
    }
    if (home) {
      r(46, 27, 28, 1, ink);
      for (let i = 0; i < 4; i++) r(47 + i * 6, 28, 5, 8, i % 2 ? cream : blue);
    }
    door();
  } else if (id === 'hospital' || id === 'police') {
    const med = id === 'hospital';
    box(3, 29, 94, 67, med ? '#dedce1' : '#797b90');
    roofDeck(c, id);
    for (const x of [9, 62]) for (const y of [36, 52, 78]) glass(x, y, 29, 12, false);
    box(37, 26, 26, 68, med ? '#fcf5e4' : '#6a7899');
    c.save();
    // The emblem is enamel set into the facade, independent of the lot aspect ratio.
    c.translate(50, 46);
    c.scale(Math.min(1, h / w), Math.min(1, w / h));
    c.translate(-50, -46);
    disc(50, 46, 12, med ? cream : gold);
    if (med) {
      r(47, 36, 6, 20, red);
      r(40, 43, 20, 6, red);
      c.restore();
      oval(56, 17, 17, 12, ink);
      oval(56, 15, 17, 12, gold);
      oval(56, 15, 15, 10, '#515a73');
      r(50, 8, 3, 14, cream);
      r(59, 8, 3, 14, cream);
      r(50, 14, 10, 3, cream);
    } else {
      disc(50, 46, 8, blue);
      c.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5 - Math.PI / 2,
          radius = i % 2 ? 3.5 : 7;
        c.lineTo(50 + radius * Math.cos(a), 46 + radius * Math.sin(a));
      }
      c.closePath();
      c.fillStyle = gold;
      c.fill();
      c.restore();
      oval(52, 21, 28, 6, '#17243c77');
      oval(52, 20, 23, 5, '#d4bd73');
      oval(52, 20, 21, 4, '#435073');
    }
    banner(names[id], ink, 60);
    door();
  } else if (['fire', 'depot', 'station', 'prison'].includes(id)) {
    const fire = id === 'fire',
      station = id === 'station',
      secure = id === 'prison';
    const trim = fire ? '#bc3934' : station ? '#168a91' : secure ? '#575967' : '#9d6242';
    box(4, 17, 92, 80, trim);
    masonry(c, 5, 18, 90, 77, 4);
    roofDeck(c, id);

    for (const x of [6, 73]) {
      if (station) {
        box(x+3, 6, 15, 12, '#949fae');
        for (let j = 0; j < 4; j++) r(x + 5 + j * 3, 8, 1.5, 7, ink);
      }
      if (station || secure) {
        box(x, 47, 21, 46, ink);
        glass(x + 2, 49, 17, 40, station);
        if (secure) for (let j = 3; j < 20; j += 4) r(x + j, 48, 1.5, 43, ink);
      } else {
        // Clerestory and brick returns above the vehicle-sized shutter.
        const top = fire ? 62 : 68;
        const span = fire ? 16 : 12;
        glass(x + 10.5 - span / 2, 50, span, top - 52, fire);
        box(x + 9.5 - span / 2, top - 2, span + 2, 2.5, cream);
        for (const u of [x + 0.5, x + 18.5]) {
          r(u, top, 2, 96 - top, '#402b3b99');
          for (let j = top; j < 94; j += 4) r(u, j, 1.6, 3.2, fire ? '#e57550' : '#d39463');
        }
        if (!fire) for (const u of [x + 4, x + 14]) {
          glass(u, 73, 3, 13, false);
          box(u - 0.5, 86, 4, 2, cream);
        }
      }
    }
    for (let j = 0; j < 6; j++) {
      if ((fire || station) && (j===2 || j===3)) continue;
      if (secure && (j===0 || j===5)) continue;
      glass(7 + j * 15, 28, 12, 12, j % 3 === 0);
    }
    box(30, 45, 40, 50, station ? '#124763' : '#806957');
    box(28, 42, 44, 8, cream);
    if (station || fire) banner(names[id], station ? blue : red, 53);
    else for (let i = 0; i < 5; i++) r(34 + i * 7, 54, 4, 9, i % 2 ? gold : ink);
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
        box(x - 2, 1, 24, 5, ink);
        for (const v of [0, 7, 14]) box(x + v, 0, 6, 5, '#716477');
        box(x - 1, 18, 22, 5, '#b9aa9f');
      }
      box(30, 46, 40, 30, '#444a61');
      masonry(c, 31, 47, 38, 28, 5);
      oval(50, 62, 7, 10, ink);
      oval(50, 62, 6, 9, gold);
      r(47, 61, 6, 5, ink);
      r(48, 57, 4, 6, ink);
      r(49, 58, 2, 3, gold);
    } else if (station) {
      // Glazed barrel vault, clock and iron concourse posts.
      oval(50, 23, 26, 22, ink);
      oval(50, 23, 24, 20, '#47677f');
      for (let j = 0; j < 7; j++) {
        const a = (j * Math.PI) / 6;
        c.strokeStyle = cream;
        c.lineWidth = 0.85;
        c.beginPath();
        c.moveTo(50, 23);
        c.lineTo(50 + 24 * Math.cos(a), 23 - 19 * Math.sin(a));
        c.stroke();
      }
      oval(50, 21, 10, 14, ink);
      oval(50, 21, 9, 13, cream);
      r(49.5, 12, 1, 10, ink);
      r(50, 20, 6, 1.5, ink);
      for (const x of [5, 24, 73, 92]) box(x, 44, 3, 52, '#36a297');
      for (let i = 0; i < 7; i++) r(6 - i * 0.65, 38 + i, 88 + i * 1.3, 1.3, i % 2 ? '#3cafa8' : '#216e79');
      box(1, 45, 98, 4, '#22576a');
      r(3, 49, 94, 5, '#17173277');
    } else if (fire) {
      box(35, 12, 30, 39, '#9b3b38');
      roof(31, 1, 38, 17, '#82413a');
      c.save();
      c.translate(50,34);
      c.scale(Math.min(1,h/w),Math.min(1,w/h));
      c.translate(-50,-33);
      oval(50, 33, 13, 13, ink);
      oval(50, 33, 12, 12, gold);
      oval(50, 33, 10, 10, red);
      crest(50, 33, 6, gold);
      c.restore();
      for (const x of [5, 73]) {
        box(x, 41, 22, 6, cream);
        for (let j = 0; j < 6; j++) r(x + 2 + j * 3, 43, 1, 2, red);
      }
    } else {
      for (const x of [3, 65]) {
        box(x + 1, 44, 30, 5, '#e1aa56');
      }
      box(34, 50, 32, 23, '#334655');
      for (let j = 0; j < 8; j++) {
        const a = (j * Math.PI) / 4;
        r(49 + Math.cos(a) * 5, 59 + Math.sin(a) * 8, 2, 4, gold);
      }
      oval(50, 61, 5, 8, gold);
      oval(50, 61, 3, 5, ink);
    }
    door();
  } else {
    const finance = ['bank', 'exchange', 'brokerage'].includes(id);
    const dining = id === 'restaurant';
    const wall = night ? '#523350' : finance ? '#405977' : dining ? '#854036' : '#456d7d';
    const trim = night ? '#cd668d' : finance ? gold : dining ? '#ff8b57' : '#7fdad7';
    box(4, 17, 92, 80, wall);
    masonry(c, 5, 19, 90, 76, finance ? 5 : 3);
    roofDeck(c, id);
    if (id === 'studio' || id === 'tech') {
      r(70, 0, 2, 17, ink);
      disc(71, 2, 2, red);
      r(61, 6, 20, 1, cream);
    }
    const lens = id==='studio' || id==='tech';
    const floors = h > 70 ? 3 : 2;
    const bays = w < 55 ? 3 : 5;
    // Glazing belongs in a bay, never under a ticker, column or logo.
    if (night || lens) {
      box(31,24,38,35,night?'#381732':'#1c344b');
      for (const x of [32,66]) r(x,25,1.5,32,trim);
    }
    for (let j = 0; j < floors; j++) {
      if (lens || id==='exchange') continue;
      const step = 32/floors, v = 28+j*step;
      if (night) {
        for(const x of [13,72]) glass(x,v,15,step-3,(j+x)%2===1);
      } else if (id==='bank') {
        for (const x of [17,36,51,71]) glass(x,v+2,11,step-4,(x+j)%2===0);
      } else if (id==='brokerage') {
        for (const x of [33,51]) glass(x,v,15,step-3,j===1);
      } else {
        const stepX=74/bays;
        for(let b=0;b<bays;b++) glass(14+b*stepX,v,stepX-2,step-3,(b+j)%3===1);
      }
    }
    for (const u of [6, 88]) {
      box(u, 24, 6, 72, finance ? cream : trim);
      for (const v of [25, 58, 90]) box(u - 2, v, 10, 4, trim);
    }
    for (const u of [16, 65]) glass(u, 78, 18, 14, true);
    if (dining) awning(9, 73, 82, 12, red);
    if (id === 'bank') {
      // Deep classical portico and inset tympanum.
      for (let j = 0; j < 22; j++) {
        const d = 1.98 * j;
        r(50 - d, 4 + j, d * 2, 1.25, ink);
        if (j > 2) r(53 - d, 5 + j, d * 2 - 6, 1.2, cream);
        if (j > 5) r(58 - d, 6 + j, d * 2 - 16, 1.2, '#866145');
      }
      box(5, 25, 90, 4, cream);
      for (const x of [12, 88]) {
        box(x - 3, 18, 6, 7, cream);
        disc(x, 16, 2.5, gold);
      }
      c.save();
      c.translate(50, 18);
      c.scale(Math.min(1, h / w), Math.min(1, w / h));
      c.translate(-50, -19);
      disc(50, 19, 6, ink);
      disc(50, 19, 5, gold);
      crest(50, 19, 4, cream);
      c.restore();
      for (const x of [10, 29, 66, 85]) {
        box(x, 29, 6, 31, cream);
        r(x + 2, 31, 1, 26, '#d7ad75');
        box(x - 2, 28, 10, 4, gold);
        box(x - 2, 57, 10, 4, cream);
      }
    } else if (id === 'exchange') {
      box(11, 30, 78, 24, '#1c344b');
      for (let j = 0; j < 23; j++) {
        const n = Math.sin(0.94 * j) * 3 + j * 0.46;
        r(15 + j * 3, 44 - n, 1, 7, '#adbec7');
        r(14 + j * 3, 46 - n, 2.4, 4, j % 3 ? '#66d8b8' : '#ff9166');
      }
      box(9, 53, 82, 4, gold);
    } else if (id === 'brokerage') {
      for (const x of [12, 69]) {
        box(x, 13, 19, 44, '#1e404e');
        for (let i = 0; i < 5; i++) glass(x + 3, 16 + i * 8, 13, 6, i === 2);
        roof(x - 2, 3, 23, 10, '#286659');
      }
    } else if (id === 'studio' || id === 'tech') {
      const color = id === 'tech' ? '#6499ba' : '#ca7768';
      for (const x of [10, 70]) {
        box(x, 19, 20, 40, '#1c354e');
        for (let i = 0; i < 4; i++) glass(x + 2, 21 + i * 9, 16, 7, i % 3 === 0);
        r(x, 18, 20, 3, color);
      }
      c.save();
      c.translate(50,41);
      c.scale(Math.min(1,h/w),Math.min(1,w/h));
      c.translate(-50,-39);
      disc(50, 39, 14, ink);
      disc(50, 39, 12, color);
      disc(50, 39, 9, '#203148');
      disc(50, 39, 6, '#5994aa');
      disc(48, 36, 2, cream);
      c.restore();
    }
    if (finance) {
      for (const x of [13, 36, 61, 84]) {
        box(x - 1, 73, 4, 22, cream);
        box(x - 2, 73, 6, 3, gold);
        box(x - 2, 92, 6, 4, '#c69a66');
      }
      box(9, 59, 82, 3, gold);
    }
    door();
    if (night) {
      box(6, 73, 88, 6, '#712456');
      r(7, 73, 86, 1, '#ffbb8b');
      for (const i of [1, 92]) {
        box(i, 17, 7, 75, '#40214b');
        for (let j = 0; j < 7; j++) disc(i + 3.5, 22 + j * 10, 2.4, id === 'arcade' ? '#55e4f2' : '#ff5166');
      }
      // Fit a circular medallion within the central pier below the eaves.
      c.save();
      c.translate(50,41);
      c.scale(0.78*Math.min(1,h/w),0.78*Math.min(1,w/h));
      c.translate(-50,-37);
      disc(50,37,22,gold);
      disc(50,37,21,'#461937');
      disc(50, 37, 19, '#fd5589');
      disc(50, 37, 16, '#412347');
      if (id === 'cinema') {
        disc(50, 37, 15, cream);
        disc(50, 37, 3, ink);
        for (let i = 0; i < 5; i++)
          disc(50 + Math.sin(i * 1.257) * 9, 37 + Math.cos(i * 1.257) * 9, 3.8, ink);
      } else if (id === 'arcade') {
        box(36, 31, 28, 13, '#50e9ee');
        r(40, 36, 9, 3, ink);
        r(43, 33, 3, 9, ink);
        disc(55, 39, 2.2, red);
        disc(60, 35, 2.2, gold);
      } else {
        for (let i = 0; i < 7; i++) {
          const a = i * 0.4 - 1.2;
          disc(50 + Math.sin(a) * 11, 44 - Math.cos(a) * 13, 4.5, i % 2 ? gold : '#ff659a');
        }
        disc(50, 44, 4, cream);
      }
      c.restore();
    }
    if (names[id]) banner(names[id], night ? '#922059' : ink, 61);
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
    for (const x of [10, 77]) {
      box(x, 92, 14, 6, '#ad6845');
      for (let j = 0; j < 7; j++) {
        const y = 92 + Math.cos(j * 2.7) * 1.5;
        disc(x + 2 * j, y, 2.4, j % 2 ? '#347142' : '#599443');
        disc(x + 2 * j, y - 1, 1, j % 3 === 0 ? cream : '#ff6071');
      }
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
    if (id === 'theatre' || id === 'hall' || id === 'police') {
      for (const x of [11, 80]) {
        box(x, 52, 9, 24, id === 'police' ? '#224299' : '#9e1d33');
        r(x - 1, 52, 11, 1, gold);
        r(x, 73, 9, 1, gold);
        disc(x + 4.5, 62, 2.7, gold);
        r(x + 4, 65, 1, 4, cream);
      }
    }
    if (id === 'hospital')
      for (const x of [9, 73]) {
        box(x, 66, 17, 9, cream);
        r(x + 6, 67, 4, 7, red);
        r(x + 3, 69, 10, 3, red);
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
  }
  c.restore();
}

import type { Department } from '../layout/departments';

// Coordinates are in the 96 × 58 station sheet. The moving highlight uses
// the same focal detail as the static art, including during reduced motion.
const accents: Record<Department, [number, number, string]> = {
  pavilion: [48, 4, '#86fff3'],
  picnic: [43, 17, '#ffb96f'],
  orchard: [47, 12, '#ffc1cd'],
  rescue: [47, 10, '#fff1c0'],
  pasture: [46, 48, '#ffe29a'],
  aviary: [24, 30, '#83ecff'],
  bleachers: [47, 31, '#fbebbb'],
  kiln: [48, 24, '#ffb450'],
  lanterns: [11, 15, '#ffab70'],
  gate: [46, 43, '#97eeff'],
  platform: [74, 20, '#65ecff'],
  bags: [49, 18, '#ffb591'],
  checkin: [11, 12, '#ffed86'],
  flight: [76, 16, '#7efcff'],
  guard: [46, 30, '#7ffbdb'],
  bunks: [35, 13, '#c6ebff'],
  beds: [49, 11, '#aaeeff'],
  suite: [48, 9, '#ffadcf'],
  supply: [23, 18, '#ffe197'],
  tools: [61, 16, '#59e8ff'],
  archive: [85, 9, '#ffea9b'],
  library: [47, 7, '#ffbe76'],
  vault: [46, 30, '#ffce57'],
  brief: [61, 19, '#ffec93'],
  data: [48, 19, '#7ffdff'],
  trade: [78, 14, '#5affce'],
  velvet: [48, 5, '#ffbdcf'],
  vanity: [48, 7, '#fffab7'],
  booth: [46, 41, '#ffbb86'],
  bar: [27, 19, '#ff838e'],
  stage: [49, 17, '#ffe8a6'],
  sound: [42, 23, '#8effef'],
  screen: [68, 16, '#ffd289'],
  tickets: [47, 6, '#ffe693'],
  office: [45, 21, '#8afaff'],
  garden: [40, 23, '#ffafcc'],
  camp: [76, 18, '#ffcb71'],
  water: [63, 24, '#adfaff'],
  surf: [48, 14, '#ffffff'],
  boats: [64, 21, '#acffff'],
  produce: [48, 8, '#fafc90'],
  dining: [24, 14, '#fff4bf'],
  bakery: [23, 13, '#ffb696'],
  clinic: [17, 18, '#7cfff4'],
  gallery: [46, 13, '#ffce82'],
  gems: [48, 15, '#adfaff'],
  shrine: [49, 6, '#ffbd61'],
  sport: [45, 13, '#91e5ff'],
  play: [48, 9, '#ff82c0'],
};

const gold = '#ffc771',
  gleam = '#fff0b5',
  bronze = '#995138',
  jade = '#47d3cf',
  indigo = '#241c41';
export function finishStation(c: CanvasRenderingContext2D, d: Department) {
  const r = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  const jewel = (x: number, y: number, color: string) => {
    r(x - 1, y - 3, 3, 7, bronze);
    r(x - 3, y - 1, 7, 3, bronze);
    r(x, y - 3, 1, 7, gold);
    r(x - 3, y, 7, 1, gold);
    r(x - 1, y - 1, 3, 3, color);
    r(x - 1, y - 1, 1, 1, '#fffbd9');
  };
  const rail = (x: number, y: number, w: number) => {
    r(x, y, w, 3, bronze);
    r(x, y, w, 1, gold);
    for (const u of [x + 1, x + w - 5]) {
      r(u, y - 1, 4, 3, gold);
      r(u + 1, y - 1, 2, 1, gleam);
    }
  };
  function silk(x: number, y: number, w: number) {
    for (let i = 0; i < w; i++) {
      const dy = Math.round(5 * Math.sin((Math.PI * i) / (w - 1)));
      r(x + i, y, 1, dy + 1, i % 4 === 0 ? '#752049' : '#c53c68');
      r(x + i, y + dy, 1, 1, gold);
    }
    r(x + w - 2, y + 2, 1, 6, gold);
    r(x + w - 3, y + 7, 3, 2, gleam);
  }
  function bloom(x: number, y: number) {
    r(x - 2, y - 1, 5, 3, '#da577c');
    r(x - 1, y - 2, 3, 5, '#ffb3cb');
    r(x - 2, y - 1, 2, 1, '#ffecdb');
    r(x, y, 1, 1, gleam);
  }
  // Shade the carved edges while preserving every opening and transparent pixel.
  c.save();
  c.globalCompositeOperation = 'source-atop';
  const wash = c.createLinearGradient(0, 0, 26, 58);
  wash.addColorStop(0, '#ffd7a540');
  wash.addColorStop(0.52, '#572a8008');
  wash.addColorStop(1, '#18083152');
  c.fillStyle = wash;
  c.fillRect(0, 0, 96, 58);
  c.restore();
  switch (d) {
    case 'pavilion':
      for (const x of [10, 78]) {
        r(x, 24, 7, 3, gold);
        r(x + 1, 28, 5, 14, '#80224a');
        r(x + 3, 28, 1, 19, gold);
      }
      rail(2, 23, 92);
      jewel(48, 4, jade);
      silk(24, 26, 23);
      silk(49, 26, 23);
      break;
    case 'picnic':
      rail(4, 40, 87);
      jewel(43, 17, '#e97754');
      for (const x of [13, 17, 74, 78]) bloom(x, 23 + (x % 3));
      break;
    case 'aviary':
    case 'orchard':
    case 'pasture':
      for (const x of [14, 44, 74])
        for (const [u, v] of [
          [-5, 10],
          [3, 7],
          [7, 15],
          [-1, 18],
        ]) {
          if (d === 'orchard') bloom(x + u, v);
          else {
            r(x + u, v, 3, 2, '#7fcb6d');
            r(x + u, v, 2, 1, '#eaf895');
          }
        }
      for (const x of [5, 47, 89]) jewel(x, 44, d === 'pasture' ? gold : jade);
      break;
    case 'rescue':
      rail(8, 7, 80);
      rail(8, 39, 80);
      for (const x of [20, 61]) {
        r(x, 18, 1, 12, ice);
        r(x + 2, 18, 2, 8, ice);
      }
      break;
    case 'lanterns':
      for (const x of [11, 84]) {
        rail(x - 9, 6, 18);
        r(x - 1, 23, 3, 12, gold);
        r(x, 28, 1, 10, '#ed5579');
      }
      break;
    case 'kiln':
      rail(4, 49, 88);
      jewel(48, 24, '#fff1ac');
      for (let j = 0; j < 20; j++) {
        const v = 22 + Math.round((j * j) / 48);
        for (const x of [48 - j, 48 + j]) r(x, v, 1, 2, gold);
      }
      break;
    case 'bleachers':
      for (const y of [15, 32, 49]) for (let x = 6; x < 90; x += 15) r(x, y, 8, 1, gold);
      break;
    case 'platform':
    case 'gate':
      rail(2, 43, 92);
      for (const x of [8, 81]) r(x, 5, 6, 2, gleam);
      jewel(48, 45, jade);
      break;
    case 'bags':
      for (const x of [4, 84]) r(x, 46, 8, 2, gold);
      rail(31, 49, 34);
      break;
    case 'flight':
    case 'checkin':
      rail(6, 5, 84);
      for (const x of [4, 88]) r(x, 9, 3, 20, bronze);
      break;
    case 'guard':
      rail(16, 36, 64);
      jewel(48, 45, '#63dbc8');
      break;
    case 'sport':
      for (let x = 4; x < 88; x += 18) {
        r(x, 10, 15, 2, gold);
        jewel(x + 8, 26, jade);
      }
      break;
    case 'suite':
    case 'beds':
    case 'bunks':
      for (const x of [4, 51]) {
        if (d === 'suite') {
          silk(x, 6, 21);
          silk(x + 20, 6, 20);
          rail(x, 5, 41);
          jewel(x + 20, 10, '#f574a5');
        }
        if (d === 'beds') {
          r(x + 26, 15, 2, 13, ice);
          r(x + 15, 35, 19, 1, ice);
        }
        for (const u of [x, x + 38]) {
          r(u, 7, 3, 3, gold);
          r(u, 48, 3, 3, bronze);
        }
      }
      break;
    case 'library':
    case 'archive':
    case 'supply':
    case 'tools':
    case 'vault':
      for (const x of [2, 48]) {
        rail(x, 6, 45);
        rail(x, 48, 45);
        for (const u of [x + 1, x + 42]) r(u, 10, 1, 38, gold);
        if (d === 'library') for (let u = x + 6; u < x + 41; u += 6) for (const y of [15, 35]) r(u, y, 2, 1, gleam);
        if (d === 'vault') jewel(x + 22, 29, '#fff2a1');
        if (d === 'tools') for (const u of [x + 7, x + 28]) r(u, 22, 10, 1, jade);
        if (d === 'archive') r(x + 9, 28, 28, 1, gold);
      }
      if (d === 'library') jewel(47, 7, '#da5082');
      break;
    case 'trade':
    case 'brief':
    case 'data':
      rail(4, 3, 88);
      for (const x of [5, 88]) r(x, 7, 2, 30, bronze);
      for (const x of [27, 55, 82]) r(x, 46, 3, 2, d === 'trade' ? jade : gold);
      if (d === 'trade')
        for (let x = 10; x < 86; x += 4) r(x, 26 - (x - 10) / 4 + Math.round(6 * Math.sin((x - 10) / 4)), 1, 11, ice);
      break;
    case 'stage':
    case 'shrine':
    case 'velvet':
    case 'screen':
      for (const x of [1, 24, 47, 70]) silk(x, 2, 24);
      rail(1, 1, 94);
      jewel(48, 5, d === 'shrine' ? gold : '#eb507a');
      rail(1, 49, 94);
      break;
    case 'vanity':
      for (const x of [16, 48, 80]) {
        jewel(x, 7, '#fc99c8');
        r(x - 5, 12, 1, 15, '#ffffff99');
      }
      break;
    case 'booth':
      for (let x = 4; x < 90; x += 18) jewel(x + 6, 25, '#fe818f');
      rail(30, 41, 36);
      break;
    case 'tickets':
    case 'office':
    case 'bar':
    case 'clinic':
    case 'dining':
    case 'bakery':
      for (const x of [3, 88]) {
        r(x, 38, 5, 15, bronze);
        r(x + 1, 39, 1, 12, gold);
      }
      rail(1, 36, 94);
      rail(1, 51, 94);
      if (d === 'bakery' || d === 'bar') for (const x of [4, 34, 64]) silk(x, 4, 29);
      if (d === 'tickets' || d === 'office')
        for (const x of [18, 47, 76]) jewel(x, 6, d === 'office' ? jade : '#ff8ead');
      if (d === 'dining') for (const x of [24, 72]) jewel(x, 13, gleam);
      break;
    case 'garden':
    case 'produce':
      for (const x of [3, 34, 65]) {
        rail(x, 39, 27);
        jewel(x + 13, 45, '#58cba5');
        if (d === 'garden') bloom(x + 12, 23);
      }
      break;
    case 'camp':
      rail(4, 39, 63);
      r(74, 13, 5, 10, gold);
      r(75, 14, 2, 8, gleam);
      break;
    case 'water':
      rail(4, 6, 88);
      rail(4, 46, 88);
      jewel(48, 49, jade);
      break;
    case 'boats':
      for (const x of [16, 45, 73]) r(x, 13, 1, 17, gleam);
      rail(4, 49, 87);
      break;
    case 'surf':
      rail(3, 47, 89);
      for (const x of [11, 29, 47, 65, 83]) jewel(x, 47, '#59deb9');
      break;
    case 'play':
      for (const x of [4, 34, 64]) rail(x, 7, 25);
      break;
    case 'sound':
      rail(5, 6, 80);
      for (const x of [6, 85]) r(x, 36, 3, 14, bronze);
      break;
    case 'gallery':
    case 'gems':
      for (const x of [3, 34, 65]) {
        rail(x, 42, 26);
        jewel(x + 13, 47, d === 'gems' ? jade : gold);
      }
      break;
  }
}
const ice = '#98edff';

// A short four-point reflection travels across the local material, followed
// by a slower, dimmer response. Phase offsets avoid synchronized flashing.
export function stationLight(c: CanvasRenderingContext2D, d: Department, x: number, y: number, t: number) {
  const focus = accents[d];
  if (!focus || !t) return;
  const [u, v, color] = focus;
  const phase = (t * 0.37 + u * 0.013 + v * 0.031) % 1;
  if (phase > 0.45) return;
  const power = Math.sin((Math.PI * phase) / 0.45) ** 2;
  const n = Math.round(power * 4);
  if (!n) return;
  const alpha = c.globalAlpha;
  c.globalAlpha = alpha * power * 0.28;
  c.fillStyle = color;
  c.fillRect(x + u - n, y + v - n, 2 * n + 1, 2 * n + 1);
  c.globalAlpha = alpha * power;
  c.fillStyle = '#fffee2';
  c.fillRect(x + u - n, y + v, 2 * n + 1, 1);
  c.fillRect(x + u, y + v - n, 1, 2 * n + 1);
  c.globalAlpha = alpha;
}

import { skyLight } from '../../world/render/skyLight';
import { currentWeather } from '../../world/climate';
import { paintCyclist, type Cyclist } from './cycling';
import { fleetDimensions } from '../../art/town/cityScale';
import { lamp } from './lamplight';
import { hillEast,hillLip } from './hillPlan';
import { cityWidth, roadLip } from './geography';
type C = CanvasRenderingContext2D;
type Point = [number, number];
const paints = ['#ffc542', '#58bfc2', '#ec5949', '#dce9ff', '#a185db', '#418ecc', '#db3738', '#599866', '#ff884a', '#303549', '#f4f6ef'];
const ink = '#162036',
  chrome = '#d6e5f1';
const bearings = 16;
export const fleetArt = { models: paints.length, headings: bearings * 4 } as const;
const sprites = new Map<number, { sprite: HTMLCanvasElement; hubs: Point[]; lamps: Point[][] }>();

// Compare actual lane headings across the angle seam. Positive is a right
// turn in screen coordinates. Flash on the simulation clock, even at rest.
export function turnSignal(angle: number, ahead: number, seconds: number) {
  const turn = Math.sin(ahead - angle);
  return Math.abs(turn) > 0.22 && seconds % 0.8 < 0.4 ? Math.sign(turn) : 0;
}

// Project longitudinal, transverse and height coordinates separately. A turning
// vehicle keeps its roof above the tyres even as it crosses a diagonal lane.
function render(k: number, step: number, brake: boolean, city: boolean) {
  const sprite = document.createElement('canvas');
  sprite.width = 156;
  sprite.height = 174;
  const c = sprite.getContext('2d')!;
  c.translate(78, 100);
  const theta = (step * Math.PI) / (2 * bearings);
  const dx = Math.cos(theta),
    dy = Math.sin(theta);
  const p = (x: number, y: number, z: number): Point => [
    x * dx - y * dy,
    (x * dy + y * dx) * 0.86 - z * 0.68,
  ];
  function poly(color: string, points: Point[], stroke = '') {
    c.beginPath();
    points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.closePath();
    c.fillStyle = color;
    c.fill();
    if (stroke) {
      c.lineJoin = 'round';
      c.strokeStyle = stroke;
      c.lineWidth = 1.4;
      c.stroke();
    }
  }
  function top(x: number, end: number, y: number, far: number, z: number, color: string) {
    poly(color, [p(x, y, z), p(end, y, z), p(end, far, z), p(x, far, z)]);
  }
  const hubs: Point[] = [];
  if (k === 8) {
    // Motorcycle. Keep the tyres vertical and the rider seated through turns.
    const beam = (a: Point, b: Point, width: number, color: string) => {
      c.beginPath();
      c.moveTo(...a);
      c.lineTo(...b);
      c.lineCap = 'round';
      c.lineWidth = width;
      c.strokeStyle = color;
      c.stroke();
    };
    c.beginPath();
    c.ellipse(...p(0, 0, 0), 29, 8, theta, 0, Math.PI * 2);
    c.fillStyle = '#10163277';
    c.fill();
    for (const x of [-19, 19]) {
      const centre = p(x, 0, 9);
      for (const [radius, color] of [[10, ink], [7, chrome], [5, '#394765']] as const) {
        c.beginPath();
        c.ellipse(...centre, Math.max(2, dx * radius), radius * 0.86, theta, 0, Math.PI * 2);
        c.fillStyle = color;
        c.fill();
      }
      if (dx > 0.45) hubs.push(centre);
      beam(centre, p(x * 0.66, 0, 22), 4, ink);
    }
    // Tank, tail fairing and forks share the same vanishing direction as the tyres.
    for (const y of [-5,5]) {
      beam(p(-19,y,10),p(4,y,12),4,ink);
      beam(p(-19,y,11),p(-5,y,13),2,chrome);
      beam(p(19,y,9),p(12,y,31),4,ink);
      beam(p(19,y,10),p(12,y,30),1.9,'#ffb537');
    }
    beam(p(-23,0,22),p(11,0,20),13,ink);
    beam(p(-23,0,23),p(-9,0,20),9,'#c32244');
    beam(p(-21,0,25),p(-9,0,24),3,'#ff8953');
    beam(p(-12,0,23),p(2,0,21),8,'#2c3243');
    beam(p(2,0,23),p(9,0,27),13,'#c3243b');
    beam(p(2,0,27),p(9,0,30),7,'#ff6032');
    beam(p(4,0,30),p(9,0,32),2,'#fff6bb');
    beam(p(13,-10,30),p(13,10,30),3,ink);
    beam(p(-6,0,23),p(1,0,41),17,ink);
    beam(p(-6,0,24),p(1,0,40),14,'#14617a');
    beam(p(-8,-5,35),p(-8,5,35),2,'#7bf8ef');
    for (const side of [-1,1]) {
      const y=side*7;
      beam(p(-6,y,21),p(3,y,18),7,ink);
      beam(p(3,y,18),p(-1,y,9),5,'#3c4f6b');
      beam(p(-2,y,9),p(2,y,9),4,ink);
      beam(p(1,y,39),p(6,y,31),6,'#228e9a');
      beam(p(6,y,31),p(12,y,30),5,'#56cac5');
      beam(p(12,y,30),p(14,y,30),4,ink);
      beam(p(13,y,31),p(14,side*11,39),1.6,ink);
      beam(p(14,side*11,39),p(15,side*11,40),3,chrome);
    }
    beam(p(2,0,48),p(4,0,50),18,ink);
    beam(p(2,0,49),p(4,0,51),15,'#edecda');
    beam(p(1,-5,54),p(1,5,54),3,'#ff512d');
    beam(p(9,-5,49),p(9,5,49),7,ink);
    beam(p(10,-4,51),p(10,4,51),2,'#86e7fc');
    // Rear courier pannier with reflective binding.
    beam(p(-22,0,29),p(-17,0,29),13,ink);
    beam(p(-22,0,30),p(-17,0,30),10,'#da552b');
    beam(p(-24,0,32),p(-15,0,32),2,'#ffe599');
    if(step>=0) {
      beam(p(17,0,23),p(17,0,25),9,ink);
      beam(p(18,-2,24),p(18,2,24),5,'#fffbd1');
    }
    if(step<=0) beam(p(-24,-2,23),p(-24,2,23),4,brake?'#ffcd79':'#ff343c');
    const lamps = [-6, 6].map(y => [p(-21, y, 19), p(15, y, 23)]);
    return { sprite, hubs, lamps };
  }
  const pickup = k === 7,
    limo = k === 9,
    bus = k === 5,
    medical = k === 10,
    van = k === 3 || k === 6 || medical,
    taxi = k === 0;
  // Keep the smaller parked and service vehicles aligned to their own bays.
  const dimensions = vehicleFootprint(k, city);
  const scale = city ? modelScale(k) : .25;
  const a = dimensions.length / (2 * scale);
  const b = dimensions.width / (2 * scale);
  const body = paints[k];
  const front = step > 0;
  const e = front ? 1 : -1;
  const height = (bus ? 37 : van ? 34 : k === 2 ? 28 : 25) + (city ? (bus ? 16 : 12) : 0);
  const rear = pickup ? -6 : limo ? 7 - a : bus || van ? 2 - a : k === 2 || k === 4 ? 5 - a : 12 - a;
  const nose = bus ? a - 1 : a - 11;
  const roofStart = rear + (van || bus ? 0 : pickup ? 6 : 12);
  const roofEnd = nose - (bus ? 1 : van ? 5 : pickup ? 10 : 16);
  function side(x: number, end: number, z: number, high: number, color: string) {
    poly(color, [p(x, b, z), p(end, b, z), p(end, b, high), p(x, b, high)]);
  }
  function face(y: number, far: number, z: number, high: number, color: string) {
    poly(color, [p(e * a, y, z), p(e * a, far, z), p(e * a, far, high), p(e * a, y, high)]);
  }
  top(-a + 1, a + 2, -b + 2, b + 3, 0, '#0e122955');
  top(4 - a, a - 2, 1 - b, b, 0, '#12162e99');
  for (const x of [11 - a, a - 11]) top(x - 5, x + 5, -b, b, 1, ink);
  const rim = (z: number) => [
    p(-a, -b + 4, z),
    p(4 - a, -b, z),
    p(a - 4, -b, z),
    p(a, 4 - b, z),
    p(a, b - 4, z),
    p(a - 4, b, z),
    p(4 - a, b, z),
    p(-a, b - 4, z),
  ];
  const bottom = rim(3),
    belt = rim(14);
  for (const i of front ? [2, 3, 4, 5] : [7, 6, 5, 4]) {
    const j = (i + 1) % 8;
    const points = [bottom[i], bottom[j], belt[j], belt[i]];
    poly(body, points, ink);
    poly(i === 5 ? '#18254333' : '#18254355', points);
  }
  poly(body, belt, ink);
  side(4 - a, a - 4, 12, 14, '#ffffffaa');
  side(4 - a, a - 4, 3, 5, ink);
  face(4 - b, b - 4, 3, 5, chrome);
  face(-7, 7, 6, 12, ink);
  face(-4, 4, 6, 9, chrome);
  for (const s of [-1, 1]) {
    face(s * 7, s * (b - 3), 8, 13, front ? '#fffbd1' : brake ? '#ff6953' : '#ca2439');
    top(a - 9, a - 3, s * (b - 5), s * (b - 7), 14, '#ffffff88');
  }
  side(a - 8, a - 4, 8, 12, '#fff3b7');
  side(4 - a, 8 - a, 8, 13, brake ? '#ff7b55' : '#c32244');
  // Recessed grille, hood ridges and painted shoulders follow the same
  // projected axes as the wraparound glass, including on diagonal turns.
  face(-5, 5, 6, 8, '#d6dbe7');
  if (front) {
    face(-7, 7, 9, 12, '#11192b');
    face(-6, 6, 10, 11, '#8eacc9');
    face(-1.5, 1.5, 10, 13, '#faf2ce');
  }
  for (const sign of [-1, 1]) {
    const y = sign * (b - 7);
    if (!bus) {
      poly('#ffffff66', [p(nose, y, 14), p(a-3, y*.7, 14), p(nose, y+sign*2, 14)]);
      top(a-7, a-3, y, y+sign*3, 14, '#fffada');
    }
    face(sign*8, sign*(b-4), 11, 13, front ? '#fffdee' : '#ff8164');
  }
  side(4-a, a-4, 5, 8, '#19244155');
  side(10-a, a-10, 8, 9, '#fff9ea99');
  const lamps = [-1, 1].map(s => [p(e * (a - 2), s * (b - 3), 13)]);
  if (pickup) {
    top(4 - a, rear, 3 - b, b - 3, 14, ink);
    for (let y = 6 - b; y < b - 4; y += 5) top(6 - a, rear - 2, y, y + 2, 14, '#546676');
    side(5 - a, rear, 12, 14, chrome);
  }
  const r = b - 3;
  // The far windscreen remains visible from above when the slope is
  // longer than the projected cabin height.
  const hidden = front ? rear : nose;
  const farRoof = front ? roofStart : roofEnd;
  if (Math.abs(hidden - farRoof) * Math.abs(dy) * 0.86 > (height - 14) * 0.68) {
    poly(
      '#385478',
      [p(hidden, -b, 14), p(hidden, b, 14), p(farRoof, r, height), p(farRoof, -r, height)],
      ink,
    );
    poly('#7197b5', [
      p(hidden, -r, 14),
      p(hidden, -r + 6, 14),
      p(farRoof, 2, height),
      p(farRoof, -3, height),
    ]);
  }
  poly('#284364', [p(rear, b, 14), p(nose, b, 14), p(roofEnd, r, height), p(roofStart, r, height)], ink);
  const end = front ? nose : rear;
  const slope = front ? roofEnd : roofStart;
  poly('#33547a', [p(end, -b, 14), p(end, b, 14), p(slope, r, height), p(slope, -r, height)], ink);
  poly('#8dc5db', [p(end, -r + 1, 15), p(end, -r + 6, 15), p(slope, 0, height), p(slope, -r + 7, height)]);
  poly('#ffffff66', [
    p(roofStart, r, height - 2),
    p(roofEnd, r, height - 2),
    p(roofEnd, r, height - 5),
    p(roofStart, r, height - 5),
  ]);
  for (let x = roofStart + 9; x < roofEnd - 3; x += bus ? 13 : 16) {
    poly(ink, [p(x, b, 14), p(x + 2, b, 14), p(x + 2, r, height), p(x, r, height)]);
    side(x - 6, x - 2, 10, 12, chrome);
  }
  if (!bus) {
    // A-pillars, mirror glass and a dark rubber sill.
    poly(body, [p(nose-2,b,14), p(nose,b,14), p(roofEnd,r,height), p(roofEnd-2,r,height)]);
    side(rear+2,nose,14,16,ink);
    side(nose-8,nose-2,15,20,ink);
    side(nose-7,nose-2,17,20,chrome);
    const start = van ? 8 : roofStart;
    for (const x of [start, (start + roofEnd) / 2, roofEnd]) {
      if ((van || pickup) && x !== start && x !== roofEnd) continue;
      side(x, x + 1.5, 5, 14, '#17243eaa');
      if (x !== roofEnd) side(x + 2, x + 7, 10, 12, chrome);
    }
    if (limo) {
      side(roofStart, roofEnd, 15, height - 2, '#141933');
      side(4 - a, a - 4, 5, 7, chrome);
    }
  }
  if (bus) {
    side(4 - a, a - 4, 6, 10, '#ffc347');
    side(a - 22, a - 10, 4, 13, ink);
  }
  if (van && !front) {
    poly(body, [p(rear, -b, 14), p(rear, b, 14), p(roofStart, r, height), p(roofStart, -r, height)], ink);
    poly('#737e92', [p(rear, -1, 14), p(rear, 1, 14), p(rear, 1, height), p(rear, -1, height)]);
  }
  if (van) {
    side(3 - a, 7, 5, height, body);
    side(3 - a, 7, 9, 13, medical ? '#d83d48' : k === 6 ? chrome : '#337acc');
    if (medical) {
      side(-23, -17, 15, 31, '#16887e');
      side(-28, -12, 20, 26, '#16887e');
    } else if (k !== 6) poly('#518cc7', [p(-31, b, 25), p(-9, b, 25), p(-20, b, 16)]);
  }
  const bevel = bus || van ? 1 : 4;
  poly(body,[
    p(roofStart,-r+bevel,height),p(roofStart+bevel,-r,height),
    p(roofEnd-bevel,-r,height),p(roofEnd,-r+bevel,height),
    p(roofEnd,r-bevel,height),p(roofEnd-bevel,r,height),
    p(roofStart+bevel,r,height),p(roofStart,r-bevel,height)
  ],ink);
  if(!bus&&!van){
    for(const sign of [-1,1]){
      poly('#ffffff85',[p(nose,sign*10,14),p(nose,sign*13,14),p(a-2,sign*8,14)]);
      top(nose-4,nose,sign*(b-1),sign*(b+3),17,ink);
      top(nose-3,nose,sign*b,sign*(b+2),18,body);
    }
  }
  poly('#d4f5ff36',[p(roofStart+1,-r,height),p(roofStart+(roofEnd-roofStart)*.55,-r,height),
    p(roofStart+(roofEnd-roofStart)*.32,r,height),p(roofStart+1,r,height)]);
  top(roofStart + 1, roofEnd - 1, 1 - r, 3 - r, height, '#ffffffca');
  top(roofStart + 2, roofEnd - 1, r - 3, r, height, '#26345344');
  if (taxi) {
    top(-7, 4, -8, 8, height + 1, ink);
    top(-6, 3, -7, 7, height + 4, '#fff5b4');
    for (let i = -9; i < 9; i += 4) side(i, i + 2, 7, 10, ink);
  } else if (k === 6) {
    for (let i = -38; i < 2; i += 10) side(i, i + 8, 15, 30, '#afc4ce');
    top(-40, 16, -10, 10, height + 1, ink);
    for (const i of [-9, 7]) top(-40, 16, i, i + 2, height + 2, chrome);
    for (let i = -39; i <= 14; i += 6) top(i, i + 2, -8, 8, height + 2, chrome);
    top(18, 25, -12, 12, height + 1, ink);
    top(19, 24, -11, -1, height + 2, '#44dcff');
    top(19, 24, 1, 11, height + 2, '#ffb926');
  } else if (medical) {
    top(-23, -17, -10, 10, height + 1, '#16887e');
    top(-30, -10, -3, 3, height + 1, '#16887e');
    top(15, 23, -12, 12, height + 1, ink);
    top(16, 22, -11, -1, height + 2, '#34b8e3');
    top(16, 22, 1, 11, height + 2, '#ff7042');
  } else if (bus || van) {
    for (const x of bus ? [-32, 14] : [-35]) {
      top(x, x + 18, -8, 8, height + 1, chrome);
      for (let j = 2; j < 16; j += 3) top(x + j, x + j + 1, -6, 6, height + 1, '#768ba9');
    }
  } else if (k === 4 || k === 2 || limo) {
    top(roofStart+4,roofEnd-4,-10,10,height,ink);
    top(roofStart+6,roofEnd-6,-9,9,height,'#355678');
    poly('#7ba9be',[p(-4,-9,height),p(5,-9,height),p(-4,9,height),p(-11,9,height)]);
    if (k === 2) for (const sign of [-1,1]) {
      top(roofStart+2,roofEnd-2,sign*11,sign*14,height+2,ink);
      top(roofStart+4,roofEnd-4,sign*11,sign*12,height+3,chrome);
    }
  } else {
    for (const sign of [-1,1]) top(roofStart+3,roofEnd-3,sign*(r-5),sign*(r-4),height,'#ffffff66');
  }
  // Place livery in vehicle coordinates so it follows the cabin through turns.
  const mid = (roofStart + roofEnd) / 2;
  if (taxi) {
    for (let i = 0; i < 10; i++) {
      const x = i * 3 - 15;
      side(x, x + 3, 5, 11, '#fff0bd');
      side(x, x + 3, 5 + i % 2 * 3, 8 + i % 2 * 3, ink);
    }
    top(-5, 2, -5, 5, height + 4, '#ff9622');
  } else if (k === 1) {
    // Pearl two-tone coupe, split skylight.
    top(roofStart+2, roofEnd-2, -r+2, r-2, height, '#fff5db');
    top(roofStart+4, mid-1, -8, 8, height, '#23415a');
    top(mid+1, roofEnd-4, -8, 8, height, '#437491');
    side(rear, nose, 6, 8, '#d6ffec');
  } else if (k === 2) {
    for (const y of [-6, 3]) top(nose+1, a-3, y, y+3, 14, '#ffebc5');
    side(12-a, a-12, 5, 8, '#992e37');
  } else if (k === 3) {
    side(-33, -10, 16, 29, '#295587');
    for (let i = 0; i < 3; i++) side(-30+i*6, -26+i*6, 18, 21+i*3, '#92f0e2');
    top(-10, 6, -8, 8, height+1, '#285580');
    top(-8, 4, -2, 2, height+1, '#9ff2e1');
  } else if (k === 4) {
    top(roofStart+1, roofStart+4, -r, r, height+1, '#f5cbef');
    side(-8, 8, 6, 9, '#542d79');
  } else if (bus) {
    top(-10, 10, -11, 11, height+1, ink);
    for (const i of [-8, 1]) top(i, i+7, -9, 9, height+1, '#669db6');
    for (const i of [-40, 30]) {
      side(i, i+10, 5, 14, ink);
      side(i+1, i+9, 6, 8, '#ffd870');
    }
  } else if (k === 6) {
    for (let i = -36; i < 0; i += 10) {
      side(i, i+4, 20, 22, ink);
      side(i, i+4, 22, 23, chrome);
    }
  } else if (pickup) {
    for (const y of [-9, 5]) {
      top(8-a, rear-3, y, y+4, 15, '#bd783e');
      top(9-a, rear-4, y, y+1, 15, '#ffd697');
    }
    top(16-a, 19-a, -10, 10, 16, ink);
  } else if (limo) {
    top(mid-1, mid+1, -10, 10, height, chrome);
    side(rear, nose, 10, 11, '#ffdc9b');
  } else if (medical) {
    side(-30, -10, 21, 27, '#16887e');
    side(-23, -17, 15, 33, '#16887e');
  }
  for (const x of [11 - a, a - 11]) {
    const [u, v] = p(x, b, 6);
    if (dx > 0.55) hubs.push([u, v]);
    for (const [size, col] of [
      [7, ink],
      [4.5, chrome],
      [2.5, '#4e617b'],
    ] as const) {
      c.beginPath();
      c.ellipse(u, v, size * dx, size * 0.86, theta, 0, Math.PI * 2);
      c.fillStyle = col;
      c.fill();
    }
  }
  return { sprite, hubs, lamps };
}

function modelScale(model: number) {
  return model === 5 ? .32 : model === 8 ? .36 : model === 9 ? .31 : .29;
}

// Sprite caching snaps the bearing before mirroring. Use the same axis
// for tyre shadows, waterline and beams, especially on tight curves.
function spriteStep(angle:number){
  return Math.round(Math.asin(Math.sin(angle)) * ((2 * bearings) / Math.PI));
}
export function vehicleBearing(angle:number){
  const theta=spriteStep(angle)*Math.PI/(2*bearings);
  return Math.cos(angle)<0?Math.PI-theta:theta;
}

export function roadVehicle(c: C, k: number, angle: number, phase: number, braking: boolean, city = false, signal = 0, seats = 0) {
  const step = spriteStep(angle);
  const key = (k * 4 + Number(city) * 2 + Number(braking)) * (2 * bearings + 1) + step + bearings;
  let sprite = sprites.get(key);
  if (!sprite) {
    sprite = render(k, step, braking, city);
    sprites.set(key, sprite);
  }
  c.save();
  const scale = city ? modelScale(k) : .25;
  c.scale(Math.cos(angle) < 0 ? -scale : scale, scale);
  c.drawImage(sprite.sprite, -78, -100);
  if (seats && Math.abs(step) < bearings * .72) {
    // Draw occupants in the side panes without caching a sprite for every manifest.
    const theta = step * Math.PI / (2 * bearings);
    for (let seat = 0; seat < 4; seat++) {
      if (!(seats & (1 << seat))) continue;
      const along = -37 + seat * 13;
      const x = along * Math.cos(theta) - 19 * Math.sin(theta);
      const y = (along * Math.sin(theta) + 19 * Math.cos(theta)) * .86 - 21;
      c.fillStyle = '#172d48';
      c.fillRect(x - 4, y - 6, 8, 9);
      c.fillStyle = '#ffcb91';
      c.fillRect(x - 2, y - 3, 5, 5);
      c.fillStyle = ['#ffc347', '#5be2d3', '#f28186', '#b69bfe'][seat];
      c.fillRect(x - 4, y + 3, 8, 5);
    }
  }
  if (signal) {
    const near = signal * Math.cos(angle) > 0;
    c.fillStyle = '#ffae16';
    for (const [x, y] of sprite.lamps[Number(near)]) c.fillRect(x - 3, y - 3, 6, 6);
  }
  c.fillStyle = '#f8feff';
  for (const [x, y] of sprite.hubs)
    c.fillRect(x + Math.cos(phase) * 1.7 - 1, y + Math.sin(phase) * 1.7 - 1, 2, 2);
  c.restore();
}

export function sideCar(c: C, k: number, left: boolean, phase: number, braking: boolean, city = false) {
  roadVehicle(c, k, left ? Math.PI : 0, phase, braking, city);
}

// World coordinates at the tyres. Both transport services and street cars
// join the same depth pass as pedestrians, trees and station shelters.
export type StreetVehicle = {
  x: number;
  y: number;
  angle: number;
  model: number;
  braking: boolean;
  index: number;
  stationHold?: boolean;
  parked?:boolean;
  scale?:number;
  bus?: { line: number; seats: number; countOnboard: number; stop: string };
  north?: boolean;
  signal?: number;
  distance?: number;
};

type View = { left: number; top: number; right: number; bottom: number; lit?:boolean; wet?:boolean };

type Rider = {x:number; y:number; cyclist:Cyclist};
export function streetTraffic(cars:StreetVehicle[], scheduled:StreetVehicle[], view?:View): StreetVehicle[];
export function streetTraffic(cars:StreetVehicle[], scheduled:StreetVehicle[], view:View|undefined, cyclists:Cyclist[]|undefined): (StreetVehicle|Rider)[];
export function streetTraffic(cars: StreetVehicle[], scheduled: StreetVehicle[], view?: View, cyclists?: Cyclist[]) {
  // At maximum scale the 156×174 sprite extends 57 units sideways,
  // 72 above and 54 below its anchor. Leave room for subpixel filtering.
  // Never cull the simulation or the fleet published to venue windows.
  const fleet: (StreetVehicle|Rider)[] = cars.concat(scheduled);
  for(const cyclist of cyclists ?? []) fleet.push({x:cyclist.x,y:cyclist.y,cyclist});
  const visible = view ? fleet.filter(v => {
    const beam=view.lit && !('cyclist' in v) && !v.parked;
    const horizontal=beam?94:58;
    const south=beam?82:view.wet?76:55;
    return v.x+horizontal>=view.left && v.x-horizontal<=view.right &&
      v.y+south>=view.top && v.y-(beam?82:75)<=view.bottom;
  }) : fleet;
  return visible.sort((a, b) => a.y - b.y);
}

let beam: HTMLCanvasElement | undefined;
function headlights(c: C) {
  if (!beam) {
    beam=document.createElement('canvas');
    beam.width=96;
    beam.height=64;
    const g=beam.getContext('2d')!;
    const light=g.createLinearGradient(0,0,96,0);
    light.addColorStop(0,'#fffae5c4');
    light.addColorStop(.38,'#ffe9b657');
    light.addColorStop(1,'#c7eaff00');
    g.fillStyle=light;
    g.beginPath();
    g.moveTo(0,28);g.lineTo(96,0);g.lineTo(96,64);g.lineTo(0,36);g.fill();
  }
  c.drawImage(beam,0,-8,24,16);
}

export function fleetLight(hour:number,wet=currentWeather()==='rain'){
  const {progress,power}=skyLight(hour);
  return {dx:6*Math.cos(progress*Math.PI),power,wet};
}

export function paintVehicle(c: C, v: StreetVehicle|Rider, night=0, light?:ReturnType<typeof fleetLight>) {
  if ("cyclist" in v) return paintCyclist(c,v.cyclist,night,light);
  c.save();
  if (v.north) {
    c.beginPath();
    c.rect(-200,-800,2*hillEast+200,800+2*hillLip);
    c.rect(roadLip * 2, -24, (cityWidth - roadLip * 2) * 2, 424);
    c.clip();
  }
  c.translate(v.x, v.y);
  const scale=2*(v.scale??1);
  c.scale(scale,scale);
  paintBody(c,v,(v.distance ?? v.index)/2,night,light,true);
  c.restore();
}

export function vehicleFootprint(model:number, city:boolean) {
  if (city) return fleetDimensions(model);
  const van = model === 3 || model === 6 || model === 10;
  return {
    length: (model === 5 || model === 9 ? 55 : van ? 48 : model === 4 ? 33 : 39) / 2,
    width: (model === 5 ? 18 : van ? 17 : 16) / 2,
  };
}

type Body = Pick<StreetVehicle, 'angle'|'model'|'braking'|'parked'|'signal'|'bus'>;
type Lighting = ReturnType<typeof fleetLight>;

function paintBody(c:C,v:Body,phase:number,night:number,light:Lighting|undefined,city:boolean) {
  const angle=vehicleBearing(v.angle);
  const vehicle=vehicleFootprint(v.model,city);
  const reach=vehicle.length/2,beam=vehicle.width/2;
  c.save();
  const power=light?.power??1-night;
  c.translate((light?.dx??2)*power,1+power);
  c.scale(1,.86);c.rotate(angle);
  c.fillStyle='#111730';
  c.globalAlpha*=.19+.26*power;
  c.beginPath();c.roundRect(-reach-1,-beam-1,2*reach+2,2*beam+2,3);c.fill();
  c.restore();
  if(light?.wet){
    c.save();
    const depth=.86*(Math.abs(Math.sin(angle))*reach+Math.abs(Math.cos(angle))*beam);
    // Anchor the inverted body at the nearest tyre. Compress the image
    // inside parking bays so the reflection stops before the next aisle.
    const stretch=!city || v.parked ? .19 : .35;
    c.translate(0,depth*(1+stretch));c.scale(1,-stretch);c.globalAlpha*=.23;
    roadVehicle(c,v.model,v.angle,phase,v.braking,city,v.signal,v.bus?.seats);
    c.restore();
  }
  if(!v.parked&&night>.02){
    c.save();
    c.scale(1,.86);
    c.rotate(angle);

    c.translate(reach-1,0);
    c.globalCompositeOperation='screen';
    c.globalAlpha*=night;
    for(const side of [-1,1]){
      c.save();
      c.translate(0,side * vehicle.width * .34);
      c.save();
      if (!city) c.scale(.55,.65);
      headlights(c);
      c.restore();
      c.fillStyle='#fff7bd70';c.fillRect(1,-.6,light?.wet?14:5,1.2);
      c.fillStyle=v.braking?'#ff3e47bd':'#f53a5040';
      c.fillRect(-2*reach-5,-.75,6,1.5);
      lamp(c,0,0,7,1,'ice');
      lamp(c,-2*reach+2,0,v.braking?9:5,v.braking?1:.76,'rose');
      c.restore();
    }
    c.restore();
  }
  roadVehicle(c, v.model, v.angle, phase, v.braking, city, v.signal, v.bus?.seats);
}

// Project both halves of the roof bar in the cached sprite's pre-mirror space.
export function serviceBeacon(model:number, angle:number, side:number) {
  const theta = spriteStep(angle) * Math.PI / (2 * bearings);
  const along = model === 6 ? 21.5 : 19;
  const across = 6 * side;
  return {
    x: (along*Math.cos(theta) - across*Math.sin(theta)) * (Math.cos(angle)<0 ? -.25 : .25),
    y: ((along*Math.sin(theta) + across*Math.cos(theta))*.86 - 36*.68)*.25,
  };
}

export function serviceVehicle(c:C, v:Body, phase:number, t:number, night:number, light?:Lighting) {
  paintBody(c,v,phase,night,light,false);
  if (v.parked || (v.model !== 6 && v.model !== 10)) return;
  const side = Math.sin(t*17)>0 ? 1 : -1;
  const {x,y} = serviceBeacon(v.model,v.angle,side);
  const hue = side<0 ? 'ice' : v.model===6 ? 'amber' : 'rose';
  c.save();
  c.globalCompositeOperation='screen';
  lamp(c,x,y,5+night*4,.55+night*.45,hue);
  c.fillStyle=side<0?'#abfaff':v.model===6?'#ffcf55':'#ff7167';
  c.fillRect(x-1,y-.65,2,1.3);
  if (light?.wet) {
    const roadY = y + 36*.68*.25 + 4;
    c.globalAlpha *= .27+.45*night;
    for (let i=0;i<4;i++) {
      c.fillRect(x-2+i*.4,roadY+i*1.3,4-i,.7);
      c.globalAlpha *= .74;
    }
  }
  c.restore();
}

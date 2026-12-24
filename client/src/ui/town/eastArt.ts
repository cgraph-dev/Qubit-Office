import { entranceSteps } from '../../art/town/forecourt';
import { soffit } from '../../art/town/facadeLights';
import { districtStyle, finishes } from '../../world/layout/roomStyle';
import {pot} from './roomPlants';
import {bed} from '../../art/town/horticulture';
import { furnish } from './courtyardFurniture';
import {lotFloor,groundFinish} from '../../art/town/surfaces';
import { streetDoor } from './automaticDoor';
import { coconut } from './palm';
import { crown, gable, ledge, returns } from '../../art/town/roofForms';
import { paradeDisplay } from './harborFleet';
import { standApproaches } from '../../art/town/flight';
import { lamp } from './lamplight';
import { signFace } from './signage';
import { beginWindows, paintWindows, type WindowVisit } from './windows';
import { windowBay } from './materials';
import { eastLots, yardCart } from './eastLots';

// Orthographic street elevations. Each facade owns its roof plane and threshold.
// Keep moving parts separate so the masonry is rasterized only once.
type C = CanvasRenderingContext2D;
const walls = new Map<string, HTMLCanvasElement>();
const ink = '#30293c';
const ivory = '#fff1cb';

function brushes(c: C) {
  function box(x: number, y: number, w: number, h: number, color: string | CanvasGradient) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function panel(x: number, y: number, w: number, h: number, color: string, edge = ink) {
    box(x, y, w, h, edge);
    box(x + 1, y + 1, w - 2, h - 2, color);
  }
  function shape(color: string, ...points: number[]) {
    c.beginPath();
    for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
    c.closePath();
    c.fillStyle = color;
    c.fill();
  }
  function sign(x: number, y: number, label: string, size: number, color = ivory) {
    c.fillStyle = color;
    c.textAlign = 'center';
    c.save();
    c.font = signFace;
    c.translate(x, y);
    const scale = Math.min(size / 64, size * 2.15 / c.measureText(label).width);
    c.scale(scale, scale);
    c.fillText(label, 0, 0);
    c.restore();
  }
  function roof(x: number, y: number, w: number, h: number, color: string) {
    shape(ink, x, y + h, x + 6, y, x + w - 6, y, x + w, y + h);
    shape(color, x + 2, y + h - 1, x + 7, y + 1, x + w - 7, y + 1, x + w - 2, y + h - 1);
    for (let j = 4; j < h - 1; j += 3) {
      const inset = 7 - (j * 5) / h;
      box(x + inset, y + j, w - 2 * inset, 0.7, '#18273c77');
      box(x + inset, y + j + 0.7, w - 2 * inset, 0.45, '#fff8cd66');
    }
    box(x + 7, y + 1, w - 14, 1, '#ffffff77');
    panel(x, y + h - 1, w, 5, color);
    soffit(c,x+1,y+h+1,w-2);
    const run = Math.min(w * .3, h + 4);
    for (const d of [-1, 1]) {
      const a = d < 0 ? x : x+w;
      const b = a - d * 7, toe = a - d * run;
      shape(d < 0 ? '#fdd18d55' : '#18163288', a-d*2,y+h-1,b,y+1,toe,y+h-1);
      shape('#fbe6b2aa', b,y+1,b+1,y+1,toe+1,y+h-1,toe,y+h-1);
    }
    box(x + 1, y + h, w - 2, 1, '#ffffff99');
    shape('#fff2c342', x + 2, y + h - 1, x + 7, y + 1, x + 11, y + 1, x + 7, y + h - 1);
    shape('#25182c66', x + w - 7, y + 1, x + w - 2, y + h - 1, x + w - 9, y + h - 1, x + w - 12, y + 1);
    for (let i = 12; i < w - 10; i += 8) {
      const offset = 5 * (i / w - 0.5);
      shape(
        '#17193080',
        x + i,
        y + 2,
        x + i + 1,
        y + 2,
        x + i + 1 + offset,
        y + h - 1,
        x + i + offset,
        y + h - 1,
      );
      box(x + i, y + h, 2, 1.5, ivory);
    }
    const hip = Math.min(w * 0.28, h + 5);
    shape('#fff2c329', x + 2, y + h - 1, x + 7, y + 1, x + hip, y + 1);
    shape('#15193166', x + w - hip, y + 1, x + w - 7, y + 1, x + w - 2, y + h - 1);
    box(x + 1, y + h + 2, w - 2, 1, '#15193166');
    box(x + 2, y + h + 4, w - 4, 2, '#16122c55');
  }
  function vent(x: number, y: number) {
    box(x + 2, y + 2, 15, 10, '#161b3444');
    panel(x, y, 14, 10, '#a9b5b8');
    box(x + 1, y + 1, 12, 2, '#deedf0');
    for (let i = 3; i < 12; i += 2) box(x + i, y + 4, 1, 5, '#48566b');
  }
  function glass(x: number, y: number, w: number, h: number, warm = false) {
    windowBay(c, x, y, w, h, warm);
    box(x, y + h + 1, w, 1, '#1b173755');
  }
  function entry(x: number, y: number, color: string) {
    panel(x - 12, y - 27, 24, 27, color);
    for (const a of [x - 10, x + 1]) {
      glass(a, y - 24, 9, 13, true);
      box(a, y - 8, 9, 6, '#28132866');
    }
    box(x, y - 26, 1, 26, ink);
    box(x - 2, y - 11, 1, 3, ivory);
    box(x + 2, y - 11, 1, 3, ivory);
    for (let i = 0; i < 3; i++) {
      box(x - 13 - i * 2, y + 2 * i, 26 + i * 4, 2, ink);
      box(x - 12 - i * 2, y + 2 * i, 24 + i * 4, 1, '#d7c6ad');
    }
  }
  function crate(x: number, y: number) {
    panel(x, y, 13, 11, '#aa6a43');
    box(x + 1, y + 1, 11, 2, '#efbc77');
    for (const dx of [2, 10]) box(x + dx, y + 3, 1, 7, '#6e4634');
    box(x + 4, y + 4, 4, 3, ivory);
  }
  return { box, panel, shape, sign, roof, vent, glass, entry, crate };
}

function terminal(c: C) {
  const { box, panel, shape, sign, roof, vent, glass, entry, crate } = brushes(c);
  // Long runway and two apron extensions. Keep the existing terminal at
  // its architectural scale with the front steps centred on the street.
  panel(1, 7, 542, 42, '#54596c');
  // Rubber marks in the touchdown zones, recessed lighting strips and
  // paired distance markers. Keep the centreline aligned with flight().
  for (const d of [-1, 1]) {
    c.save();
    c.translate(272, 28);
    c.scale(d, 1);
    for (const y of [-7, 7]) {
      for (let i = 0; i < 34; i++) {
        const x = 68 + ((i * 43) % 115);
        const row = y + ((i * 19) % 9) * 0.62 - 3;
        box(x, row, 12 + (i % 19), 0.65, '#23263928');
      }
    }
    for (const side of [-1, 1]) {
      box(146, side * 11 - 1, 22, 3, '#dbe1db');
      for (const u of [74, 105, 192]) {
        box(u, side * 11, 12, 1, ivory);
        box(u, side * 13, 12, 1, ivory);
      }
    }
    c.restore();
  }
  for (const y of [10, 45]) box(4, y, 536, 1, ivory);
  for (let i = 50; i < 492; i += 18) box(i, 27, 10, 2, ivory);
  for (let i = 0; i < 6; i++) for (const x of [8, 527]) box(x, 14 + i * 5, 9, 3, ivory);
  sign(29, 32, '09', 11);
  sign(513, 32, '27', 11);
  panel(2, 49, 540, 81, '#99a8af', '#718392');
  // The terminal apron is the public-facing floor of the building. Match the
  // HQ civic stone treatment here and reserve transit concrete for the runway
  // and service lanes outside this facade.
  lotFloor(c,'civic',2,49,540,81,5);
  for (const x of [45, 490]) {
    box(x - 9, 48, 19, 26, '#686d79');
    box(x, 48, 1, 26, '#feda70');
  }
  // Hatched exclusion zones and the apron service road.
  for (const x of [6, 62, 448, 503]) {
    box(x, 51, 33, 14, '#728596');
    for (let k = 0; k < 5; k++) {
      const u = x + 1 + k * 5;
      shape('#f9d776', u, 64, u + 2, 64, u + 10, 52, u + 8, 52);
    }
    box(x, 50, 33, 1, '#eaf2dd');
    box(x, 65, 33, 1, '#eaf2dd');
  }
  for (const x of [45, 490]) {
    for (const d of [-1, 1]) {
      shape('#ffcc54', x, 54, x + d * 7, 49, x + d * 9, 49, x, 57);
      for (let i = 0; i < 3; i++) box(x + d * 8, 51 + i * 6, 1.5, 2, '#69f9fb');
    }
    box(x - 8, 60, 17, 1, ivory);
    box(x - 8, 62, 17, 1, ivory);
  }
  box(4, 115, 128, 13, '#58677b');
  box(4, 116, 128, 1, ivory);
  for (const x of [174, 326]) {
    box(x, 50, 2, 19, '#e0eddf');
    box(x + 3, 50, 1, 19, '#e06150');
  }
  // Three stands face the runway, connected by a striped service lane.
  for (let i = 0; i < 3; i++) {
    const u = 213 + 98 * i;
    box(u - 31, 52, 62, 1, '#e6d695');
    for (const d of [-1, 1]) box(u + 31 * d, 52, 1, 13, '#e6d695');
    box(u - 1, 49, 2, 13, '#e6d695');
    panel(u - 30, 55, 12, 8, ink);
    sign(u - 24, 61, String(i + 1).padStart(2, '0'), 5);
    if (i === 1) {
      // The centre stand is parallel to the terminal. Match flight.ts's two taxi arcs.
      for (const leg of standApproaches()) {
        leg.forEach(({x,offset},j) => {
          if (offset > 18 || j % 4 < 2) box(x, 28 + offset, 1.6, 1, '#facc62');
        });
      }
      continue;
    }
    c.save();
    c.translate(u, 60);
    shape('#53627988', -14, 4, 0, -6, 17, 5, 4, 5, 5, 9, -2, 9, -2, 4);
    const livery = i ? '#1b8090' : '#cf4d40';
    if (i) c.scale(0.82, 0.94);
    // Airliner and a shorter twin-prop, both facing the taxiway.
    for (const d of [-1, 1]) {
      c.save();
      c.scale(d, 1);
      shape('#49607b', 1, -4, 17, 2, 17, 5, 1, 2);
      shape('#e6eef0', 1, -5, 17, 2, 17, 4, 1, 1);
      box(15, 2, 2, 2, d > 0 ? '#13cbbb' : '#e55d56');
      panel(6, -4, 4, 6, livery, '#47566e');
      if (i) box(4, -5, 8, 1, ink);
      box(7, -3, 2, 1, ivory);
      shape('#eeeeea', 0, 5, 7, 7, 7, 9, 0, 8);
      c.restore();
    }
    shape('#3d515e', -3, 3, -3, -7, -1, -11, 1, -11, 3, -7, 3, 3, 1, 10, -1, 10);
    shape('#f6f7ec', -2, 4, -2, -7, -1, -10, 1, -10, 2, -7, 2, 4, 0, 8);
    box(-1.5, -8, 3, 2, '#345775');
    box(-1, 3, 2, 6, livery);
    for (const d of [-1, 1]) {
      for (let j = 0; j < 4; j++) box(d * 2 - 0.4, -5 + j * 2, 0.8, 1, ink);
    }
    c.restore();
  }
  // Freight bays with retracting doors and a marked baggage tractor lane.
  for (const x of [7, 54]) {
    panel(x, 86, 43, 29, '#b7c8ce');
    roof(x - 2, 68, 47, 19, '#456382');
    panel(x + 4, 93, 35, 22, '#344858');
    for (let i = 0; i < 3; i++) box(x + 5, 94 + i * 3, 33, 2, '#8aabb7');
    crate(x + 6, 104);
    crate(x + 20, 104);
  }
  for (let x = 6; x < 128; x += 8) box(x, 127, 5, 1, ivory);
  // Loading ramp and staff access markings beside the cargo doors.
  for (const x of [8, 55]) {
    box(x, 111, 40, 4, '#323751');
    for (let i = 0; i < 8; i++) {
      const u = x + i * 5;
      shape('#f1b23e', u, 114, u + 2, 111, u + 5, 111, u + 3, 114);
    }
    for (const side of [0, 38]) {
      box(x + side, 102, 2, 10, ink);
      for (const y of [102, 106, 110]) box(x + side, y, 2, 2, '#ffc555');
    }
    panel(x + 13, 87, 14, 4, '#ffd773');
  }
  // Eastern departure lounge with a glazed gallery and rooftop solar panels.
  panel(446, 89, 90, 34, '#d6d9d3');
  roof(444, 68, 94, 21, '#6085a4');
  for (let i = 0; i < 7; i++) {
    glass(449 + i * 12, 96, 11, 18, i === 3 || i === 6);
    panel(451 + i * 11, 72, 10, 12, '#324a70');
    box(452 + i * 11, 78, 8, 1, '#889bc5');
  }
  panel(445, 116, 92, 5, '#37719c');
  c.save();
  c.translate(102, 10);
  for (const x of [69, 209]) {
    panel(x, 76, 62, 36, '#849baf');
    roof(x - 2, 60, 66, 17, '#b3c5cd');
    for (let i = 0; i < 5; i++) glass(x + 3 + i * 11, 83, 10, 15, i === 2);
    panel(x, 102, 62, 5, '#2d658d');
    vent(x + 12, 65);
  }
  // Observatory on the west apron.
  panel(31, 67, 24, 45, '#c7c9c4');
  box(47, 68, 6, 43, '#8796ad');
  for (const y of [80, 94]) panel(31, y, 24, 6, '#c54f46');
  shape(ink, 19, 51, 67, 51, 58, 74, 28, 74);
  for (let i = 0; i < 5; i++) glass(23 + i * 8, 53, 8, 12);
  panel(18, 49, 50, 5, '#de6251');
  ledge(c, 18, 49, 50, 10, '#9cb2be', ivory);
  panel(27, 43, 32, 5, '#e8e5d6');
  returns(c, 29, 75, 26, 36, 4);
  for (const u of [30, 55]) {
    box(u, 34, 1, 10, ink);
    box(u-1, 33, 3, 2, '#fc6447');
  }
  ledge(c, 24, 70, 38, 5, '#7790a3', ivory);
  panel(27, 71, 32, 5, '#668098');
  panel(11, 99, 19, 13, '#dc8448');
  crate(21, 104);
  panel(276, 82, 60, 32, '#92a7b3');
  roof(274, 63, 64, 18, '#627c91');
  panel(282, 89, 48, 25, '#494c60');
  for (let i = 0; i < 7; i++) box(283, 90 + i * 3, 46, 2, '#8796a2');
  crate(274, 103);
  crate(287, 105);
  crate(281, 94);
  panel(124, 76, 92, 40, '#d7d9d4');
  roof(120, 54, 100, 21, '#537591');
  for (const x of [129, 141, 188, 200]) glass(x, 84, 11, 20);
  // Match the HQ interior palette with a deep teal entrance, warm brass trim
  // and paired recessed glass bays.
  entry(170, 116, '#247573');
  for(const side of [-1,1]){
    furnish(c,'bench',170+side*30,116);
    furnish(c,'plant_tall',170+side*42,116,'ficus');
  }
  // The central hall has a carved timber gable. The wings retain their
  // roof glazing and keep the runway and baggage lanes visible.
  for (const x of [126, 154, 183, 211]) {
    panel(x, 76, 4, 38, '#9b5039');
    box(x + 1, 79, 1, 29, '#f3bf80');
    for (const y of [81, 109]) box(x, y, 4, 2, ivory);
  }
  for (const x of [129, 141, 188, 200]) {
    panel(x - 1, 81, 13, 4, '#a64930');
    for (let d = 0; d < 3; d++) box(x + 1 + d * 3, 84, 1, 2, ivory);
    box(x, 103, 10, 2, '#fbdf9b');
  }
  shape(ink, 136, 77, 170, 50, 204, 77);
  shape('#883e30', 140, 76, 170, 53, 200, 76);
  for (let i = 0; i < 5; i++) {
    box(170 - i * 4, 56 + i * 3, 1 + i * 8, 1, '#da8853');
  }
  for (let i = 0; i < 31; i++) {
    const y = 50 + Math.floor(i * 0.78);
    for (const d of [-1, 1]) {
      const x = 170 + d * i;
      box(x, y, 1, 3, '#cfeaff');
      box(x, y, 1, 1, ivory);
      if (i % 4 === 0) box(x, y + 3, 1, 2, '#fbd08a');
    }
  }
  for (const x of [122, 197]) {
    shape('#e3f4ff', x, 74, x + 4, 68, x + 10, 71, x + 18, 69, x + 20, 74);
    for (let j = 2; j < 19; j += 4) box(x + j, 74, 1, 2 + (j % 3), '#c6e1ff');
  }
  // Shared HQ-style landscaping makes the terminal threshold read as a
  // public building instead of a detached industrial sprite.
  bed(c, 112, 119, 26, 2);
  bed(c, 214, 119, 26, 2);
  bed(c, 318, 119, 26, 1);
  panel(149, 66, 42, 19, '#234673');
  shape(
    ivory,
    169,
    68,
    171,
    68,
    172,
    73,
    183,
    77,
    183,
    79,
    172,
    77,
    172,
    80,
    175,
    82,
    165,
    82,
    168,
    80,
    168,
    77,
    157,
    79,
    157,
    77,
    168,
    73,
  );
  panel(144, 85, 52, 5, '#a84736');
  for (let i = 0; i < 12; i++) box(147 + 4 * i, 86, 2, 2, i % 2 ? ivory : '#67b3ca');
  // Striped fuel bowser parked clear of the boarding gates.
  panel(350, 47, 21, 10, '#c6d6d3');
  box(352, 48, 17, 2, '#f8f9ea');
  box(351, 53, 19, 2, '#da5543');
  for (const x of [355, 362, 367]) box(x, 48, 1, 8, '#525e74');
  panel(370, 48, 9, 10, '#de6d37');
  box(374, 49, 4, 4, '#a8e7ee');
  for (const x of [352, 358, 373]) {
    box(x, 55, 4, 4, ink);
    box(x + 1, 56, 2, 2, '#b7bac2');
  }
  // Copper-framed boarding galleries with individual glass skylights.
  for (const x of [70, 210]) {
    panel(x, 101, 60, 8, '#193957');
    for (let j = 0; j < 5; j++) {
      const u = x + 3 + j * 11;
      box(u, 103, 8, 3, '#80e7e2');
      box(u + 1, 103, 3, 1, ivory);
      box(u - 1, 109, 1, 6, '#e1a354');
    }
    box(x, 108, 60, 1, '#ffc96c');
    for (let j = 0; j < 3; j++) {
      panel(x + 24 + j * 11, 64, 10, 9, '#21567d');
      box(x + 25 + j * 11, 65, 8, 2, '#89d8ec');
    }
  }
  // Mast on the control tower.
  box(42, 36, 1, 10, ink);
  c.restore();
  // Paired approach-light bars and touchdown threshold markers.
  for (const x of [63, 463]) {
    panel(x, 1, 19, 5, '#26304a');
    for (let i = 0; i < 4; i++) box(x + 2 + i * 4, 2, 3, 3, i < 2 ? '#ff6154' : ivory);
  }
  for (const x of [4, 537]) {
    for (let y = 12; y <= 43; y += 4) box(x, y, 2, 2, x === 4 ? '#63ffd1' : '#ff6954');
  }
  // A glazed elevated corridor joins baggage reclaim and departures.
  panel(435, 93, 14, 14, '#215371');
  for (let i = 0; i < 3; i++) box(437 + i * 4, 95, 3, 8, '#95dcde');
  box(435, 104, 14, 2, '#ffc76f');
  // Gold canopy and paired arrivals boards leave the central door clear.
  for (const x of [231, 294]) {
    panel(x, 113, 19, 11, '#112342');
    for (let j = 0; j < 3; j++) {
      box(x + 2, 115 + j * 3, 4, 1, '#ffd378');
      box(x + 8, 115 + j * 3, 9 - j, 1, '#72e2d7');
    }
  }
  panel(145, 121, 50, 3, '#24253b');
  box(147, 122, 46, 1, '#ffd589');
  for (const x of [151, 188]) {
    box(x, 109, 8, 5, '#24253b');
    box(x + 1, 110, 6, 3, '#efa650');
    box(x + 1, 110, 2, 1, '#fff5b4');
  }
  for (const x of [133, 207]) {
    box(x, 69, 2, 43, '#24253b');
    box(x + 1, 70, .7, 40, '#ffd589');
  }
}

function depot(c: C) {
  const { box, panel, shape, sign, roof, vent, glass, entry, crate } = brushes(c);
  // The roof extends toward the back fence, with two recessed skylights.
  panel(7, 54, 134, 67, '#7c8266');
  for (let i = 0; i < 21; i++) box(10 + i * 6, 55, 2, 65, '#565d52');
  roof(4, 27, 140, 30, '#596860');
  for (const u of [38, 88]) {
    panel(u, 31, 22, 10, '#45627a');
    for (let i = 0; i < 5; i++) {
      box(u + 1 + i * 4, 32, 3, 7, '#89b6be');
      box(u + 1 + i * 4, 33, 3, 2, '#d7e5d8');
    }
  }
  vent(19, 39);
  vent(111, 39);
  for (const x of [11, 99]) {
    panel(x, 69, 38, 51, '#343c42');
    for (let i = 0; i < 12; i++) box(x + 2, 71 + i * 4, 34, 3, '#9b9d8b');
    panel(x + 10, 73, 18, 14, '#413e39');
    sign(x + 19, 83, x === 11 ? '01' : '02', 10);
    for (let i = 0; i < 7; i++) box(x + 2 + i * 5, 115, 3, 3, '#ffb835');
  }
  panel(51, 47, 46, 75, '#adb08a');
  returns(c, 51, 49, 46, 71, 6);
  gable(c, 48, 25, 52, 25, '#819779', '#3b504b', '#a8ad84', ivory);
  for (let i=0;i<3;i++) box(69, 44+i*1.6, 10, .9, ink);
  for (const x of [10,99]) ledge(c, x, 66, 39, 7, '#657d70', ivory);
  for (const x of [55, 68, 81]) glass(x, 58, 12, 13);
  panel(55, 73, 38, 18, '#384a49');
  shape('#f6d685', 74, 74, 76, 79, 81, 79, 77, 82, 79, 88, 74, 85, 69, 88, 71, 82, 67, 79, 72, 79);
  entry(74, 122, '#465343');
  crate(2, 106);
  crate(15, 107);
  crate(9, 96);
  crate(130, 109);
  box(74, 6, 2, 31, ink);
  for (let i = 0; i < 3; i++) box(73, 24 + i * 4, 4, 1, ivory);
}

function park(c: C) {
  const { box, panel, shape, roof, vent, glass } = brushes(c);
  panel(1,10,146,112,'#443347');
  c.fillStyle=groundFinish(c,'grass');c.fillRect(2,11,144,110);
  c.fillStyle=groundFinish(c,'coast');c.fillRect(4,12,140,66);
  for(const x of [4,83]){
    panel(x,84,61,28,'#785344');
    c.fillStyle=groundFinish(c,'hearth');c.fillRect(x+1,85,59,26);
    for(const y of [86,109])box(x+1,y,59,.8,'#ffdea2');
  }
  for(let i=0;i<24;i++)panel(2+i*6,7,6,12,'#905539');
  for(const y of [8,17])box(2,y,144,1,'#ffce87');
  for (const x of [11, 76]) {
    const stripe = x === 11 ? '#c55749' : '#318798';
    box(x - 1, 66, 62, 8, '#34283866');
    panel(x + 3, 63, 52, 7, '#485267');
    panel(x, 30, 58, 38, '#f1dfbf');
    returns(c, x, 33, 58, 34, 4);
    roof(x-1,14,60,18,x===11?'#904354':'#316273');
    for(let n=0;n<8;n++)box(x+3+n*7,19,1,11,'#fff8dd44');
    for(const u of [x+2,x+55]){
      box(u,34,2,30,'#ae805e');box(u,35,.75,27,'#ffe8b6');
    }
    ledge(c, x + 1, 33, 56, 4, stripe, ivory);
    for (const u of [x+29,x+42]) {
      panel(u, 17, 11, 10, '#385270');
      for (let i=0;i<3;i++) box(u+1+i*3,18,2,7,'#79a8be');
      box(u+1,21,9,1,ivory);
    }
    box(x + 1, 32, 56, 3, '#73566455');
    box(x + 1, 51, 56, 8, stripe);
    box(x + 1, 52, 56, 1, '#ffefc898');
    box(x + 1, 60, 56, 1, stripe);
    for (const dx of [2, 55]) {
      box(x + dx, 35, 1, 29, '#997768');
      box(x + dx, 63, 1, 2, '#f54242');
    }
    for (const dx of [13, 44]) {
      for (const [radius, color] of [[6, ink], [5, '#625669'], [4, ink], [2, '#d7d1bb'], [1, '#615967']] as const) {
        c.fillStyle = color;
        c.beginPath();
        c.arc(x + dx, 69, radius, 0, Math.PI * 2);
        c.fill();
      }
      box(x + dx - 6, 63, 12, 1, '#b59079');
    }
    glass(x + 4, 38, 17, 12);
    glass(x + 42, 38, 12, 12, true);
    panel(x + 24, 39, 14, 29, '#896248');
    glass(x + 26, 41, 10, 11);
    vent(x + 9, 17);
    ledge(c, x+22, 38, 18, 5, stripe, ivory);
    box(x + 36, 54, 1, 3, ivory);
    box(x + 25, 55, 1, 9, '#b28661');
    // A window box, two little reflectors and a radio aerial.
    bed(c,x+40,57,15,x===11?0:2);
    for(const u of [x+5,x+18,x+42,x+52]){
      box(u,39,2,9,'#ffdfaa');
      box(u,40,1,6,stripe);
    }
    for(const u of [x+26,x+34])box(u,56,2,8,'#f5ba66');
    box(x+25,53,12,1,ivory);
    box(x + 31, 12, 1, 12, ink);
    for (let j = 0; j < 3; j++) box(x + 26 + j, 13 + j * 2, 11 - 2 * j, 1, ink);
  }
  // The paths meet the gate, both caravan steps and the shared campsite.
  for (const [x, y, w, h] of [
    [65, 83, 18, 45],
    [34, 75, 78, 11],
    [32, 69, 16, 12],
    [99, 69, 16, 12],
    [54, 95, 46, 9],
  ]) {
    box(x-1,y-1,w+2,h+2,'#93755e');
    c.fillStyle=groundFinish(c,'civic');
    c.fillRect(x,y,w,h);
  }
  for (const x of [10, 76]) {
    for (let i = 0; i < 3; i++) panel(x + 21 - i, 66 + i * 2, 18 + i * 2, 3, '#c69965');
    box(x + 4, 37, 20, 5, '#201e3e55');
    for (let i = 0; i < 5; i++) {
      const left = x + 3 + i * 4;
      const accent = x === 10 ? '#bf4345' : '#287b86';
      shape(i % 2 ? ivory : accent, left + 1, 34, left + 5, 34, left + 4, 38, left, 38);
      box(left, 38, 4, 2, i % 2 ? '#e8b47d' : '#783543');
      box(left, 40, 4, 0.7, ink);
    }
    panel(x + 37, 19, 10, 5, '#4e5867');
    box(x + 38, 19, 8, 2, '#accccf');
  }
  for (const x of [8, 139]) {
    panel(x, 65, 3, 26, '#965c39');
    box(x, 65, 3, 2, ivory);
  }
  for (let i = 0; i < 132; i++) box(9 + i, 66 + Math.sin((i / 132) * Math.PI) * 9, 1, 1, ink);
  for (const x of [5, 86]) {
    for (let i = 0; i < 10; i++) panel(x + i * 5, 112, 5, 9, '#b77a48');
    box(x, 116, 50, 2, '#764236');
  }
  for(const x of [12,133])pot(c,x,107,17,x===12?'ficus':'monstera');
  for(const x of [22,121])bed(c,x-8,83,16,2);
  for(const x of [56,91])pot(c,x,76,10,'flower',x);
  for(const x of [55,91]){
    box(x-2,105,4,8,ink);box(x-1,105,2,7,'#aa6549');
    panel(x-3,100,6,7,'#ffbe57');box(x-1,101,2,4,ivory);
  }
  for(const x of [12,93])bed(c,x,119,38,x===12?3:1);
  // Fire ring, picnic bench, enamel mugs and cooler.
  for (let i = 0; i < 12; i++)
    panel(40 + 11 * Math.cos(i * 0.524), 98 + 6 * Math.sin(i * 0.524), 5, 4, i % 2 ? '#ab9b88' : '#82767c');
  for (const y of [86, 102]) panel(100, y, 23, 4, '#a46741');
  for (let i = 0; i < 3; i++) panel(98, 90 + 4 * i, 27, 5, '#e3a65b');
  panel(105, 89, 4, 5, ivory);
  panel(114, 95, 4, 5, '#bc4538');
  panel(53, 86, 9, 7, '#3f90b8');
  box(54, 86, 7, 2, ivory);
}

function courtyard(c: C, id: string) {
  const { panel, box, crate } = brushes(c);
  const base = id === 'base',
    w = base ? 148 : 136,
    h = base ? eastLots.base.art[1] : 94;
  if (base) {
    box(2, 94, 144, h-95, '#898d84');
    for (let x = 4; x < 145; x += 8) box(x, 101, 6, 1, '#ebdfa8');
  }
  box(2, h - 34, w - 4, 33, base ? '#888984' : '#756771');
  for (let i = 3; i < w - 9; i += 10)
    for (let y = h - 30; y < h - 5; y += 6) box(i, y, 9.5, 5.5, (i + y) % 3 ? '#ffffff14' : '#2f223323');
  if(!base){
    const material=districtStyle(id);
    const [rim, enamel, brass]=finishes[material];
    c.fillStyle=groundFinish(c,material);
    c.fillRect(2,h-34,w-4,33);
    box(w/2-14,h-22,28,21,rim);
    box(w/2-13,h-22,26,21,enamel);
    for(const d of [-1,1]){
      box(w/2+d*11,h-22,.8,21,brass);
      for(let y=h-19;y<h-2;y+=4) box(w/2+d*9,y,1,1,brass);
    }
  }
  for (const x of [4, w - 38]) {
    panel(x, h - 9, 34, 8, '#56535a');
    for (let i = 0; i < 8; i++) box(x + 1 + i * 4, h - 8, 1, 6, '#c2b9a2');
    panel(x + 1, h - 12, 4, 12, '#8b8390');
    panel(x + 29, h - 12, 4, 12, '#8b8390');
  }
  if (base) {
    for (const x of [11, 25, 131]) crate(x, 99);
    for (const x of [11, 97]) {
      box(x, 119, 39, 6, '#565969');
      for (let i=0; i<6; i++) box(x+1+i*6, 120, 4, 4, i%2 ? '#f0d496' : '#c7c9b0');
    }
    for (const x of [57, 91]) {
      panel(x-2,129,5,10, '#344052');
      box(x-1,130,3,2,'#83ffbd');
    }
    for (let y=106; y<139; y+=6) box(73,y,2,3,'#f7e6be');
    for (const x of [59, 88]) for (let i = 0; i < 6; i++) box(x, 103 + i * 4, 1.5, 3, '#f8cb6a');
    panel(35, 91, 16, 14, '#38404c');
    box(36, 92, 14, 2, '#ffb860');
    for (let k = 0; k < 3; k++) box(37, 96 + 2 * k, 7 + k * 2, 1, ivory);
  } else {
    for (let i = 0; i < 6; i++) panel(10 + i * 5, 66, 6, 8, i % 2 ? '#cb555f' : ivory);
    panel(81, 66, 16, 13, '#41647b');
    for (let i = 0; i < 3; i++) box(84, 69 + i * 3, 9 - i * 2, 1, ivory);
  }
}

// A two-pass stencil on the roll-up shutters, below the shop signs.
function tag(c: C, x: number, y: number, colour: string, word: string) {
  c.save();
  c.translate(x, y);
  c.transform(1, -.12, -.18, 1, 0, 0);
  c.font = 'italic 900 12px monospace';
  c.textAlign = 'center';
  c.lineJoin = 'round';
  c.lineWidth = 3;
  c.strokeStyle = '#281c43';
  c.strokeText(word, 0, 0, 28);
  c.fillStyle = colour;
  c.fillText(word, 0, 0, 28);
  c.fillRect(-13, 1, 27, 1);
  for (const u of [-12, 4, 8]) c.fillRect(u, 1, 1, u === 4 ? 5 : 3);
  c.fillStyle = ivory;
  c.fillRect(-12, -9, 6, 1);
  c.fillRect(10, -11, 2, 2);
  c.restore();
}

function block(c: C, neon: boolean) {
  const { box, panel, shape, sign, vent, glass, entry } = brushes(c);
  const color = neon ? '#893e55' : '#c47948';
  for (const x of [6, 92]) {
    panel(x + 9, 9, 12, 32, color);
    panel(x + 7, 7, 16, 5, '#725366');
    panel(x, 39, 50, 105, color);
    gable(c, x-2, 16, 54, 24, neon ? '#b6507f' : '#cc7952', neon ? '#55274c' : '#793647', color, ivory);
    panel(x+20, 33, 10, 6, '#483044');
    for (let j=0;j<3;j++) box(x+21+j*3,34,2,4,neon?'#feabb7':'#9adee2');
  }
  panel(47, 26, 54, 118, neon ? '#69334d' : '#da9658');
  gable(c, 44, 1, 60, 26, neon ? '#994771' : '#5b728c', neon ? '#52294b' : '#2c3b55', color, ivory);
  returns(c, 47, 28, 54, 114, 7);
  ledge(c, 44, 28, 60, 5, neon ? '#973b63' : '#a65b41', ivory);
  for (let j=0;j<3;j++) box(68+j,19+1.6*j,12-2*j,1,ink);
  for (let i = 0; i < 26; i++) {
    const y = 43 + i * 4;
    for (let x = 8 + (i % 2) * 4; x < 136; x += 9)
      box(x, y, 8, 3, (x + i) % 5 === 0 ? '#ffc67725' : '#190e290e');
  }
  for (const x of [8, 46, 98, 136]) box(x, 45, 3, 98, neon ? '#93427c' : '#6d4041');
  for (let row = 0; row < 3; row++)
    for (const x of [14, 31, 56, 79, 105, 122]) {
      const y = 49 + row * 21;
      glass(x, y, 12, 14, (row + x) % 3 !== 0);
      box(x, y + 5, 12, 1, ink);
      panel(x - 1, y - 2, 14, 4, neon ? '#a2578e' : '#d7a278');
    }
  // Deep shade above paired windows and glazed tile along the parapets.
  for (const x of [6, 92]) {
    panel(x, 39, 50, 5, '#e1ac6b');
    for (let i = 0; i < 11; i++) box(x + 3 + i * 4, 40, 2, 3, i % 2 ? '#307989' : ivory);
    for (const y of [46, 67, 88]) {
      shape('#46233670', x + 5, y + 2, x + 44, y + 2, x + 40, y + 8, x + 6, y + 8);
      for (let j = 0; j < 9; j++) {
        const a = x + 5 + j * 4;
        shape(
          j % 2 ? '#efc084' : neon ? '#a34457' : '#328582',
          a + 1,
          y - 2,
          a + 5,
          y - 2,
          a + 4,
          y + 2,
          a,
          y + 2,
        );
        box(a, y + 2, 4, 1, ink);
      }
    }
  }
  panel(5, 108, 138, 6, neon ? '#d52678' : '#75504b');
  entry(74, 144, neon ? '#9e295c' : '#593434');
  for (const x of [12, 97]) {
    panel(x, 116, 39, 26, neon ? '#361d42' : '#685b61');
    if (neon) {
      for (let i = 0; i < 8; i++) box(x + 2 + i * 4, 118, 2, 22, '#7f2353');
      panel(x + 5, 120, 29, 18, '#271b37', '#ff6598');
      sign(x + 19, 133, '18+', 12);
    } else {
      for (let i = 0; i < 7; i++) box(x + 1, 118 + i * 3, 37, 1, '#353342');
      shape(
        x === 12 ? '#63cbb5' : '#eda240',
        x + 2,
        134,
        x + 9,
        121,
        x + 14,
        130,
        x + 22,
        123,
        x + 25,
        129,
        x + 36,
        121,
        x + 29,
        137,
        x + 27,
        129,
        x + 16,
        137,
        x + 10,
        129,
      );
    }
  }
  if (neon) {
    panel(49, 33, 50, 73, '#291934', '#fa4074');
    returns(c,49,33,50,73,6);
    for (const u of [52,95]) for (let j=0;j<11;j++) box(u,36+6*j,1.3,2,'#ffb888');
    for (const y of [43, 65, 87]) {
      c.save();
      c.translate(74, y + 2);
      const heart = new Path2D('M0 10C-22 -2 -8 -14 0 -6C8 -14 22 -2 0 10Z');
      c.lineWidth = 2;
      c.strokeStyle = '#ff407e';
      c.stroke(heart);
      c.fillStyle = '#a81f68';
      c.fill(heart);
      c.lineWidth = 0.8;
      c.strokeStyle = '#ffedca';
      c.stroke(heart);
      box(-7, -5, 3, 1, ivory);
      c.restore();
    }
    panel(51, 104, 46, 11, '#c62d60');
  } else {
    // Alternating stair flights and balcony rails.
    for (let floor = 0; floor < 3; floor++) {
      const y = 65 + floor * 21;
      for (let i = 0; i < 12; i++) box(52 + i * 4, y - 8, 1, 9, ink);
      box(51, y - 8, 46, 1, ink);
      panel(50, y, 48, 4, '#888288');
      if (floor < 2)
        for (let i = 0; i < 11; i++) box(floor === 0 ? 55 + i * 3 : 85 - i * 3, y + 3 + i * 2, 8, 2, ink);
    }
    vent(17, 76);
    vent(114, 56);
  }
}

function estate(c: C) {
  const { box, panel, shape, glass, entry, roof } = brushes(c);
  const gold = '#edb954',
    marble = '#f9ebce',
    blue = '#214366';
  // Pool west of the entry walk, fountain garden to the east.
  panel(7, 32, 210, 66, '#c7a275', '#916757');
  for (let y = 34; y < 97; y += 5)
    for (let x = 8; x < 215; x += 8) box(x, y, 7.6, 4.6, (x + y) % 3 ? '#e7c89a' : '#f5dbad');
  panel(17, 63, 54, 29, marble);
  panel(20, 66, 48, 23, '#26b9be', '#166494');
  box(22, 70, 44, 17, '#53dfd4');
  for (const x of [25, 31]) {
    panel(x, 62, 3, 13, marble);
    box(x, 62, 3, 2, ivory);
  }
  for (const y of [71, 74]) box(27, y, 5, 1, marble);
  for (const x of [73, 80]) {
    panel(x, 79, 6, 11, ivory, '#986644');
    box(x + 1, 81, 4, 6, '#43a3b2');
    box(x + 1, 80, 4, 2, '#fff6dd');
  }
  panel(142, 62, 64, 28, '#588445', '#57704a');
  for (const a of [146, 193])
    for (const b of [64, 78]) {
      panel(a, b, 10, 9, '#3c6437');
      box(a + 1, b + 1, 8, 3, '#a6bf57');
      for (let i = 0; i < 3; i++) box(a + 1 + 3 * i, b + 2 + (i % 2), 2, 2, '#ffb4a1');
    }
  for (const [radius, col] of [
    [17, blue],
    [16, marble],
    [14, '#287d9e'],
    [12, '#43cfc7'],
    [5, marble],
  ] as const) {
    c.beginPath();
    c.ellipse(173, 75, radius, radius * 0.66, 0, 0, Math.PI * 2);
    c.fillStyle = col;
    c.fill();
  }
  box(171, 69, 4, 7, marble);
  box(169, 68, 8, 2, gold);
  box(36, 55, 160, 7, '#25153442');
  for (const x of [18, 206]) {
    shape('#63404552', x - 5, 58, x + 1, 52, x + 14, 58, x + 4, 61);
    panel(x - 7, 54, 14, 6, '#377045');
    box(x - 5, 54, 9, 2, '#98c558');
    for (let i = 0; i < 3; i++) box(x - 5 + i * 4, 56 - (i % 2), 2, 2, '#ff997e');
  }
  // Twin galleries, shaded windows and copper-green hipped roofs.
  for (const x of [33, 137]) {
    panel(x, 27, 54, 32, '#d79865');
    roof(x - 4, 4, 62, 22, '#247071');
    for (const u of [x + 6, x + 32]) {
      panel(u, 12, 13, 11, marble);
      glass(u + 2, 13, 9, 8, true);
      crown(c, u - 2, 5, 17, 8, blue, gold);
    }
    box(x, 30, 54, 4, '#381b3166');
    for (let i = 0; i < 3; i++) {
      const a = x + 4 + i * 16;
      glass(a, 31, 14, 22, i === 1);
      panel(a - 2, 30, 4, 28, marble, '#af835c');
      box(a - 3, 30, 6, 2, ivory);
      box(a - 3, 55, 6, 2, ivory);
      box(a + 2, 43, 12, 1, blue);
    }
    // Azure tile band and scalloped stone reveals above the shaded loggia.
    panel(x - 3, 56, 60, 4, marble);
    panel(x - 2, 26, 58, 5, blue);
    for (let i = 0; i < 14; i++) {
      const left = x - 1 + i * 4;
      box(left, 27, 3, 3, i % 2 ? '#1f9096' : '#315c95');
      box(left + 1, 28, 1, 1, i % 2 ? marble : gold);
    }
    for (let i = 0; i < 3; i++) {
      const a = x + 6 + i * 16;
      for (let j = 0; j < 12; j++) {
        const inset = 1 + Math.pow(Math.abs(j - 5.5) / 5.5, 2) * 7;
        box(a + j, 31, 1.1, inset + 1, '#482b3977');
        box(a + j, 31, 1.1, inset, marble);
      }
    }
  }
  panel(81, 22, 62, 46, '#bb8058');
  for (const x of [85, 125]) glass(x, 29, 14, 30);
  // Fanlight over the double doors.
  for (const [radius, color] of [[13, ink], [12, gold], [11, blue], [10, '#ffa948']] as const) {
    c.beginPath();
    c.arc(112, 40, radius, Math.PI, 2 * Math.PI);
    c.fillStyle = color;
    c.fill();
  }
  for (let i = 1; i < 6; i++) {
    const theta = i * Math.PI / 6;
    const u = 112 + Math.cos(theta) * 11, v = 40 - Math.sin(theta) * 11;
    shape(blue, 111, 40, u - 0.5, v, u + 0.5, v, 113, 40);
  }
  panel(109, 37, 6, 4, ivory, blue);
  entry(112, 67, '#8a5336');
  panel(80, 20, 64, 6, gold);
  box(81, 23, 62, 2, blue);
  for (let i = 0; i < 15; i++) box(83 + i * 4, 23, 2, 2, marble);
  gable(c, 77, 0, 70, 22, '#33948c', '#214462', marble, gold);
  shape('#805245', 90, 21, 112, 14, 134, 21);
  shape(gold, 104, 16, 109, 18, 112, 14, 115, 18, 120, 16, 118, 20, 106, 20);
  returns(c,81,26,62,41,5);
  ledge(c,78,25,68,3,marble,gold);
  for (const x of [82, 94, 125, 137]) {
    panel(x, 25, 6, 42, marble, '#8c674e');
    box(x + 3, 27, 1, 37, '#d6b283');
    for (const y of [25, 63]) panel(x - 2, y, 10, 5, marble, '#8c674e');
  }
  for (let i = 0; i < 4; i++) {
    box(80 - i * 2, 68 + i * 2, 64 + i * 4, 2, '#94745e');
    box(80 - i * 2, 68 + i * 2, 64 + i * 4, 1, marble);
  }
  for (const x of [91, 133]) {
    panel(x - 3, 42, 6, 9, gold, blue);
    box(x - 1, 43, 2, 6, ivory);
    shape(blue, x - 4, 42, x, 38, x + 4, 42);
    box(x - 1, 51, 2, 2, blue);
  }
  // The garden path crosses behind the front rail, clear of the urns.
  for (let x = 86; x < 142; x += 4) {
    box(x, 88, 3.6, 3, blue);
    box(x + 1, 88.5, 1.5, 1.5, '#72cec8');
  }
  for (const x of [90, 129]) {
    panel(x, 80, 6, 8, '#ce7241');
    for (let i = 0; i < 3; i++) {
      panel(x - 3 + i, 75 - i * 4, 12 - i * 2, 8, '#347450', '#194d41');
      box(x - 1 + i, 76 - i * 4, 6 - i, 2, '#92c451');
    }
  }
  // Oblong driveway remains clear through the wrought iron gate.
  for (const x of [6, 131]) {
    panel(x, 91, 87, 9, blue);
    for (let j = 0; j < 21; j++) box(x + 2 + j * 4, 92, 1, 7, gold);
    for (const a of [x, x + 82]) {
      panel(a - 1, 87, 8, 15, marble);
      panel(a, 83, 6, 6, gold);
      box(a + 1, 84, 3, 3, ivory);
    }
  }
  panel(99, 76, 26, 30, '#be8860', '#855947');
  box(101, 77, 22, 28, '#edc28a');
  for (const y of [81, 87, 93, 99]) box(101, y, 22, 1, '#c79660');
  box(104, 67, 16, 36, '#922951');
  box(107, 67, 10, 36, '#c23a57');
  for (const x of [105, 118]) box(x, 67, 1, 36, gold);
  for (let y = 69; y < 76; y += 2) box(104, y, 16, 1, '#5e193c80');
  for (const y of [81, 90, 99]) {
    shape(gold, 109, y, 112, y - 3, 115, y, 112, y + 3);
    box(111, y - 1, 2, 2, '#922951');
  }
}

const marketScale = 0.8;

function alley(c: C) {
  const { box, panel, shape, roof, glass, entry, crate } = brushes(c);
  const gold = '#ffbe56';
  panel(4, 26, 128, 62, '#a3684e');
  for (let j = 0; j < 14; j++)
    for (let i = 0; i < 13; i++)
      box(5 + 9 * i + (j % 2) * 4, 29 + j * 4, 8, 3, (i * 7 + j) % 5 ? '#c88556' : '#da9c64');
  roof(1, 9, 134, 14, '#a95442');
  for (const x of [22, 104]) {
    returns(c, x-9, 6, 18, 15, 4);
    ledge(c, x-10, 5, 20, 5, "#bb8b74", ivory);
    panel(x - 9, 5, 18, 16, '#6f6277');
    box(x - 8, 6, 16, 2, '#b8afbb');
    panel(x - 6, 8, 12, 12, '#28263e');
  }
  panel(119, 1, 6, 15, '#696a78');
  panel(117, 1, 10, 4, '#afb4bf');
  for (const x of [9, 28, 91, 110]) glass(x, 29, 15, 16, x === 28);
  for (let j = 0; j < 21; j++) box(8 + j * 6, 24, 3, 2, j % 2 ? '#267786' : ivory);
  for (const x of [6, 88]) {
    panel(x, 46, 42, 4, '#633758');
    for (let j = 0; j < 5; j++) box(x + 2 + j * 8, 47, 5, 1, '#c06771');
  }
  panel(4, 49, 128, 6, '#254056');
  panel(9, 56, 40, 29, '#253451');
  for (const y of [65, 73]) {
    for (let i = 0; i < 6; i++) {
      const x = 12 + i * 6;
      box(x + 1, y - 2, 2, 2, gold);
      box(x, y, 4, 4, ['#32ceb9', '#ec618d', '#a470c5'][i % 3]);
      box(x, y + 1, 3, 1, ivory);
    }
    box(11, y + 4, 36, 1, '#c0885d');
  }
  for (let i = 0; i < 5; i++) box(10 + i * 9, 61, 1, 17, '#928198');
  panel(8, 78, 42, 7, '#435567');
  entry(68, 88, '#524260');
  // The rooftop marquee continues down to a recessed, two-tone neon capsule.
  panel(47, 7, 42, 18, '#653c59');
  panel(51, 3, 34, 20, '#a95861');
  panel(55, 1, 26, 6, '#d78064');
  panel(50, 14, 36, 43, '#191735', '#fc5596');
  panel(53, 17, 30, 36, '#30204a', '#793d72');
  c.save();
  c.translate(68, 34);
  c.rotate(0.65);
  for (const [y, color] of [[-13, '#ff477c'], [0, '#13d8be']] as const) {
    box(-6, y < 0 ? -9 : 0, 12, 9, color);
    box(-5, y < 0 ? -11 : 9, 10, 2, color);
    box(-3, y < 0 ? -13 : 11, 6, 2, color);
    box(-4, y + 3, 2, 7, ivory);
  }
  box(-6, -1, 12, 2, ink);
  c.restore();
  panel(87, 56, 39, 30, '#404052');
  for (let i = 0; i < 9; i++) box(88, 58 + i * 3, 37, 1, '#696277');
  shape(
    '#28e1c4',
    89,
    68,
    100,
    61,
    97,
    70,
    110,
    59,
    106,
    67,
    119,
    63,
    108,
    76,
    109,
    70,
    99,
    77,
    99,
    73,
    91,
    76,
  );
  shape('#ee4688', 96, 65, 101, 68, 110, 63, 105, 71, 116, 69, 100, 78, 103, 71);
  for (const x of [89, 92, 112]) box(x, 61 + (x % 6), 2, 2, ivory);
  for (const x of [7, 87]) {
    box(x + 1, 55, 43, 9, '#23183366');
    for (let j = 0; j < 10; j++) {
      const u = x + j * 4;
      shape(j % 2 ? '#2a8080' : '#ffe6b4', u + 2, 50, u + 6, 50, u + 4, 58, u, 58);
      box(u, 61, 4, 1, ink);
      box(u, 58, 4, 3, j % 2 ? '#12444a' : '#d69d64');
    }
  }
  crate(107, 80);
  crate(120, 79);
  crate(117, 69);
  panel(2, 73, 21, 15, '#31605b');
  panel(1, 72, 23, 4, '#608071');
  for (const x of [5, 11, 17]) box(x, 77, 2, 9, '#27424c');
  for (const x of [31, 36, 90, 95]) box(x, 88 + (x % 3), 4, 2, '#c9b698');
}

function leafletStand(c: C, t: number, market: boolean) {
  const { box, panel } = brushes(c);
  const x = market ? -38 : -48, y = market ? -18 : -3;
  panel(x - 5, y - 2, 11, 3, '#4c4a62');
  panel(x - 2, y - 12, 5, 10, '#7e8098');
  panel(x - 6, y - 17, 13, 11, '#335360');
  box(x - 4, y - 15, 9, 2, '#89f5ee');
  for (let i = 0; i < 3; i++)
    box(x - 4 + 3 * i, y - 11 + Math.round(Math.sin(t * 2 + i)), 2, 4, ivory);
  box(x - 5, y - 8, 11, 2, '#af7385');
}
function motion(c: C, id: string, t: number, night: number) {
  const { box, panel } = brushes(c);
  if (id === 'island') {
    for (const x of [18,206]) coconut(c,x,58,33,x===18?1:-1,t);
    for (let i = 0; i < 13; i++) {
      const u = 24 + ((i * 19 + t * 6) % 36);
      box(u, 71 + ((i * 7) % 15) + Math.sin(t * 2 + i), 5, 0.85, '#d9fff2bc');
    }
    // A striped float drifts in the pool, well clear of the ladder.
    const fx = 50 + Math.sin(t * 0.6) * 7, fy = 78 + Math.sin(t * 1.8);
    box(fx - 5, fy + 2, 11, 3, '#16649488');
    for (const side of [-1, 1]) {
      box(fx - 4, fy + side * 3 - 1, 8, 2, ivory);
      box(fx - 1, fy + side * 3 - 1, 3, 2, '#ff614b');
      box(fx - 1 + side * 4, fy - 3, 2, 6, ivory);
      box(fx - 1.5 + side * 4.5, fy - 2, 3, 4, '#ff614b');
      // Thin streams and separate landing ripples at the fountain.
      for (let i = 0; i < 12; i++) {
        const f = (t * 1.35 + i / 12) % 1;
        box(173 + side * f * 11, 68 + 9 * f - 11 * Math.sin(Math.PI * f), 1.4, 2, i % 3 ? '#9eefff' : ivory);
      }
      const ripple = (t * 2 + side * 0.2) % 1;
      box(173 + side * 11 - ripple * 4, 78 + ripple, ripple * 8, 1, '#eaffffbb');
    }
    for (const x of [91, 133]) lamp(c, x, 46, 13, night);
    for (const x of [9, 91, 134, 216]) lamp(c, x, 86, 11, night * 0.8);
    lamp(c, 173, 74, 18, night * 0.9, 'ice');
    const glint = Math.max(0, Math.cos(t * 1.8)) ** 16;
    box(112 - 5 * glint, 10, 10 * glint, 1, ivory);
    box(111.5, 10 - 5 * glint, 1, 10 * glint, ivory);
  } else if (id === 'vice') {
    c.save();
    c.scale(1, marketScale);
    for (const x of [22, 104]) {
      c.save();
      c.translate(x, 14);
      c.rotate(t * (x === 22 ? 3 : 4));
      for (let i = 0; i < 4; i++) {
        box(-1, -5, 2, 4, '#adaebe');
        c.rotate(Math.PI / 2);
      }
      box(-1, -1, 2, 2, ivory);
      c.restore();
    }
    const beat = Math.floor(t * 5);
    for (const x of [6, 88]) {
      for (let j = 0; j < 7; j++) {
        const u = x + j * 6 + 2;
        const lit = (beat + j) % 3 === 0;
        box(u, 59, 2, 2, lit ? ivory : '#fa6391');
        if (lit) lamp(c, u + 1, 60, 7, night, 'rose');
      }
    }
    for (let i = 0; i < 8; i++) {
      const lit = (beat + i) % 4 === 0;
      box(53 + i * 4, 10, 2, 2, lit ? ivory : '#ff9961');
      box(81 - i * 4, 54, 2, 2, lit ? ivory : '#ff9961');
    }
    const pulse = 0.23 + night * 0.42 + Math.sin(t * 3) * 0.13;
    lamp(c, 72, 29, 17, pulse, 'rose');
    lamp(c, 64, 39, 17, pulse, 'ice');
    c.restore();
  } else if (id === 'airport') {
    // Landing sequence runs inward from both thresholds.
    for (const x of [63, 463]) {
      const k = Math.floor(t * 3) % 4;
      box(x + 2 + 4 * (x === 63 ? k : 3 - k), 2, 3, 3, '#fffde8');
    }
    for (const x of [231, 294]) {
      box(x + 8, 115 + Math.floor(t * .7) % 3 * 3, 8, 1, '#fff5c3');
    }
    for (let i = 0; i < 35; i++)
      box(16 + i * 15, 8, 2, 2, (i + Math.floor(t * 5)) % 4 ? '#8aeeee' : '#ffff80');
    for (let i = 0; i < 35; i++)
      box(16 + i * 15, 46, 2, 2, (i + Math.floor(t * 5)) % 4 ? '#8aeeee' : '#ffff80');
    if (night > 0) {
      // The chase lights follow the same cadence as the embedded runway strips.
      for (let i = 0; i < 35; i++) {
        const on = (i + Math.floor(t * 5)) % 4 === 0;
        for (const y of [9, 47]) lamp(c, 17 + 15 * i, y, on ? 7 : 4, night * (on ? 0.94 : 0.44), on ? 'amber' : 'ice');
      }
    }
    const wind = Math.sin(t * 1.25);
    for (let i = 0; i < 14; i++) {
      const y = 46 + 0.24 * i + Math.sin(t * 3 - i * 0.36) * i * 0.12 + wind;
      box(145 + i, y, 1.1, 5 - i * 0.22, i % 6 < 3 ? '#da4531' : ivory);
    }
    box(144, 45, 2, 2, Math.cos(t * 4) > 0 ? '#ffcd72' : '#c44c45');
    // Shuttle between the western apron and tower, clear of the service flight.
    const shuttle = Math.round(101 + 24 * Math.sin(t * 0.55));
    box(shuttle - 10, 65, 23, 2, '#28395866');
    panel(shuttle - 11, 54, 23, 11, '#ffd265');
    box(shuttle - 9, 55, 19, 1, ivory);
    for (let j = 0; j < 5; j++) box(shuttle - 9 + j * 4, 57, 3, 4, '#34597c');
    for (const d of [-8, 5]) {
      box(shuttle + d, 63, 4, 4, ink);
      box(shuttle + d + 1, 64, 2, 2, '#8499aa');
    }
    box(shuttle + (Math.cos(t * 0.55) > 0 ? 9 : -11), 61, 2, 2, ivory);
    // Sweeping radar arm and a flexible windsock above the observation deck.
    const tip = 144 + Math.sin(t * 2.7) * 11;
    box(144, 51, 1, 6, ink);
    box(144, 51, tip - 144, 2, '#f9fcff');
    box(tip, 50, 2, 2, Math.cos(t * 2.7) > 0 ? '#ff7850' : '#ffc992');
    box(509, 51, 1, 17, ink);
    for (let j = 0; j < 12; j++)
      box(510 + j, 51 + j * 0.25 + Math.sin(t * 3 + j * 0.37), 1, 5 - j * 0.2, j % 6 < 3 ? ivory : '#ed6234');
    // The baggage train backs into the freight hall with the same hitch
    // geometry on both legs. Suitcases sit inside the cart side rails.
    const tug = Math.round(38 + 68 * (0.5 - 0.5 * Math.cos(t * 0.46)));
    box(tug - 31, 121, 29, 2, ink);
    for (const dx of [-33, -20]) {
      const x = tug + dx;
      panel(x, 119, 11, 5, '#8eabbc');
      for (let j = 0; j < 2; j++) {
        const u = x + 1 + j * 5;
        box(u + 1, 115 + j, 2, 2, ink);
        box(u, 116 + j, 4, 5, j ? '#d97645' : '#74d5bc');
        box(u, 123, 3, 2, ink);
      }
      box(x + 1, 121, 9, 1, ivory);
    }
    panel(tug - 7, 118, 14, 6, '#fec664');
    panel(tug - 4, 113, 8, 7, '#65b4ce');
    box(tug - 1, 111, 2, 2, t % 1 < 0.45 ? '#ffe678' : '#d75739');
    box(tug + 5, 119, 2, 2, '#fffa8a');
    for (const dx of [-5, 2]) box(tug + dx, 123, 3, 2, ink);
    if (night > 0) {
      c.save();
      c.globalAlpha *= night;
      for (const u of [20, 72, 145, 190, 354, 406, 486]) {
        const y = u === 145 ? 78 : u < 100 ? 94 : 85;
        const light = c.createRadialGradient(u, y, 0, u, y, 18);
        light.addColorStop(0, '#ffec9c89');
        light.addColorStop(1, '#ffd45a00');
        box(u - 18, y - 18, 36, 36, light);
      }
      for (const x of [6, 535]) {
        for (let y = 13; y < 44; y += 5) box(x, y, 2, 3, x === 6 ? '#65ffc2' : '#ff7761');
      }
      c.restore();
    }
  } else if (id === 'base') {
    for (let i = 0; i < 26; i++) {
      const y = 6 + (Math.sin(t * 4 - i / 5) * i) / 10;
      box(76 + i, y, 1, 13, '#334f55');
      box(76 + i, y + 5, 1, 3, '#ffd678');
    }
    // Parade ground with a parked tracked display, a target board and cadets.
    panel(122, 91, 20, 15, '#524b46');
    for (const [radius, color] of [[6, ivory], [4, '#d54743'], [2, ivory]] as const) {
      c.fillStyle = color;
      c.beginPath();
      c.arc(132, 98, radius, 0, Math.PI * 2);
      c.fill();
    }
    paradeDisplay(c, t);
    for(let i=0;i<3;i++){
      const phase=t*1.12+i*.07;
      const x=45+i*9+1.6*Math.sin(phase);
      const step=Math.sin(phase*6);
      c.save();
      c.translate(x,116);
      c.scale(.72,.72);
      box(-6,-1,13,2,'#24243360');
      for(const d of [-1,1]){
        const lift=Math.max(0,step*d*2);
        box(d*2-1,-6,3,5-lift,'#343c37');
        box(d*2-1,-2-lift,3.5,2,ink);
        box(d*5-1,-11+step*d,2,5,'#546248');
        box(d*5-1,-7+step*d,2,2,'#d58f66');
      }
      panel(-4,-12,9,7,'#68774f');
      box(-3,-8,7,1.3,ink);
      box(-1,-8,2,1.3,'#ffd265');
      box(1,-11,2,2,'#bac478');
      c.translate(0,-Math.abs(step)*.65);
      panel(-4,-18,9,7,i===1?'#bd7956':'#f1bc86');
      for(const u of [-2,2])box(u,-15,1,2,ink);
      box(-1,-12,2,.8,'#89473c');
      panel(-5,-21,11,5,'#516044');
      box(-4,-20,8,1,'#94a36c');
      box(-1,-20,2,3,'#ffd265');
      box(-4,-17,9,1.4,ink);
      c.restore();
    }
    const cart=yardCart(t);
    c.save();
    c.translate(cart,116);
    c.scale(Math.sin(t*1.1)>0?-1:1,1);
    box(-10,-1,20,2,'#26243470');
    panel(-10,-9,20,7,'#8a974f');
    panel(-9,-12,9,6,'#526346');
    for(let i=0;i<3;i++)box(-8+i*3,-11,1,4,'#a5ad77');
    panel(0,-14,8,9,'#667548');
    box(1,-13,5,5,'#345367');box(1,-13,4,1.5,'#acddde');
    box(2,-7,3,1,ivory);
    box(8,-7,2,2,'#ffec9d');
    for(const x of [-6,6]){
      panel(x-2.5,-5,5,5,ink);
      box(x-1.3,-4,2.6,2.6,'#9b9b81');
      box(x,-3,1,1,ink);
    }
    box(2,-16,2,2,Math.sin(t*7)>0?ivory:'#ff952c');
    c.restore();
  } else if (id === 'trailers') {
    const warmth = c.createRadialGradient(42, 97, 3, 42, 97, 18 + Math.sin(t * 9));
    warmth.addColorStop(0, '#ffaf45ad');
    warmth.addColorStop(1, '#ff883300');
    box(22, 77, 40, 40, warmth);
    for (let i = 0; i < 5; i++) {
      const v = (i / 5 + t * 0.35) % 1;
      box(41 + 5 * v + Math.sin(v * 8), 89 - 13 * v, 2 + v * 3, 2, '#efe2cd68');
      box(106 + Math.cos(v * 6), 88 - 5 * v, 1, 1.4, '#ffffedbb');
    }
    for(const x of [55,91])lamp(c,x,103,10,night*(.9+.1*Math.sin(t*5+x)));
    for (let i = 0; i < 7; i++) {
      const u = (i / 7 + t * 0.85) % 1;
      box(40 + Math.sin(7 * u + i) * 3, 99 - u * 13, 5 - u * 4, 6 - 4 * u, u < 0.46 ? '#fa6431' : '#ffe987');
      box(42 + 4 * Math.sin(i + u * 5), 86 - 9 * u, 1, 1, '#ffcb62');
    }
    for (let i = 0; i < 26; i++) {
      const x = 9 + i * 5, y = 67 + Math.round(9 * Math.sin(((i * 5) / 132) * Math.PI));
      const hue = (i + Math.floor(t * 2)) % 3;
      box(x, y, 2, 2, ['#ff6756', ivory, '#71fced'][hue]);
      lamp(c, x + 1, y + 1, 6, night * 0.85, hue === 2 ? 'ice' : hue === 1 ? 'amber' : 'rose');
    }
    for (const x of [42, 107]) {
      panel(x - 3, 34, 6, 4, '#ffdc9a');
      lamp(c, x, 36, 12, night);
      lamp(c, x, 69, 13, night * 0.5);
    }
  } else if (id === 'borough') {
    for (let i = 0; i < 3; i++) {
      const y = (t * 8 + i * 5) % 15;
      c.globalAlpha = 0.4 - y / 38;
      box(20 + Math.sin(y * 0.44) * 2, 14 - y, 4 + y * 0.3, 3, '#ece8db');
    }
  } else if (id === 'redstreet') {
    for (let i = 0; i < 14; i++)
      box(9 + i * 10, 110, 3, 2, (i + Math.floor(t * 5)) % 3 === 0 ? ivory : '#ff87c3');
    c.globalAlpha = 0.6 + 0.35 * Math.sin(t * 3);
    for (const x of [8, 46, 100, 138]) box(x, 46, 2, 60, '#ff5294');
  }
}

export function eastArt(c: C, id: string, x: number, y: number, w: number, h: number, t: number, open = 0, night = 0, visitor?: WindowVisit) {
  const { art: [width, height], door: doorway } = eastLots[id];
  let sprite = walls.get(id);
  if (!sprite) {
    sprite = document.createElement('canvas');
    sprite.width = width * 3;
    sprite.height = height * 3;
    beginWindows(sprite, id);
    const g = sprite.getContext('2d')!;
    g.scale(3, 3);
    g.save();
    if (id === 'base' || id === 'vice') {
      courtyard(g, id);
      g.scale(1, id === 'base' ? 0.78 : marketScale);
    }
    switch (id) {
      case 'island':
        estate(g);
        break;
      case 'vice':
        alley(g);
        tag(g, 105, 73, '#ffb8ec', 'V!CE');
        break;
      case 'airport':
        terminal(g);
        break;
      case 'base':
        depot(g);
        break;
      case 'trailers':
        park(g);
        break;
      case 'borough':
      case 'redstreet':
        block(g, id === 'redstreet');
        if (id === 'borough') {
          tag(g, 31, 133, '#aaffef', 'IRON');
          tag(g, 116, 133, '#ffbe6e', 'B-07');
        }
        break;
      default:
        return;
    }
    g.restore();
    const [u,v,span,high] = doorway;
    streetDoor(g,id,u,v,span,high,0);
    entranceSteps(g,id,u,v+3,span+1);
    walls.set(id, sprite);
  }
  c.save();
  c.translate(x - w / 2, y - h);
  c.scale(w / width, h / height);
  paintWindows(c, sprite, 0, 0, width, height, t, night, visitor);
  c.drawImage(sprite, 0, 0, width, height);
  motion(c, id, t, night);
  if (open > 0) {
    const [u, v, span, high] = doorway;
    c.globalAlpha = 1;
    streetDoor(c,id,u,v,span,high,open);
  }
  c.restore();
  if (id === 'vice' || id === 'redstreet') {
    c.save();
    c.translate(x, y);
    leafletStand(c, t, id === 'vice');
    c.restore();
  }
}

export const isEast = (id: string) => Object.hasOwn(eastLots, id);

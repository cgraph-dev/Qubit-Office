import { appearanceFromSeed, characterSprite, poseFrameDuration, type Dir, type Pose } from '../../art';
import { tools } from './horticulture';

type C = CanvasRenderingContext2D;
const ink = '#382d44',
  cream = '#fff2d1',
  bark = '#734039',
  aqua = '#24b2b0';

// Paint the timber, thatch and glass into the shared sand cache.
export function beachBar(c: C) {
  const { box: r, oval, stroke } = tools(c);
  oval(295, 92, 75, 12, '#a869494f');
  for (let y = 73; y < 102; y += 5) {
    r(226, y, 132, 5, bark);
    r(227, y, 130, 4, '#c87b50');
    r(227, y, 130, 1, '#e99f65');
    for (let x = 229; x < 355; x += 31) r(x, y + 2, 1, 1, bark);
  }
  r(236, 27, 112, 58, ink);
  r(239, 30, 106, 52, '#602f3d');
  for (let x = 240; x < 345; x += 7) r(x, 31, 5, 33, '#794039');
  for (const x of [236, 273, 306, 340]) {
    r(x, 29, 8, 54, ink);
    r(x + 1, 30, 6, 51, '#a55336');
    r(x + 2, 30, 2, 51, '#ec9f4b');
    for (const y of [41, 58, 75]) r(x + 1, y, 6, 2, bark);
  }
  // Two backlit cabinets with tiny glass bottles and contrasting paper labels.
  for (const x of [244, 314]) {
    r(x, 38, 26, 24, ink);
    for (const y of [40, 51]) {
      r(x + 1, y, 24, 9, '#b85a42');
      r(x, y + 9, 26, 1, '#ffb573');
      for (let j = 0; j < 5; j++) {
        const a = x + 1 + j * 5,
          color = [aqua, '#ec6145', '#adc550', '#9c87dc', '#fbbb36'][j];
        r(a + 1, y + (j % 3), 2, 5, color);
        r(a, y + 3 + (j % 3), 4, 6 - (j % 3), color);
        r(a, y + 6, 4, 2, cream);
        r(a, y + 4, 1, 2, '#fff5c679');
      }
    }
  }
  // Sawtooth eaves, overlapping courses, bamboo ridge and a pineapple crest.
  for (let i = 0; i < 32; i++) {
    const x = 228 + i * 4,
      dy = (i * 3) % 5;
    r(x, 27, 5, 10 + dy, bark);
    r(x, 26, 4, 9 + dy, '#d17b36');
    r(x + 1, 26, 1, 8 + dy, '#ffdb71');
  }
  for (let row = 0; row < 3; row++) {
    const start = 243 - row * 7,
      y = 7 + row * 7;
    r(start - 2, y - 1, (292 - start) * 2 + 4, 10, bark);
    for (let x = start; x < 584 - start; x += 4) {
      const n = (x + row) % 3;
      r(x, y, 4, 9 + n, ['#ffc053', '#ed983a', '#f9ac39'][n]);
      r(x, y + 1, 1, 7 + n, '#ffe881');
      r(x + 3, y + 6, 1, 4, '#a55531');
    }
  }
  r(242, 5, 100, 4, bark);
  r(243, 6, 98, 1, '#facb72');
  oval(292, 20, 16, 15, ink);
  oval(292, 20, 14, 13, '#ffe492');
  oval(292, 20, 12, 11, '#09676f');
  oval(292, 23, 6, 7, '#ffad31');
  for (const x of [289, 293]) stroke('M' + x + ' 19l3 3 -3 3 3 3', 1, '#c96932');
  stroke('M286 12l6 6 6 -6M292 10v8', 3, '#9ed043');
  stroke('M233 29Q291 51 351 29', 1, ink);
  for (let i = 0; i < 11; i++) {
    const x = 237 + i * 11,
      y = 41 - Math.round((i - 5) ** 2 * 0.38);
    oval(x, y, 3, 3, ink);
    oval(x, y, 2, 2, [cream, '#fa6e70', '#45f6c6'][i % 3]);
    r(x - 1, y - 1, 1, 1, '#fff');
  }
  for (const x of [228, 355]) {
    // Leafy planters flanking the decking
    oval(x, 90, 8, 3, bark);
    r(x - 5, 81, 11, 9, '#b45338');
    r(x - 7, 79, 15, 4, ink);
    r(x - 6, 80, 13, 2, '#f88646');
    for (const d of [-1, 1]) {
      stroke('M' + x + ' 79l' + 5 * d + ' -8 ' + 5 * d + ' -1', 4, '#23734a');
      stroke('M' + x + ' 79l' + 2 * d + ' -12', 3, '#6dba42');
    }
  }
}

function resident(
  c: C,
  seed: number,
  x: number,
  y: number,
  dir: Dir,
  pose: Pose,
  t: number,
  look: 'f' | 'm',
) {
  const s = characterSprite({
    appearance: appearanceFromSeed(seed, { look }),
    dir,
    pose,
    seated: false,
    frame: Math.floor((t * 1000) / poseFrameDuration(pose)),
  });
  c.drawImage(s.canvas, Math.round(x) - s.ax, Math.round(y) - s.ay);
}

function drink(c: C, x: number, y: number) {
  const { box: r, oval } = tools(c);
  r(x, y, 8, 9, ink);
  r(x + 1, y + 1, 6, 7, '#ff734d');
  r(x + 1, y + 1, 6, 3, '#ffe671');
  r(x + 2, y + 1, 1, 6, cream);
  r(x + 5, y - 4, 1, 6, aqua);
  r(x + 5, y - 4, 3, 1, aqua);
  oval(x, y, 3, 3, '#93d944');
  oval(x, y, 2, 2, cream);
}

// Adult holidaymakers reclining on fringed towels, in one-piece swimsuits.
function sunbathe(c: C, x: number, y: number, t: number, alt: boolean) {
  const { box: r, oval } = tools(c);
  c.save();
  c.translate(x, y);
  if (alt) c.scale(-1, 1);
  const skin = alt ? '#a9593e' : '#fab17b';
  const hair = alt ? '#352535' : '#783731';
  const suit = alt ? '#ffb337' : '#1c6aa1';
  oval(2, 3, 26, 11, '#82463245');
  r(-22, -9, 44, 18, alt ? '#168990' : '#de5060');
  for (const d of [-1, 1]) {
    for (let j = -9; j < 10; j += 3) r(d * 23 - 1, j, 3, 1, cream);
    r(d * 19, -9, 2, 18, cream);
    r(d * 16, -9, 1, 18, cream);
  }
  oval(-11, 0, 8, 7, hair);
  oval(-14, -5, 4, 3, hair);
  oval(-10, 0, 5, 5, skin);
  r(-12, -5, 3, 10, ink);
  r(-13, -4, 4, 3, ink);
  r(-13, 1, 4, 3, ink);
  r(-12, -3, 1, 1, cream);
  r(-12, 2, 1, 1, cream);
  r(-7, -1, 2, 2, '#8e3f36');
  const bob = Math.sin(t * 2 + x) > 0.5 ? 1 : 0;
  for (const d of [-1, 1]) {
    r(-5, d * 5 - 1 + bob, 10, 3, skin);
    r(4, d * 2 - 1, 11, 3, skin);
    r(14, d * 2 - 1 - (d === -1 ? 1 : 0), 3, 4, skin);
  }
  r(-5, -4 + bob, 11, 9 - bob, suit);
  r(-4, -4 + bob, 9, 1, cream);
  r(1, -4 + bob, 2, 9 - bob, '#fff3ce');
  c.restore();
}

// Front crawl with alternating recovery, a submerged kicking leg and a broken wake.
function swimmer(c: C, t: number, x: number, y: number, cap: string) {
  const { box: r, oval, stroke } = tools(c);
  const phase = t * 5,
    skin = '#cf8059';
  c.save();
  c.translate(Math.round(x + 48 * Math.sin(t * 0.4)), y + Math.round(2 * Math.sin(phase)));
  if (Math.cos(t * 0.4) < 0) c.scale(-1, 1);
  oval(-5, 2, 18, 4, '#13789999');
  r(-17, 1, 12, 3, '#77dbdd');
  oval(-3, 0, 8, 4, '#226f90');
  const elbow = Math.round(Math.cos(phase) * 7);
  const lift = Math.round(Math.sin(phase) * 8);
  stroke('M0 0L' + elbow + ' ' + lift + 'l6 3', 3, skin);
  oval(5, -2, 5, 5, skin);
  oval(4, -4, 5, 4, cap);
  r(5, -4, 5, 2, ink);
  r(7, -4, 1, 1, cream);
  for (let i = 0; i < 8; i++) {
    const p = (t * 13 + i * 5) % 32;
    r(11 - Math.floor(p), 2 + Math.round(3 * Math.sin(i + phase)), (i % 4) + 1, 1, '#d1fff5');
  }
  c.restore();
}

export function beachLife(c: C, t: number) {
  const { box: r, oval } = tools(c);
  resident(c, 319, 292 + 5 * Math.sin(t), 68, 'down', 'stand', t, 'm');
  r(233, 63, 117, 24, ink);
  for (let x = 236; x <= 342; x += 7) {
    r(x, 68, 6, 16, '#12747b');
    r(x, 69, 2, 14, aqua);
  }
  r(231, 62, 121, 7, bark);
  r(231, 62, 121, 4, '#ffa960');
  r(231, 62, 121, 1, cream);
  for (const x of [253, 291, 329]) {
    r(x - 2, 89, 5, 10, ink);
    r(x - 9, 98, 18, 2, ink);
    oval(x, 88, 10, 5, ink);
    oval(x, 86, 9, 4, '#d75055');
    oval(x, 85, 8, 3, '#ff8762');
  }
  for (let i = 0; i < 6; i++)
    oval(246 + (i % 3) * 5, 61 - Math.floor(i / 3) * 4, 3, 3, i % 2 ? '#f69d25' : '#bfcc37');
  r(241, 61, 20, 3, bark);
  drink(c, 324, 54);
  sunbathe(c, 230, 151, t, false);
  sunbathe(c, 332, 148, t, true);
  swimmer(c, t, 89, 198, '#ff6545');
  swimmer(c, t + 7, 292, 209, '#ffdc50');
}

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

export function beachLife(c: C) {
  const { box: r, oval } = tools(c);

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

}

export type BeachAction = 'rest' | 'juice' | 'swim' | 'incident' | 'staff' | 'intervene';

function shouting(c: C, x: number, y: number, t: number) {
  const { box: r } = tools(c);
  const reach = 2 + Math.floor(1.5 + Math.sin(t * 6) * 1.5);
  for (const d of [-1, 0, 1]) {
    r(x, y + d * 3, reach, 2, '#c72f40');
    r(x + reach, y + d * 4, reach, 2, '#c72f40');
  }
}

// Warning marks describe the incident without assigning misconduct to a session.
export function beachAction(c: C, action: BeachAction, t: number, elapsed: number, size?: readonly [number, number]) {
  if (action === 'juice' && elapsed >= 1.8) drink(c, 302, 54 + Math.round(21 * Math.min(1, elapsed - 1.8)));
  if (action !== 'incident') return;
  const { box: r, oval } = tools(c);
  {
    // Cutaway to the prison overlooking the beach. The red call marks
    // represent the unwanted chanting without repeating it in text or audio.
    r(9, 6, 90, 50, ink);
    r(11, 8, 86, 46, '#818399');
    for (let y = 10; y < 53; y += 7) for (let x = 12; x < 87; x += 14) r(x, y, 13, 4, '#a9b0ba');
    for (const x of [19, 58]) {
      r(x, 14, 30, 32, ink);
      r(x + 2, 16, 26, 27, '#464866');
      const bob = Math.round(Math.sin(t * 5 + x));
      oval(x+14,29+bob,8,9,'#c78159');
      oval(x+14,23+bob,8,4,ink);
      r(x+9,27+bob,3,2,ink);
      r(x+17,27+bob,3,2,ink);
      oval(x+15,33+bob,3,2+bob,ink);
      r(x+6,37,18,6,'#eb753b');
      for (let i = 3; i < 30; i += 8) r(x + i, 14, 2, 31, ink);
      r(x - 1, 45, 33, 3, cream);
      shouting(c, x + 21, 31, t);
    }
  }
  for (const x of [221, 344]) {
    r(x - 2, 130, 6, 11, ink);
    r(x, 131, 2, 5, cream);
    r(x, 138, 2, 2, cream);
    shouting(c, x + 5, 135, t);
  }
}

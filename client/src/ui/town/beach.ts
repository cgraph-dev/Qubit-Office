import { tools } from '../../world/render/drawingTools';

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
export function beachAction(c: C, action: BeachAction, t: number, elapsed: number) {
  if (action === 'juice' && elapsed >= 1.8) drink(c, 302, 54 + Math.round(21 * Math.min(1, elapsed - 1.8)));
  if (action !== 'incident') return;
  const { box: r } = tools(c);
  for (const x of [221, 344]) {
    r(x - 2, 130, 6, 11, ink);
    r(x, 131, 2, 5, cream);
    r(x, 138, 2, 2, cream);
    shouting(c, x + 5, 135, t);
  }
}

// Keep the volleyball rectangle, rescue landing and swim trail unobstructed.
// Static art is baked with the sand, moving parts use the existing scene clock.
export function beachFacilities(c: C) {
  const { box, oval, stroke } = tools(c);
  // Two curtained day beds with a scalloped awning on the back terrace.
  for (const x of [51, 101]) {
    oval(x + 21, 26, 23, 3, '#86403563');
    box(x, 6, 43, 21, ink);
    box(x + 2, 8, 39, 17, '#186377');
    for (const dx of [3, 32]) {
      box(x + dx, 9, 8, 16, '#6dd9ce');
      box(x + dx + 2, 9, 2, 15, cream);
      box(x + dx, 16, 8, 2, '#ffc35d');
    }
    box(x + 10, 20, 23, 6, bark);
    box(x + 10, 18, 23, 5, cream);
    box(x + 12, 16, 7, 5, '#fd7966');
    box(x + 23, 16, 7, 5, '#ffa05b');
    box(x - 1, 2, 45, 8, ink);
    for (let j = 0; j < 7; j++) {
      const col = j % 2 ? cream : '#ed6258';
      box(x + j * 6, 3, 6, 6, col);
      oval(x + j * 6 + 3, 9, 3, 2, col);
    }
  }
  // An accessible timber approach and brass beach compass.
  for (let i = 0; i < 13; i++) {
    box(158, i * 2, 31, 2, bark);
    box(159, i * 2, 29, 1.65, i % 2 ? '#f5bc76' : '#dda365');
  }
  oval(173, 13, 9, 9, ink);
  oval(173, 13, 8, 8, '#20848e');
  stroke('M173 5L175 11L180 13L175 15L173 21L171 15L166 13L171 11Z', 1.3, cream);
  // Waxed longboards in a timber rack below the west palm.
  for (const x of [7, 29]) box(x, 71, 3, 21, bark);
  for (const [j, col] of [aqua, '#ef554b', '#ffbc49'].entries()) {
    const x = 12 + j * 7;
    oval(x, 76, 4, 15, ink);
    oval(x, 76, 3, 14, col);
    box(x, 64, 1, 24, cream);
    box(x - 3, 70 + j, 6, 3, cream);
  }
  box(6, 83, 27, 4, bark);
  box(6, 83, 27, 1, '#ffc469');
  // Rescue kayak, double paddle and a folded picnic blanket with cooler.
  oval(54, 158, 21, 5, '#96514a88');
  oval(53, 156, 20, 5, ink);
  oval(53, 155, 19, 4, '#fa6432');
  oval(53, 155, 8, 3, '#50394b');
  stroke('M39 149L66 162', 1.4, cream);
  for (const [x, y] of [[39, 149], [66, 162]]) oval(x, y, 3, 1.8, '#1b777d');
  box(73, 149, 21, 12, '#a95850');
  for (let i = 0; i < 7; i++) box(73 + i * 3, 148, 3, 12, i % 2 ? cream : '#ed6056');
  box(87, 147, 11, 9, ink);
  box(88, 149, 9, 6, '#2da7b7');
  box(87, 147, 11, 3, cream);
  box(91, 149, 3, 3, '#ffbe49');
  // Outdoor rinse station and slatted drain on the east edge.
  box(362, 96, 19, 9, bark);
  for (let i = 0; i < 6; i++) box(363 + i * 3, 97, 2, 7, '#daa568');
  stroke('M377 98V72H367V76', 3, ink);
  stroke('M376 98V73H367', 1, cream);
  box(363, 75, 9, 3, '#29768c');
  box(375, 86, 4, 3, '#ef6358');
  // Twin nautical lanterns on the bar terrace.
  for (const x of [229, 356]) {
    box(x - 1, 45, 2, 39, bark);
    box(x - 4, 43, 8, 12, ink);
    box(x - 3, 45, 6, 8, '#ffaf45');
    box(x - 1, 45, 2, 8, cream);
    box(x - 5, 42, 10, 2, '#1c6f7a');
  }
}

export function beachSignals(c: C, t: number) {
  const { box, oval } = tools(c);
  box(9, 85, 1.5, 22, ink);
  for (let i = 0; i < 13; i++) {
    const y = 86 + Math.sin(t * 3 - i * .45) * i * .14;
    box(10 + i, y, 1.1, 4, '#eb4946');
    box(10 + i, y + 4, 1.1, 3, '#ffe180');
  }
  for (let i = 0; i < 8; i++) {
    const fall = (i * 7 + t * 22) % 20;
    box(364 + i % 6, 79 + fall, 1, 2, '#c2faff');
  }
  // A pair of hermit crabs scuttle along the tideline.
  for (const x of [153, 206]) {
    const u = x + Math.sin(t * .7 + x) * 7;
    oval(u, 161, 4, 1, '#914a43aa');
    oval(u, 159, 3, 2, '#c93b30');
    for (const d of [-1, 1]) {
      box(u + d, 156, 1, 2, ink);
      box(u + d * 4, 157 + Math.sin(t * 5 + d), 2, 2, '#f14d39');
    }
  }
}

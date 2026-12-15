import { swimmer } from './summer';
import { dockCart } from './localVisits';
import { dispatchAt } from './dispatch';
import { crossing } from './yacht';
import { cityHeight } from './geography';
import { propSprite } from '../../world/render/props';
type C = CanvasRenderingContext2D;
const ink = '#192a49',
  pale = '#fff4d1',
  sun = '#ffbe49';
function pen(c: C) {
  return (x: number, y: number, w: number, h: number, col: string) => {
    c.fillStyle = col;
    c.fillRect(x, y, w, h);
  };
}
export function tide(c: C, w: number, h: number, t: number) {
  const r = pen(c);
  for (let y = 0; y < h; y += 8) {
    const drift = Math.sin(t * 1.6 + y * 0.15) * 3;
    for (let x = -15 + (y % 16 ? 8 : 0); x < w; x += 16) {
      const a = x + drift,
        b = y + 1.5 * Math.sin(t * 2 + x * 0.14);
      r(a, b, 8, 1, '#93ffed55');
      r(a + 7, b + 1, 3, 1, '#93ffed50');
      r(a + 10, b + 2, 5, 1, '#93ffed45');
      r(a + 3, b + 3, 8, 2, '#04479024');
      if (Math.cos(0.4 * x + y + t * 3) > 0.91) r(a, b, 5, 1.3, '#ecffffbf');
    }
  }
}
export function dock(c: C) {
  const r = pen(c);
  // The receiving yard opens onto a continuous timber apron. Keep the centre
  // gate and the three finger piers clear for the walking network.
  r(4, 659, 308, 113, '#544959');
  for (let y = 660; y < 769; y += 7)
    for (let x = 5; x < 306; x += 14) r(x, y, 13.7, 6.6, (x + y) % 3 ? '#a69988' : '#b2a593');
  for (const x of [72, 148, 240]) {
    r(x - 37, 691, 76, 45, '#46304255');
    r(x - 36, 683, 72, 48, ink);
    r(x - 35, 685, 70, 44, '#985449');
    for (let i = 0; i < 10; i++) {
      r(x - 34, 689 + 4 * i, 68, 0.65, '#582f42');
      for (let j = 0; j < 6; j++) r(x - 33 + j * 11 + (i % 2) * 4, 690 + 4 * i, 0.7, 3, '#562d3e99');
    }
    for (const d of [-1, 1]) {
      const u = x + d * 23;
      r(u - 7, 704, 14, 13, ink);
      for (let j = 0; j < 3; j++)
        for (let k = 0; k < 2; k++) r(u - 6 + j * 4, 705 + k * 6, 3, 5, k ? '#6da4b1' : '#bad7d4');
      r(u - 8, 717, 16, 2, '#d7ab7b');
    }
    r(x - 13, 703, 26, 27, ink);
    // Recessed loading bay. The shutter moves on the same clock as its porter.
    r(x - 11, 704, 22, 24, '#302941');
    r(x - 11, 725, 22, 4, '#79595a');
    for (const [dx,y] of [[-10,717],[-1,717],[-6,708]]) {
      r(x + dx, y, 9, 9, ink);
      r(x + dx + 1, y + 1, 7, 7, '#ac6441');
      r(x + dx + 1, y + 1, 7, 1, '#ffe2a1');
      r(x + dx + 4, y + 1, 1, 7, '#ebaa60');
    }
    for (const dx of [-33, 30]) {
      r(x + dx, 693, 3, 37, '#573240');
      r(x + dx, 694, 1, 35, '#e78f64');
      for (let i = 0; i < 6; i++) r(x + dx - 1, 696 + i * 6, 4, 2, '#c99473');
    }
    r(x - 13, 729, 26, 2, '#5d5059');
    r(x - 35, 690, 70, 9, '#301e3699');
    r(x - 37, 665, 74, 28, ink);
    r(x - 36, 666, 72, 24, '#354362');
    for (let i = -35; i < 36; i += 4) {
      r(x + i, 667, 3.5, 23, x === 148 ? '#53698a' : '#506077');
      r(x + i, 667, 0.8, 23, '#94aec4');
    }
    r(x - 37, 665, 74, 2, '#adc2cc');
    r(x - 36, 690, 72, 1.3, '#bacbd3');
    for (const dx of [-20, 8]) {
      r(x + dx + 2, 675, 14, 9, '#17243a88');
      r(x + dx, 672, 12, 9, ink);
      for (let j = 0; j < 3; j++) r(x + dx + 1 + j * 3.5, 673, 3, 6, '#95c5d6');
    }
    // Stepped brick gables let the hoist beam project over the loading door.
    const tiers = x===148 ? 7 : 5;
    for(let i=0;i<tiers;i++){
      const u=x-17+i*2, y=694-i*4, w=34-i*4;
      r(u+3,y+1,w,5,'#11143355');
      r(u,y-5,w,6,ink);
      r(u+1,y-4,w-2,6,i%2?'#a45040':'#b55e43');
      r(u,y-5,w,1.3,'#f3ce92');
      r(u+2,y-2,w-4,.65,'#663743');
    }
    for (const u of [x-8,x+4]){
      r(u,683,5,9,ink);
      r(u+1,684,3,7,'#f5bc77');
      r(u+1,686,3,1,'#665050');
    }
    r(x-1,676,3,9,ink);
    r(x-1,677,2,5,'#d99956');
    r(x-2,682,5,2,ink);
    r(x - 12, 695, 24, 7, ink);
    for (let i = 0; i < 3; i++) r(x - 10 + i * 7, 696, 6, 4, i === 1 ? '#fff5b4' : sun);
  }
  for (const [x, y, i] of [
    [15, 738, 1],
    [43, 740, 2],
    [92, 736, 0],
    [179, 737, 1],
    [205, 738, 2],
    [258, 739, 0],
    [16, 750, 3],
    [94, 748, 2],
    [181, 749, 3],
    [259, 751, 1],
  ]) {
    r(x + 2, y + 3, 26, 13, '#442e4077');
    r(x, y, 26, 14, ink);
    r(x + 1, y + 1, 24, 12, ['#c65037', '#177b7d', '#dc8b37', '#37628c'][i]);
    for (let j = 0; j < 8; j++) r(x + 1 + j * 3, y + 1, 1, 11, '#21152f66');
    r(x + 1, y + 1, 24, 4, '#ffe9c555');
    r(x + 1, y + 5, 24, 1, ink);
  }
  pier(c, 14, 767, 302, 767);
  // Mooring barrels, tied rope and a pallet of fish boxes along the wharf.
  for (const [x, y] of [
    [85, 778],
    [131, 819],
    [227, 783],
  ]) {
    const end = x === 85 ? 72 : x === 131 ? 148 : 240;
    r(Math.min(x - 8, end), y - 6, Math.abs(end - x) + 8, 13, ink);
    for (let i = 0; i < 6; i++)
      r(Math.min(x - 7, end), y - 5 + 2 * i, Math.abs(end - x) + 7, 1.8, i % 2 ? '#ad663c' : '#d18b52');
    r(x - 6, y - 5, 12, 10, ink);
    for (let j = 0; j < 4; j++) r(x - 5, y - 4 + j * 2, 10, 1.6, j % 2 ? '#cc8c53' : '#edad70');
    for (const d of [-1, 1]) {
      r(x + d * 4, y - 4, 1, 8, '#623d37');
      r(x + d * 4, y - 4, 1, 0.8, pale);
    }
    for (const u of [x - 6, x + 1]) {
      r(u, y - 11, 6, 9, ink);
      r(u + 1, y - 10, 4, 7, '#a3623a');
      r(u + 1, y - 10, 4, 2, '#fcc77b');
      r(u + 1, y - 6, 4, 1, ink);
    }
  }
  for (const [x, y] of [
    [72, 787],
    [148, 797],
    [240, 814],
  ]) {
    c.strokeStyle = '#ffdc96';
    c.lineWidth = 0.85;
    c.beginPath();
    c.moveTo(x + 6, y - 16);
    c.quadraticCurveTo(x + 11, y - 9, x + 6, y);
    c.stroke();
  }
  // Braced crane legs and elevated operator cabins, mirrored away from the access path.
  for (const [x, d] of [
    [14, 1],
    [300, -1],
  ]) {
    c.save();
    c.translate(x, 711);
    c.scale(d, 1);
    r(-7, -27, 14, 78, ink);
    r(-5, -25, 10, 74, '#b46937');
    for (let j = 0; j < 11; j++) {
      r(-5, -24 + j * 6, 10, 1.5, sun);
      for (let k = 0; k < 5; k++) r(-5 + 2 * k, -23 + j * 6 + (j % 2 ? k : 4 - k), 2, 1.5, sun);
    }
    r(-10, -36, 65, 11, ink);
    r(-9, -35, 63, 8, sun);
    for (let j = 0; j < 10; j++) r(-8 + j * 6, -34, 4, 5, '#80543c');
    r(-8, -27, 18, 16, ink);
    r(-7, -26, 16, 14, sun);
    r(-6, -25, 14, 8, '#428199');
    r(-6, -25, 14, 2, '#b2eeed');
    c.restore();
  }
}
function quayLife(c: C, t: number) {
  // Automated transfer carts leave the pedestrian routes to visiting sessions.
  const r = pen(c);
  function cart(x: number, y: number, loaded: boolean) {
    r(x - 6, y, 13, 2, '#20233960');
    r(x - 5, y - 3, 11, 4, ink);
    r(x - 6, y - 5, 13, 4, ink);
    r(x - 5, y - 4, 11, 2, sun);
    r(x + 3, y - 4, 2, 1, Math.sin(t * 5 + x) > 0 ? '#99ffe7' : '#247875');
    if (!loaded) return;
    r(x - 4, y - 11, 9, 7, ink);
    r(x - 3, y - 10, 7, 5, '#ba7953');
    r(x - 3, y - 10, 7, 2, '#ffcb88');
    r(x, y - 10, 1, 5, pale);
  }
  const call = dispatchAt('depot', t).stop;
  const pickup = Math.max(0, 1 - Math.abs(call - 2) / 4);
  cart(224 + pickup * 39, 659, call >= 2 && pickup > 0);
  // A wind front travels east across the three warehouse pennants.
  for (const x of [72, 148, 240]) {
    const mast = x - 28;
    r(mast, 652, 1.5, 17, ink);
    r(mast - 0.5, 651, 2.5, 2, sun);
    for (let i = 0; i < 12; i++) {
      const y = 654 + Math.sin(x / 32 + t * 3 - i / 3) * i / 8;
      r(mast + 1 + i, y, 1.1, 7 - i * 0.46, i < 3 ? pale : x === 148 ? '#e95235' : '#327ca3');
    }
    const cycle = (t + (x === 72 ? 189 : 231)) % 14;
    const lift = x === 148 ? 0.65 : Math.min(1, Math.max(0, Math.abs(7 - cycle) - 5) / 1.5);
    const length = Math.round(24 - 21 * lift);
    for (let j = 0; j < length; j += 3) {
      r(x - 11, 704 + j, 22, Math.min(3, length - j), '#60738c');
      r(x - 11, 704 + j, 22, 0.8, '#acc7d6');
    }
    r(x - 11, 703 + length, 22, 1.5, '#26304a');
    r(x - 3, 703 + length, 6, 1, sun);
  }
  for (const lane of [72, 240]) {
    const route = dockCart(lane, t);
    cart(lane, route.y, route.loaded);
  }
  for (const [x, d] of [
    [14, 1],
    [300, -1],
  ]) {
    const cycle = t * 0.62 + d;
    const u = x + d * (33 + 16 * Math.sin(cycle)),
      y = 709 + 16 * Math.cos(cycle * 2);
    r(u - 3, 684, 6, 5, ink);
    for (const a of [-2, 2]) r(u + a, 688, 0.85, y - 688, ink);
    r(u - 4, y, 8, 4, sun);
    r(u - 1, y + 4, 2, 3, ink);
    r(u - 7, y + 6, 14, 11, ink);
    r(u - 6, y + 7, 12, 9, '#955134');
    r(u - 6, y + 7, 12, 3, '#e4ab62');
    for (const a of [-5, 3]) r(u + a, y + 7, 1.5, 9, '#ffda82');
  }
  for (let i = 0; i < 4; i++) {
    const x = 155 + Math.cos(t * 0.32 + i * 0.42) * 73 + i * 9;
    const y = 846 + Math.sin(t * 0.72 + i) * 7 + i * 4;
    r(x - 3, y + 6, 7, 1, '#103a5b88');
    r(x - 2, y, 4, 2, pale);
    for (const d of [-1, 1])
      for (let j = 1; j <= 4; j++) r(x + d * j, y - Math.sin(i + t * 6) * j * 0.74, 1.4, 1.5, '#fff7dd');
  }
  for (const [x, y] of [
    [89, 806],
    [222, 788],
    [522, 674],
    [1797, 662],
    [2130, 758],
  ]) {
    const v = y + Math.sin(x + t * 2);
    r(x - 7, v + 1, 15, 3, '#07265255');
    r(x - 6, v, 12, 2, '#f9ffff');
    r(x - 4, v - 3, 8, 4, '#ae3541');
    r(x - 3, v - 2, 6, 1, pale);
    r(x - 1, v - 7, 2, 5, ink);
    r(x - 1, v - 8, 2, 2, Math.sin(t * 4 + x) > 0 ? sun : pale);
  }
}
function bayLife(c: C, t: number) {
  const view = c.getTransform();
  const r = pen(c);
  const visible = (x: number, y: number, w: number, h: number) =>
    view.e + (x + w) * view.a >= 0 && view.e + (x - w) * view.a < c.canvas.width &&
    view.f + (y + h) * view.d >= 0 && view.f + (y - h) * view.d < c.canvas.height;

  // Low coral banks outside the shipping lanes. Stagger the surf and the fronds.
  for (const [x, y] of [[384, 923], [1486, 949], [2260, 817]]) {
    if (!visible(x, y, 62, 70)) continue;
    for (const [j, color] of ['#278f9e', '#53cebc', '#bcf6dc', '#d99956', '#f9d488', '#ffe9ac'].entries()) {
      for (let i = -12; i <= 12; i++) {
        const u = x + i * 4;
        const v = y + Math.sin(i * 0.6 + x) * 2;
        const h = Math.round(18 * Math.sqrt(1 - (i / 12.5) ** 2) - j * 2);
        if (h > 0) r(u - 2, v - h, 4.1, h * 2, color);
      }
    }
    // Windward rock shelf and swaying dune grass on each cay.
    for (let i = 0; i < 10; i++) {
      const u = x + Math.sin(x + i * 7) * 32;
      const v = y + Math.cos(x + i * 3) * 6;
      if (i % 3 === 0) {
        r(u-4,v,8,2,'#8e744e');
        r(u-3,v-3,6,4,'#596577');
        r(u-2,v-4,4,3,'#b1afb1');
        r(u-2,v-4,3,1,pale);
      } else {
        r(u-3,v,7,2,'#bc914a');
        for (let k=-2;k<=2;k++) {
          const h = 2 + Math.cos(i+k+t*.8);
          r(u+k,v-h,1.3,h+1,'#4e8c42');
          r(u+k,v-h,1.3,1,'#afcc49');
        }
      }
    }
    for (let i = -4; i <= 4; i++) {
      const v = y + Math.round(18 * Math.sqrt(1 - (i / 5) ** 2));
      r(x + i * 10 - 4 + Math.sin(t + i) * 4, v + Math.cos(t * 2 + i), 8, 1, pale);
    }
    for (const d of [-1, 1]) {
      const h = d < 0 ? 34 : 24;
      const u = x + d * 17;
      r(u - 10, y, 21, 3, '#b17647');
      for (let j = 0; j < h; j += 3) {
        const a = u + d * j * j / 110;
        r(a - 3, y - j - 3, 6, 4, '#633e36');
        r(a - 2, y - j - 2, 3, 2, '#da8b48');
      }
      const crown = u + d * h * h / 110;
      for (const side of [-1, 1])
        for (let l = 0; l < 3; l++)
          for (let j = 0; j < 11; j++) {
            const a = crown + side * j * (2 - l * 0.25);
            const b = y - h - 9 * Math.sin(j * 0.31) + j * (0.83 - l + 0.18 * Math.sin(t * 2 + x + l));
            r(a - 1, b, 3, 6, '#15574a');
            r(a - 1, b, 3, j % 3 ? 4 : 2, l === 1 ? '#aaca44' : '#52ad55');
          }
      r(crown - 2, y - h + 2, 4, 4, '#904b35');
    }
  }

  // The jet ski circles west of the swim boundary. Sample previous positions
  // so its wake follows the turn instead of swinging through the rider.
  const path = (s: number) => [535 + 178 * Math.sin(s), 832 + 18 * Math.cos(s)];
  const phase = t * 0.43;
  const [x, y] = path(phase);
  if (visible(x, y, 95, 48)) {
    for (let j = 0; j < 22; j++) {
      const f = j / 22;
      const [a, b] = path(phase - f * 0.46);
      for (const d of [-1, 1]) {
        const v = b + d * (2 + 6 * f) + Math.sin(t * 9 + j);
        r(a - 3, v, 7, 2, '#89ece1');
        r(a - 2, v, 4, 1, j % 3 ? pale : '#51bbce');
      }
    }
    c.save();
    c.translate(x, y + Math.sin(t * 9));
    const facing = Math.cos(phase);
    c.scale(Math.sign(facing || 1) * (0.48 + 0.52 * Math.abs(facing)), 1);
    c.rotate(-.07 + Math.sin(t*7)*.055);
    // Jets fan aft, then collapse into the wake.
    for (let i=0;i<10;i++) {
      const f = (t*2+i*.1)%1;
      r(-12-f*13, -2-18*f*(1-f)+(i%3),2,1.2,i%2?pale:'#80eafa');
    }
    r(-13, 1, 25, 4, '#164663');
    for (let j = 0; j < 5; j++) {
      r(-14 + j, -4 + j, 29 - j * 2, 1, ink);
      r(-13 + j, -4 + j, 27 - j * 2, 1, j === 2 ? pale : '#ec4635');
    }
    r(-11, -7, 13, 4, ink);
    r(4, -10, 3, 6, ink);
    r(6, -7, 7, 4, sun);
    for (let i=0;i<6;i++) {
      r(7+i,-7-i*.5,6,4,ink);
      r(7+i,-7-i*.5,5,2,i%2?sun:'#ffa234');
      r(-6+i*1.7,-3,1,2,pale);
    }
    r(-12,-7,8,1,'#a4dcec');
    r(4,-11,6,2,'#67d9f9');
    r(-6, -14, 7, 8, '#ff782b');
    r(-5, -12, 6, 2, sun);
    r(0, -11, 6, 2, '#efad75');
    r(-4, -20, 7, 7, ink);
    r(-4, -20, 7, 3, pale);
    r(0, -16, 3, 3, '#eab076');
    r(-3,-21,5,1,sun);
    r(-1,-18,5,2,'#3387b6');
    r(2,-18,2,1,pale);
    r(-4,-9,5,2,'#273041');
    r(0,-8,2,4,'#eab076');
    c.restore();
  }

  // Seated on the outside edge of the estate boardwalk, facing the bay.
  if (visible(1725, 867, 38, 42)) {
    c.save();
    const beat = t % 10;
    const pull = Math.max(0, 1 - Math.abs(beat - 7) / 1.2);
    const bob = 883 - 37 * pull + Math.sin(t * 4);
    r(1740, 864, 10, 4, ink);
    r(1740, 865, 3, 10, ink);
    r(1743, 854, 7, 10, '#197587');
    r(1742, 855, 3, 7, '#63c9ba');
    r(1743, 847, 7, 7, '#cb8552');
    r(1743, 845, 7, 4, sun);
    r(1739, 848, 14, 2, '#8a5032');
    c.beginPath();
    c.moveTo(1745, 860);
    c.lineTo(1720 + 5 * pull, 844 - 8 * pull);
    c.lineWidth = 1.6;
    c.strokeStyle = ink;
    c.stroke();
    c.beginPath();
    c.moveTo(1720 + 5 * pull, 844 - 8 * pull);
    c.quadraticCurveTo(1716, 852 - 12 * pull, 1714, bob);
    c.strokeStyle = pale;
    c.lineWidth = 0.7;
    c.stroke();
    r(1712, bob - 2, 4, 4, '#f14d34');
    r(1706, 885, 16, 1, '#86e7e4');
    if (pull > 0.25) {
      r(1711, bob + 3, 6, 9, '#76ebcf');
      r(1712, bob + 4, 2, 2, ink);
      r(1710 + Math.sin(t * 14) * 2, bob + 12, 8, 3, sun);
    }
    c.restore();
  }

  if (!visible(887, 812, 144, 32)) return;
  for (let j = 0; j <= 12; j++) {
    const u = 767 + j * 20;
    const v = 829 + Math.sin(t * 3 + j);
    r(u - 3, v, 6, 2, '#236888');
    r(u - 2, v - 3, 4, 4, j % 2 ? pale : '#fa6432');
  }
  for (const [i, cap] of ['#f35549', '#ffbd35', '#88fcbd'].entries()) {
    const u = 806 + i * 78 + 29 * Math.sin(t * 0.38 + i);
    const v = 802 + (i % 2) * 12 + Math.sin(t * 4 + i);
    c.save();
    c.translate(u,v);
    c.scale(.72,.72);
    swimmer(c, 0, 0, t * 5 + i, cap);
    c.restore();
  }
}

export function sea(c: C, t: number) {
  const r = pen(c);
  const view = c.getTransform();
  if (view.f + view.d * 630 < c.canvas.height) {
    bayLife(c, t);
    crossing(c, t);
    quayLife(c, t);
    // Keep the entire silhouette clear of the boardwalks, even at peak bob.
    for (const [kind, cx, travel, y, rate, phase, scale, paint] of [
      ['tug', 173, 95, 884, 0.091, 1, 1.18, '#bd3738'],
      ['sloop', 920, 294, 941, 0.062, 0, 1.38, '#f4b655'],
      ['ferry', 1212, 388, 882, 0.073, 2, 1.39, '#218b96'],
      ['tug', 596, 102, 749, 0.102, 0.6, 0.96, '#e95839'],
      ['sloop', 604, 94, 795, 0.077, 3.8, 0.96, '#135b79'],
      ['ferry', 1472, 69, 730, 0.083, -1, 1.14, '#218b96'],
      ['launch', 1425, 116, 780, 0.24, 1.8, 1.03, '#f1882b'],
      ['sloop', 1130, 100, 787, 0.095, 0.2, 0.68, '#a5364b'],
    ] as const) {
      const angle = t * rate + phase;
      const x = cx + travel * Math.sin(angle);
      if ((x + 80) * view.a + view.e < 0 || (x - 80) * view.a + view.e > c.canvas.width) continue;
      const speed = Math.abs(Math.cos(angle));
      const swell = Math.sin(t * 2.4 + phase);
      c.save();
      c.translate(x, y + swell * 1.2);
      c.scale(Math.cos(angle) < 0 ? -scale : scale, scale);
      // Scattered foam recedes toward the stern as each vessel slows to turn.
      const trail = kind === 'launch' ? 45 : kind === 'sloop' ? 23 : 32;
      for (let j = 0; j < 14; j++) {
        const age = (t * 0.96 + j / 14) % 1;
        const u = -17 - trail * speed * age;
        c.globalAlpha = speed * (1 - age);
        for (const d of [-1, 1]) {
          const v = 7 + d * (2 + 6 * age) + Math.sin(j * 3 + t * 5);
          r(u, v, 6, 1.6, '#77dedb');
          r(u, v, 3, 0.8, '#fffefa');
        }
        if (kind !== 'sloop') r(u - 6, 7 + Math.sin(j * 2 + t * 7), 5, 1.4, '#aef6ef');
      }
      c.globalAlpha = 1;
      r(-21, 7, 42, 4, '#07375888');
      for (let j = 0; j < 9; j++)
        r(-20 + j * 4.5, 11 + Math.sin(j * 2 + t * 4), 4, 1, j % 3 ? '#d5fffa77' : '#19416699');
      c.rotate(swell*(kind === 'launch' ? .06 : .025));
      // Raked bow, painted strake and dark keel.
      for (let j = 0; j < 10; j++) {
        const u = -24 + Math.floor(j / 2);
        const w = 51 - Math.floor(j * 1.2) - Math.floor(j / 2);
        r(u, j, w, 1.1, ink);
        if (j < 8) r(u + 1, j, w - 2, 1.1, j < 2 ? pale : j === 6 ? sun : paint);
      }
      r(-24, -2, 51, 2, ink);
      r(-23, -2, 48, 1, '#e59b56');
      r(18, 7, 6 * speed, 1, '#cefbff');
      r(20, 5 + swell, 3 * speed, 1, '#fff');
      const cabin = (x: number, y: number, bays: number) => {
        const width = 4 + bays * 5;
        r(x, y, width, 9, ink);
        r(x + 1, y + 1, width - 2, 8, pale);
        r(x - 1, y - 1, width + 2, 2, ink);
        r(x, y - 1, width, 1, '#ffffff');
        for (let i = 0; i < bays; i++) {
          r(x + 3 + i * 5, y + 2, 3, 5, '#183d60');
          r(x + 3 + i * 5, y + 3, 3, 2, '#60c7dd');
          r(x + 3 + i * 5, y + 3, 1, 3, Math.sin(t*2-i)>.75?pale:'#96edf4');
        }
      };
      if (kind === 'sloop') {
        r(-2, -33, 2, 31, ink);
        r(-16, -5, 33, 2, '#874431');
        for (let j = 0; j < 25; j++) {
          const w = Math.round(j * 0.74 + Math.sin(j / 8) * (2 + swell));
          r(1, -30 + j, w + 1, 1.1, '#fff9df');
          r(w, -30 + j, 2, 1.1, '#f5bd77');
          r(-4 - w * 0.8, -30 + j, w * 0.8 + 1, 1.1, j % 10 < 4 ? paint : '#a9e3eb');
        }
        for (let j = 0; j < 8; j++) r(-3 - j, -33 + Math.sin(t * 5 - j * 0.6), 1.1, 4 - j * 0.4, sun);
      } else if (kind === 'launch') {
        r(-27, -3, 5, 10, ink);
        r(-26, -2, 3, 2, '#b9c9d6');
        r(-13, -5, 11, 3, '#d26c34');
        r(-7, -11, 5, 5, '#f6bc80');
        r(-8, -12, 8, 2, ink);
        for (let j = 0; j < 7; j++) {
          r(1 + j, -9 + j, 4, 1, ink);
          r(1 + j, -9 + j, 2, 1, '#80e5ee');
        }
        r(5, -4, 18, 2, pale);
      } else {
        const tug = kind === 'tug';
        cabin(tug ? -7 : -19, -11, tug ? 4 : 7);
        if (tug) {
          r(-18, -18, 7, 16, ink);
          r(-17, -15, 5, 10, paint);
          r(-19, -19, 9, 3, ink);
          for (const u of [-15, 0, 14]) {
            r(u, -1, 6, 7, ink);
            r(u + 2, 1, 2, 3, paint);
          }
          r(1, -19, 2, 7, ink);
          r(-2, -18, 8, 2, pale);
          r(1, -22, 2, 3, sun);
        } else {
          cabin(-8, -20, 3);
          r(-1, -26, 2, 6, ink);
          r(-5, -26, 10, 2, pale);
          r(-16, -19, 5, 7, '#c53f32');
          r(-17, -20, 7, 2, ink);
          for (let j = 0; j < 7; j++) r(-17 + j * 5, 3, 2, 2, ink);
        }
      }
      // Bow pulpit, navigation lamp and brass rubbing strake.
      for (let i=15;i<26;i+=4) r(i,-5,1,4,ink);
      r(15,-6,9,1,ink);
      r(15,-5,9,.7,pale);
      r(23,-7,2,2, Math.sin(t*3+phase)>.4 ? '#bfffc5' : '#2c986b');
      if (kind === 'ferry' || kind === 'tug') {
        const u = kind==='tug' ? -15 : -14;
        for(let i=0;i<5;i++){
          const f=(t*.6+i*.2)%1;
          c.globalAlpha = (1-f)*.5;
          r(u-f*14,-22-f*9+Math.sin(i+t),3+f*3,3+f*2,'#edffff');
        }
        c.globalAlpha=1;
      }
      c.restore();
    }
    for (let j = 0; j < 7; j++) {
      const x = 359 + ((j * 101 + t * 13) % 540),
        y = 737 + Math.sin(t + j) * 8;
      for (const side of [-1, 1])
        for (let i = 0; i < 6; i++)
          r(x + side * i, y - Math.sin(i * 0.48) * 2 + i * Math.sin(t * 5 + j) * 0.58, 1.4, 1.8, pale);
      r(x, y, 3, 1, sun);
    }
    for (const x of [440, 993, 1268, 1560, 2228]) {
      const y = 764 + 2 * Math.sin(t * 2 + x);
      r(x - 7, y + 3, 14, 2, '#8de1e0');
      r(x - 4, y - 4, 8, 7, ink);
      r(x - 3, y - 4, 6, 6, '#db4547');
      r(x - 2, y - 7, 4, 4, pale);
      r(x - 1, y - 10, 2, 3, sun);
    }
  }
  for (let i = 0; i < 15; i++) {
    const x = 532 + Math.cos(i * 2.1) * 12,
      y = 332 + Math.sin(i * 2.1) * 7,
      f = (t * 1.4 + i / 15) % 1;
    r(532 + (x - 532) * f, 326 + (y - 326) * f - 17 * Math.sin(f * Math.PI), 2, 3, '#cdffff');
  }
  for (let j = 0; j < 9; j++)
    r(40 + ((j * 7) % 21), 215 + ((j * 9) % 25) + 2 * Math.sin(t * 2 + j), 5, 1, '#96e9f4');
  // The two falling ribbons alone make hundreds of draws per frame. Use
  // their full spray bounds and keep the fountain above on its own clock.
  if (view.e + 116 * view.a < 0 || view.e + 36 * view.a > c.canvas.width ||
      view.f + 96 * view.d < 0 || view.f + 34 * view.d > c.canvas.height) return;
  // The headrace follows the bend of the stream, then pours over two
  // rock shelves. Each moving ribbon starts at the lip and ends in foam.
  for (const [cx, cy] of [
    [67, 42],
    [78, 59],
  ]) {
    for (const d of [-1, 1])
      for (let i = 0; i < 5; i++) {
        const x = cx + i * 2 + d * (12 + (i % 2) * 4) - 5,
          y = cy + i * 4 - 4;
        r(x, y, 11, 11, '#484056');
        r(x + 1, y, 9, 8, '#776052');
        r(x + 1, y, 4, 7, '#967963');
        r(x, y - 2, 11, 4, '#496343');
        r(x + 1, y - 2, 8, 2, '#92ba57');
      }
    for (let i = 0; i < 19; i++) {
      const x = cx + i * 0.55;
      r(x - 10, cy + i, 21, 2, '#137ea3');
      r(x - 8, cy + i, 18, 2, '#35bdd6');
      for (let j = 0; j < 6; j++) {
        const f = (t * 25 + j * 13) % 19;
        r(x - 8 + j * 3, cy + i, 2, 2, i < 2 || Math.abs(i - f) < 3 ? '#d8fcff' : '#76dcee');
      }
    }
    for (let i = 0; i < 16; i++)
      r(cx - 2 + i * 1.5, cy + 18 + Math.sin(t * 4 + i) * 2, 4, 2, i % 2 ? '#eeffff' : '#9ae6ea');
  }
}
// Fixed scenery outside the playable city. Paint only on camera changes.
export function outskirts(c: C, left: number, top: number, w: number, h: number) {
  const W = c.canvas.width,
    H = c.canvas.height;
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#1b547d');
  g.addColorStop(0.68, '#0c86ac');
  g.addColorStop(1, '#0a5188');
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  if (left <= 0 && top <= 0) return;
  c.save();
  c.beginPath();
  c.rect(0, 0, W, H);
  c.rect(left, top, w, h);
  c.clip('evenodd');
  tide(c, W, H, 0);
  const k = w / 1200;
  c.translate(left, top);
  c.scale(k, k);
  const tree = (x: number, y: number, d: number) => {
    const seed = Math.round(Math.abs(x + y));
    const p = propSprite({ kind: seed % 4 ? 'pine' : 'tree', x, y, seed: seed % 8 });
    const size = d * 0.84;
    c.drawImage(p.canvas, x - p.ax * size, y - p.ay * size, p.canvas.width * size, p.canvas.height * size);
  };
  for (const side of [-1, 1]) {
    c.save();
    if (side === 1) {
      c.translate(1200, 0);
      c.scale(-1, 1);
    }
    const ridge = new Path2D(
      'M0 -75H-185L-192 42Q-105 60 -124 182T-67 347Q-33 392 -137 453T-171 655Q-150 710 -70 691L-32 754H0Z',
    );
    for (const [size, col] of [
      [48, '#45b9bc'],
      [32, '#8de1cf'],
      [26, ink],
      [23, '#785858'],
      [15, '#af9871'],
      [9, '#354f38'],
    ] as const) {
      c.lineWidth = size;
      c.strokeStyle = col;
      c.stroke(ridge);
    }
    c.fillStyle = side === 1 ? '#50884c' : '#38734a';
    c.fill(ridge);
    for (let y = -55; y < 745; y += 9)
      for (let x = -189; x < -4; x += 10) {
        const u = x + 6 * Math.sin(x * 5 + y),
          v = y + 5 * Math.sin(x + y * 5);
        if (c.isPointInPath(ridge, left + k * (side === 1 ? 1200 - u : u), top + k * v))
          tree(u, v, 0.7 + Math.sin(x * y + 1) * 0.26);
      }
    c.restore();
  }
  for (let j = 0; j < 12; j++) {
    const x = (j * 361) % 1200,
      y = 826 + ((j * 74) % 280);
    for (const [s, col] of [
      [52, '#2287aa'],
      [46, '#69ccbd'],
      [42, '#e1bc74'],
      [36, '#719348'],
    ] as const) {
      c.beginPath();
      c.ellipse(x, y, s, s * 0.57, 0, 0, 7);
      c.fillStyle = col;
      c.fill();
    }
    for (let v = -25; v <= 25; v += 10) tree(x + v, y + 7 * Math.sin(v), 1);
  }
  c.restore();
}

// One continuous tide below the transparent coast, piers and outdoor actors.
export function ocean() {
  const tiles = Array.from({ length: 16 }, (_, frame) => {
    const tile = document.createElement('canvas');
    // Periodic nodes keep adjoining tiles seamless. Draw each shared edge
    // once, then cache the phase rather than running per-pixel work at zoom.
    tile.width = 192;
    tile.height = 112;
    const g = tile.getContext('2d')!;
    const phase = (frame * Math.PI) / 8;
    const tau = 2 * Math.PI;
    function node(i: number, j: number) {
      const u = (i * tau) / 12,
        v = (j * tau) / 14;
      return [
        i * 16 + (j % 2 ? 8 : 0) + 2.5 * Math.sin(phase + 2 * v + 3 * u) + 1.4 * Math.cos(2 * phase + 3 * v),
        j * 8 + 1.65 * Math.cos(phase + u * 5 + v) + Math.sin(2 * phase - v * 2 + u),
      ] as const;
    }
    for (let j = -1; j <= 14; j++)
      for (let i = -1; i <= 12; i++) {
        const [x, y] = node(i, j);
        const flash =
          Math.sin(phase + tau * (i / 12 + (j * 3) / 14)) * Math.cos(phase + tau * ((i * 5) / 12 - j / 14));
        g.fillStyle = flash > 0 ? '#0068a01c' : '#064c8617';
        g.beginPath();
        g.ellipse(x, y, 5 + flash, 3.8, flash * 0.4, 0, tau);
        g.fill();
        g.beginPath();
        const [left, ly] = node(i - Number(j % 2 === 0), j + 1);
        const [right, ry] = node(i + Number(j % 2 !== 0), j + 1);
        g.moveTo(left, ly);
        g.bezierCurveTo(left + 1, ly - 3, x - 4, y, x, y);
        g.bezierCurveTo(x + 4, y, right - 2, ry - 2, right, ry);
        g.strokeStyle = flash > 0.55 ? '#9cf8f442' : '#7ef4ea24';
        g.lineWidth = 1.4 + flash * 0.42;
        g.stroke();
        if (flash > 0.63) {
          g.fillStyle = '#edffffbb';
          g.fillRect(x - 1, y, 4.2, 1.1);
          g.fillRect(x - 3, y + 1, 1.9, 0.8);
        }
      }
    return tile;
  });
  const patterns: CanvasPattern[] = [];
  return (c: C, t: number) => {
    const f = Math.floor(t * 7) % tiles.length;
    const g = c.createLinearGradient(0, 633, 0, cityHeight);
    g.addColorStop(0, '#31c8c0');
    g.addColorStop(0.42, '#0e99c7');
    g.addColorStop(1, '#095caa');
    c.fillStyle = g;
    const view = c.getTransform();
    const bounds = [
      -view.e / view.a,
      -view.f / view.d,
      c.canvas.width / view.a,
      c.canvas.height / view.d,
    ] as const;
    c.fillRect(...bounds);
    c.fillStyle = patterns[f] ??= c.createPattern(tiles[f], 'repeat')!;
    c.fillRect(...bounds);
  };
}

export function pier(c: C, x: number, y: number, endX: number, endY: number) {
  c.save();
  c.translate(x, y);
  c.rotate(Math.atan2(endY - y, endX - x));
  const len = Math.hypot(endX - x, endY - y);
  const r = pen(c);
  r(-5, -6, len + 12, 14, '#142d4688');
  r(-5, -6, len + 10, 12, ink);
  for (let i = -4; i < len + 4; i += 4) {
    r(i, -5, 3.8, 10, i % 8 ? '#ba7543' : '#c38755');
    r(i, -5, 1, 10, '#edbb77');
    r(i + 2, -4, 0.7, 8, '#955834');
  }
  for (let i = 0; i <= len; i += 16)
    for (const k of [-6, 6]) {
      r(i - 2, k - 2, 4.2, 4.2, ink);
      r(i - 1.6, k - 1.6, 3.1, 3.1, '#945535');
      r(i - 1.6, k - 1.6, 3.1, 1.3, '#ffd891');
      if (i % 64 === 32 && k === 6) {
        c.beginPath();
        c.arc(i, k, 2.8, 0, Math.PI * 2);
        c.strokeStyle = '#e65d42';
        c.lineWidth = 1.6;
        c.stroke();
        for (const d of [-1, 1]) r(i + d * 2.7 - 0.85, k - 0.9, 1.7, 1.8, pale);
      }
    }
  c.restore();
}

import { speciesHeight } from '../../art/town/cityScale';
import { silhouette } from '../../art/town/silhouette';
import {pixelOval} from '../../art/town/pelt';
import { tools } from '../../world/render/drawingTools';
type C = CanvasRenderingContext2D;

export function pasture(c: C, t: number, unit?: readonly [number, number]) {
  const {box}=tools(c);
  const oval=pixelOval(c);
  const dark = '#34283b', milk = '#fff6db';
  for (const [i, species] of (['cow', 'sheep', 'pig'] as const).entries()) {
    const phase = t * 0.53 + i * 2;
    const x = 33 + i * 48 + Math.round(9 * Math.sin(phase));
    const y = 31 + Math.round(2 * Math.cos(phase));
    const cow = species === 'cow', sheep = species === 'sheep';
    const coat = sheep || cow ? milk : '#ffa6a1';
    const legs = cow ? 7 : 5;
    const graze = Math.max(0, Math.sin(phase * 3)) * legs;
    c.save();
    c.translate(x, y);
    if (unit) {
      const k = speciesHeight[species] / (legs + 12);
      c.scale(k * unit[0], k * unit[1]);
    }
    c.scale(Math.cos(phase) > 0 ? 1 : -1, 1);
    oval(0, 0, 14, 3, '#25413277');
    for (const side of [-1, 1]) {
      const stride = Math.round(Math.sin(x * 0.7) * side);
      for (const j of [-1, 1]) {
        const foot = j * 6 + stride * j + side * 2;
        box(foot, -legs - 2, 3, legs + 2, dark);
        box(foot, -legs, 2, legs - 2, side > 0 ? coat : '#986d68');
      }
    }
    const back = -legs - 5 + .55*Math.sin(phase*7);
    if (cow) {
      const end = -14 + 2*Math.sin(t*4);
      c.strokeStyle = dark;
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(-8,back-2);
      c.quadraticCurveTo(-15,back-4,end,back+6);
      c.stroke();
      oval(end,back+6,1.6,2.4,dark);
    }
    c.save();
    c.translate(0,back);
    silhouette(c,cow?'M-11 5L-12 -4L-9 -7L3 -6L8 -7L12 -3L9 5L6 4Q0 8 -6 4Z':sheep?'M-10 4Q-15 -1 -10 -4Q-8 -9 -3 -7Q0 -9 6 -6Q14 -5 10 4Q4 8 -10 4Z':'M-11 2C-14 -7 -1 -10 8 -5L12 0L9 5L-7 6Z',coat,dark,1);
    if(cow) silhouette(c,'M-10 -5L-6 -6L-4 -3L-6 2L-9 0ZM1 -5L4 -6L5 -3L3 1L0 -2Z',dark);
    c.restore();
    if (cow) {
      box(-12, back - 2, 2, 7, dark);
      box(-13, back + 4, 3, 3, dark);
      oval(-6, back - 1, 4, 4, dark);
      oval(3, back + 2, 3, 3, dark);
    } else if (sheep) {
      for (let j = 0; j < 9; j++) {
        const u = Math.cos(j * 0.7) * 8, v = back + Math.sin(j * 0.7) * 4;
        oval(u, v, 4, 4, '#d3bda1');
        oval(u, v - 1, 4, 3, milk);
      }
    } else {
      oval(-11, back - 2, 3, 3, '#e27579');
      box(-12, back - 3, 2, 2, '#ffc9aa');
      box(-6, back - 4, 7, 2, '#ffcab3');
    }
    // Warm key light, cool belly shade and staggered coat markings.
    oval(-1,back+3,8,2,sheep?'#bf9982':cow?'#bcafae':'#da727d');
    box(-5,back-5,8,1,sheep||cow?'#fffef4':'#ffe6c6');
    if(sheep){
      for(let j=0;j<5;j++){
        const u=j*3.5-8,v=back+(j%2);
        oval(u,v,2.4,2.6,'#d7c3ac');oval(u,v-1,2.3,2.2,milk);
        box(u-1,v-2,2,1,'white');
      }
    }else if(cow){
      oval(-5,back,3.8,4,dark);oval(-2,back+2,2,2,dark);
      box(-7,back-3,3,1,'#705567');
    }else{
      const wag=Math.sin(6*t);
      oval(-12,back-3+wag,2,2,'#ffb598',dark);
      oval(-12,back-3+wag,1,1,'#b44562');
      for(const u of [-7,-4,-1])box(u,back-.5,1.4,1.4,'#e36d70');
    }
    const chew = Math.max(0, graze / legs - .45) * 2;
    const head = back - 3 + Math.round(graze) + chew * Math.sin(t * 11);
    if (chew > 0) {
      for (let j = 0; j < 4; j++) {
        const f = (t * 2 + j * .25) % 1;
        box(14 + j, -1 + f * (head + 5), 1, 2, j % 2 ? '#c1e457' : '#588535');
      }
    }
    c.save();
    c.translate(10,head);
    if(cow){
      silhouette(c,'M-3 -4Q-9 -5 -8 -9Q-6 -6 -2 -7L3 -6Q6 -8 6 -10Q9 -5 3 -3Z','#f3d9a3',dark,1);
      silhouette(c,'M-4 -5L-9 -6L-7 -2L-4 -1L-2 4L5 5L4 -2L7 -5L4 -5L1 -7Z',milk,dark,1);
      silhouette(c,'M-4 -4L0 -5L1 -2L-2 0L-4 -1Z',dark);
      silhouette(c,'M-2 1Q2 0 7 1L8 4L6 6H0L-2 4Z','#f5988b',dark,.8);
    }else if(sheep){
      silhouette(c,'M-3 -4Q-10 -5 -8 -1L-4 0Q-1 7 4 4L6 1L3 -4L6 -6L1 -5Z','#534656',dark,1);
      silhouette(c,'M-5 -3Q-7 -7 -3 -7Q-1 -10 1 -7Q5 -8 5 -4L2 -2L0 -3L-2 -2Z',milk,'#bda48d');
      silhouette(c,'M1 1L5 0L5 3L3 4L1 3Z','#b18a81');
    }else{
      silhouette(c,'M-5 0L-7 -8L-2 -5L2 -5L6 -8L5 -2L7 1L5 5H-1Z',coat,dark,1);
      silhouette(c,'M-6 -6L-3 -4L-4 -1ZM3 -4L5 -6L4 -2Z','#da6168');
      silhouette(c,'M0 3Q0 0 4 0Q9 0 8 4Q6 7 2 6Z','#f58884',dark,.9);
      box(2,1,4,1,'#ffd3ab');
    }
    c.restore();
    const blink = (t + i*.46)%3.6 < .16;
    oval(10,head-1,1.4,blink?.4:1.55,sheep?milk:dark);
    box(6,head-5,2,2,sheep?'#ffc9a9':'#ef886a');
    box(7,head+1,2,1,'#f0796f');
    if (!blink) box(10,head-2,.8,.8,sheep?dark:milk);
    if (cow) {
      box(5,head+3,3,2,'#ac312f');
      oval(6,head+6,2,1.5,'#ffb73a');
      box(5,head+5,1,1,milk);
    } else if (sheep) {
      for (let j=6;j<14;j+=3) oval(j,head-5,2,2,milk);
      oval(13,head+1,2.4,1.4,'#aa8784');
    }
    if (!sheep) {
      box(11,head+1,4,1,'#ffd0b5');
      for (const u of [12, 16]) box(u, head + 2, 1, 2, dark);
    }
    c.restore();
  }
}

export function apiary(c: C, t: number) {
  const { box, oval } = tools(c);
  for (const x of [226, 354]) {
    oval(x, 100, 14, 4, '#30554477');
    for (const d of [-8, 5]) box(x + d, 91, 3, 10, '#573b3a');
    for (let j = 0; j < 3; j++) {
      const y = 73 + j * 7;
      box(x - 10, y, 20, 8, '#663b36');
      box(x - 9, y, 18, 6, '#e69d36');
      box(x - 9, y, 18, 2, '#ffda72');
      box(x - 3, y + 3, 6, 2, '#654036');
    }
    for (let j = 0; j < 9; j++) {
      box(x - 3 - j, 64 + j, 6 + j * 2, 2, '#424356');
      box(x - 2 - j, 64 + j, 4 + j, 1, '#79a7af');
    }
    for (let i = 0; i < 4; i++) {
      const a = i * 1.57 + t * 1.4;
      const u = x + Math.cos(a) * 12, v = 70 + Math.sin(a * 2 + i) * 17;
      c.save();
      c.translate(u,v);
      c.scale(Math.sin(a)>0 ? -1 : 1, 1);
      const lift = 1.2 + .75 * Math.cos(t * 22 + i);
      oval(-.6, -lift, .95, lift, '#c9faffd9');
      silhouette(c,'M-3 0L-1.7 -1.4H.8L2.3 0L.6 1.5H-1Z','#482635');
      box(-1.6,-1,.86,2,'#ffac29');
      box(.1,-1.2,.9,2.4,'#ffda45');
      oval(1.7,0,1.08,1.12,'#342b42');
      oval(2,-.33,.32,.32,'#fffada');
      c.restore();
    }
  }
}

// Separate dorsal patterns stay attached to the spine as each fish turns.
const carp = [
  { fin: '#ff9256', body: '#fff5db', scale: '#d44027', marks: 'M-4 0L-2 -1L-1 1ZM0 -1L3 -2L4 0L2 2L1 1Z' },
  { fin: '#bedcde', body: '#eaf7ed', scale: '#df4225', marks: 'M2 -1Q5 -2 5 0Q5 2 2 1Z' },
  { fin: '#efb34d', body: '#ffda68', scale: '#47334a', marks: 'M-4 0L-2 -1L-2 1ZM-1 -1L1 -2L2 0L0 1ZM2 2L3 0L4 1Z' },
] as const;

export function koi(c: C, t: number) {
  const { box, oval } = tools(c);
  for (let i = 0; i < carp.length; i++) {
    const fish = carp[i];
    const a = i * 2.094 + t * 0.7;
    const dx = -22 * Math.sin(a), dy = 15 * Math.cos(a);
    c.save();
    c.translate(289 + 22 * Math.cos(a), 80 + 15 * Math.sin(a));
    c.rotate(Math.atan2(dy, dx));
    oval(0, 1, 6, 3, '#166280');
    c.save();
    c.translate(-5, 0);
    c.rotate(.53 * Math.sin(9 * t + i));
    silhouette(c, 'M1 0Q-2 -3 -5 -3L-3 0L-5 3Q-2 3 1 0', fish.fin, '#954336');
    c.restore();
    c.save();
    c.scale(1, .9 + .19 * Math.cos(7*t+i));
    silhouette(c, 'M3 -1Q2 -4 -1 -4L0 -1V1L-1 4Q2 4 3 1Z', fish.fin);
    c.restore();
    silhouette(c, 'M-6 0Q4 -5 6 -1V1Q4 5 -6 0Z', fish.body, '#186877');
    silhouette(c, fish.marks, fish.scale);
    silhouette(c, 'M-3 0L0 -1L2 0Z', '#ffffffaa');
    box(4, -1, 1, 1, '#352f43');
    box(4, 1, 1, 1, '#352f43');
    c.restore();
  }
}

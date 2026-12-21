import { silhouette } from '../../art/town/silhouette';
import {pixelOval} from '../../art/town/pelt';
import { tools } from './drawingTools';

export function animalCycle(id: number, time: number, progress: number) {
  const phase = (time + 7 * id) % 28;
  const rest = progress > 0 ? 0 : Math.max(0, Math.min(1, phase - 20, 28 - phase));
  return { rest, respond: Math.sin(Math.PI * progress) };
}

type C = CanvasRenderingContext2D;
const ink = '#30293d',
  ivory = '#fff4d8',
  gold = '#ffae34';
const backgrounds: HTMLCanvasElement[] = [];

function habitat(id: number) {
  if (backgrounds[id]) return backgrounds[id];
  const canvas = document.createElement('canvas');
  canvas.width = 180;
  canvas.height = 90;
  const c = canvas.getContext('2d')!;
  const { box: r, oval, stroke } = tools(c);
  const arctic = id === 0,
    lake = id === 1;
  const grass = ['#b4e6ed', '#8abc57', '#d2bc5d', '#a8be54'][id];
  r(0, 0, 180, 90, ink);
  r(2, 2, 176, 86, grass);
  for (let i = 0; i < 200; i++) {
    const x = 3 + ((i * 61) % 172),
      y = 4 + ((i * 23) % 82);
    r(x, y, 1 + (i % 3), 1, i % 3 ? '#ffffff64' : '#58463742');
    if (i % 11 === 0) r(x + 1, y - 2, 1, 2, '#fff6b8');
  }
  oval(91, 54, 81, 31, '#645a494a');
  oval(91, 52, 80, 30, arctic || lake ? '#36b2c5' : '#e7b571');
  oval(91, 49, 76, 25, arctic || lake ? '#248fb5' : '#eec782');
  for (let i = 0; i < 26; i++) {
    const x = (i * 41) % 170,
      y = 12 + ((i * 7) % 11);
    oval(x, y + 5, 9, 5, '#40534466');
    if (arctic) {
      oval(x, y, 10, 7, '#6da0bd');
      oval(x - 1, y - 2, 9, 6, '#abdfef');
      oval(x - 2, y - 5, 8, 4, ivory);
    } else {
      oval(x, y, 10, 8, '#255746');
      oval(x, y - 3, 9, 7, '#428843');
      oval(x - 1, y - 5, 7, 5, i % 2 ? '#9ac445' : '#72b94f');
      r(x - 1, y - 8, 3, 2, '#daeb77');
    }
  }
  if (arctic)
    for (const [x, y, a] of [
      [47, 48, 31],
      [135, 55, 26],
      [86, 69, 18],
    ]) {
      oval(x, y + 4, a, 9, '#94d7e9');
      oval(x, y, a, 9, '#edffff');
      oval(x - 3, y - 1, a - 6, 5, '#cbf3f5');
    }
  if (lake) {
    stroke('M22 66V21Q22 15 28 15H69', 6, ink);
    stroke('M22 66V21Q22 15 28 15H69', 4, '#a0b6b9');
    r(59, 15, 20, 5, ink);
    r(60, 15, 18, 3, '#f89348');
  }
  if (id === 3) {
    // Warm sandstone den beyond the short grass.
    oval(56, 23, 49, 18, '#7b513e');
    oval(56, 21, 46, 16, '#ce8750');
    oval(58, 24, 21, 12, '#5d3c38');
    for (let i = 0; i < 10; i++) {
      const px = 23 + i * 7, py = 31 - Math.round(Math.sin(i * Math.PI / 9) * 21);
      oval(px, py, 8, 7, '#87543d');
      oval(px, py - 2, 7, 6, '#d58a47');
      oval(px - 1, py - 5, 6, 2, '#ffd28a');
    }
    for (let x = 119; x <= 158; x += 6)
      stroke('M' + x + ' 38l-4 -9 5 5 2 -12', 2, '#949139');
  }
  if (id === 2) {
    stroke('M31 51L34 24M34 32L19 18M34 32L52 22', 6, '#804334');
    for (let i = 0; i < 6; i++) {
      const x = 12 + i * 9,
        y = 15 + Math.round(4 * Math.sin(i));
      oval(x, y, 11, 6, '#286043');
      oval(x, y - 2, 10, 5, '#7eb535');
      oval(x - 1, y - 4, 9, 3, '#bdcf45');
    }
  }
  if (id > 1) {
    for (const x of [18, 146, 153]) {
      oval(x, 71, 8, 4, '#8d5843');
      oval(x - 1, 69, 7, 4, '#b17f53');
      r(x - 5, 66, 8, 2, '#ffe097');
    }
  }
  for (const x of [10, 164])
    for (let i = 0; i < 7; i++) {
      const y = 49 + i * 5;
      oval(x + (i % 3) * 3, y, 6, 3, '#326141');
      oval(x + (i % 3) * 3, y - 2, 5, 2, arctic ? '#e4faff' : '#94bb43');
      if (!arctic) r(x + (i % 3) * 3, y - 3, 2, 2, i % 2 ? '#ff8b67' : '#ffdf67');
    }
  r(0, 81, 180, 5, ink);
  r(0, 82, 180, 2, '#e7ac61');
  for (let x = 3; x < 179; x += 14) {
    r(x, 77, 5, 12, ink);
    r(x + 1, 78, 3, 10, '#92543d');
    r(x, 77, 5, 3, '#f6ce8c');
  }
  backgrounds[id] = canvas;
  return canvas;
}

// Coordinates within a habitat are shared by the map and room view.
export function animals(c: C, id: number, t: number, progress: number, exterior=false) {
  const oval=exterior?pixelOval(c):tools(c).oval;
  const { box: r, stroke } = tools(c);
  const { respond, rest } = animalCycle(id, t, progress);
  c.drawImage(habitat(id), 0, 0);
  if (id < 2)
    for (let j = 0; j < 18; j++) {
      const x = 34 + ((j * 71 + Math.floor(t * 9)) % 115);
      r(x, 31 + ((j * 11) % 40), 2 + (j % 5), 1, '#aeffff8d');
    }
  if (id === 0) {
    for (let j = 0; j < 4; j++) {
      const x = 33 + j * 34 + Math.round((1.5 - j) * 22 * respond);
      const y = 49 + (j % 2) * 13 - Math.round(Math.max(0, Math.sin(t * 5 + j)) * 4 * (1 - rest) + respond * 6 - rest * 4);
      oval(x, y, 9, 3, '#21475278');
      for (const d of [-1, 1]) {
        r(x + d * 5 - 3, y - 3, 6, 3, gold);
        const beat = (1-rest)*Math.sin(t*7+j);
        c.save();
        c.translate(x+d*5,y-16-respond*5);
        c.scale(d,1);
        c.rotate(-.25-.38*beat);
        silhouette(c,'M0 0 Q7 1 4 13 Q1 12 0 6Z','#535276',ink,1.5);
        c.restore();
      }
      if(exterior){
        c.save();
        c.translate(x,y);
        silhouette(c,'M-5 -20Q-13 -2 -3 -1H5Q12 -7 5 -20Z',ink);
        c.restore();
      }else oval(x, y - 12, 8, 11, ink);
      oval(x, y - 10, 6, 8, '#b8c5dc');
      oval(x-1, y - 11, 5, 7, ivory);
      oval(x-4, y-15, 2, 3, '#ffba53');
      if (exterior) {
        c.save();
        c.translate(x,y);
        silhouette(c,'M-7 -18Q-9 -26 -2 -27L0 -29L1 -27Q8 -27 7 -18L3 -15H-3Z',ink);
        silhouette(c,'M-6 -19Q-6 -26 0 -21Q6 -26 6 -19L4 -16H-4Z',ivory);
        c.restore();
      } else oval(x, y - 20, 7, 6, ink);
      for (const d of [-1, 1]) r(x + d * 3 - 1, y - 22, 2, rest > .5 ? 1 : 2, exterior ? ink : 'white');
      r(x - 2, y - 19, 5, 3, gold);
      r(x-1,y-19,3,1,ivory);
      if(exterior){
        const scarf = ['#d96348','#127d82','#8545a6','#c63b5d'][j];
        r(x-4,y-15,8,1,scarf);
        r(x+2,y-14,2,4,scarf);
        r(x-1,y-13,2,2,'#fff4be');
      }
      oval(x-3,y-24,2,1,'#646683');
      for (const d of [-1,1]) oval(x+d*5,y-18,1.4,1,'#fa9e73');
    }
    if (progress > 0 && progress < 0.65) {
      const f = progress / 0.65;
      const y = 88 - 49 * f - 35 * Math.sin(f * Math.PI);
      const fish = 89 - 12 * f;
      oval(fish, y, 6, 3, '#ffa96c');
      r(fish+5, y - 3, 3, 6, '#f16150');
      r(fish-4, y - 1, 2, 2, ink);
    }
  } else if (id === 1) {
    for (const [x, y, k] of [
      [73, 65, 1],
      [123, 68, 0.65],
    ]) {
      c.save();
      c.translate(x, y);
      c.scale(k, k * (1 - rest * .2));
      oval(0, 0, 30, 6, '#bff8e9');
      oval(0, -2, 28, 5, '#147198');
      for (let j=0;j<3;j++) {
        const f=(t*.7+j/3)%1;
        r(-13+f*10,-1+f*4,5+f*6,1,'#bff8e9');
      }
      for (const d of [-1, 1]) {
        r(d * 14 - 4, -20, 10, 19, ink);
        r(d * 14 - 3, -20, 8, 18, '#8894b0');
      }
      if(exterior) {
        silhouette(c,'M-20 -9L-23 -22Q-27 -43 -3 -42Q23 -44 22 -21L20 -10Q0 -6 -20 -9Z','#7f8da9',ink,2);
        silhouette(c,'M-20 -24L-16 -14L-4 -9L-19 -9Z','#59647e');
      } else {
        oval(0, -24, 24, 18, ink);
        oval(0, -25, 23, 16, '#7f8da9');
      }
      for (const d of [-1, 1]) {
        if(exterior){
          c.save();
          c.scale(d,1);
          silhouette(c,'M6 -34Q23 -55 30 -38L28 -26L21 -12L13 -15Z','#a1adc3',ink,2);
          c.restore();
        }else{
          oval(d * 16, -28, 13, 16, ink);
          oval(d * 16, -28, 12, 15, '#a1adc3');
        }
        const flutter = Math.sin(t*3+x)*2*(1-rest);
        oval(d * (17+flutter), -28, 8, 11, '#bc818f');
        oval(d * (17+flutter), -30, 6, 8, '#edb9ac');
        for (let j=0;j<3;j++) r(d*14-3,-7+j*2,5,1,'#657493');
      }
      silhouette(c,'M-15 -32Q-14 -46 0 -45Q16 -46 15 -31L11 -19Q7 -11 0 -12Q-10 -12 -15 -32Z','#97a2bd','#59647e',1);
      silhouette(c,'M-12 -32Q-6 -21 -7 -17L-13 -23Z','#7989a9');
      oval(-3,-36,9,5,'#bac9dc');
      for(let j=0;j<3;j++) r(-3,-35+j*2,7-j,1,'#7387a6');
      for (const d of [-1, 1]) {
        oval(d * 7, -26, 2, rest > .5 ? .6 : 2, ink);
        if (rest < .5) oval(d*7-.5,-27,.8,.8,ivory);
        c.save();
        c.scale(d,1);
        if(!exterior || k===1) silhouette(c,'M5 -19Q4 -10 13 -12Q9 -13 9 -20Z',ivory,'#685043',.65);
        c.restore();
      }
      if(exterior)for(const d of [-1,1]){
        for(let i=0;i<3;i++)r(d*14+i*2-3,-5,1.5,2,ivory);
        r(d*20-2,-38,5,1,'#fed2ad');
        r(d*18-2,-23,4,1,'#a76d88');
      }
      const trunk =
        'M0 -21 Q-1 -5 10 -7 T' + (21 + Math.round(Math.sin(t * 3) * 3 * (1-rest))) + ' ' + (-16 - respond * 19 + rest * 11);
      c.lineCap = 'round';
      stroke(trunk, 8, ink);
      stroke(trunk, 6, '#acb8ca');
      for(const d of [-1,1]) {
        r(d*7-1,-27,1,1,ivory);
        r(d*7-3,-31,5,1,'#596583');
        oval(d*12,-21,2.4,1,'#d68a85');
      }
      for(let j=0;j<3;j++) r(-2+j,-20+j*3,5,1,'#77819c');
      c.restore();
    }
    if (progress > 0 && progress < 1)
      for (let j = 0; j < 24; j++) {
        const f = (t * 2 + j * 0.37) % 1;
        r(61 + (j % 6) * 3 + Math.round(((j % 6) - 3) * 7 * f), 20 + Math.floor(f * 44), 2, 3, '#cfffff');
      }
  } else {
    const lion = id === 3;
    for (const [x, y, k] of [
      [65, 61, 1],
      [120, 70, 0.74],
    ]) {
      const d = x < 100 ? 1 : -1;
      c.save();
      c.translate(x + d * respond * 4, y);
      c.scale(d * k, k * (1 - rest * .3));
      const coat = lion ? '#eda333' : ivory;
      oval(0, 0, 25, 4, '#70493666');
      for (const dx of [-13, -7, 7, 13]) {
        c.save();
        c.translate(dx,0);
        silhouette(c,dx<0?'M-3 -17L-4 -9L-1 -5L-2 0H2L2 -7L0 -10L4 -16Z':'M-3 -17L-2 -9L-1 0H3L2 -10L4 -17Z',coat,ink,1.25);
        c.restore();
      }
      if(exterior){
        r(-11,-27,13,1,lion?'#ffe397':'#fffef3');
        for(const u of [-13,-7,7,13])r(u-1,-9,3,2,lion?'#bc6327':'#513952');
      }
      const tail=-24+4*Math.sin(t*3+x)*(1-rest);
      stroke('M-15 -19Q-26 -21 '+tail+' -8',2,ink);
      oval(tail,-7,2,3,ink);
      if(exterior){
        silhouette(c,lion?'M-17 -9Q-23 -29 -11 -27L3 -26L15 -30L18 -16L11 -8Q-4 -13 -9 -11Z':'M-17 -8Q-23 -30 -10 -28L2 -27L14 -37L18 -20L12 -9L-6 -11Z',coat,ink,1.6);
      }else{
        oval(0, -18, 19, 11, ink);
        oval(0, -18, 18, 10, coat);
      }
      oval(-2,-13,13,4,lion?'#ffe4a0':'#bcbacf');
      if (!lion) for (const dx of [-13,-7,0,6,12]) {
        stroke('M' + dx + ' -26q-3 5 2 13', 2.5, ink);
        stroke('M' + dx + ' -23l3 -4', 1.5, ink);
      }
      for (const dx of [-13,-7,7,13]) r(dx-2,-3,5,2,lion?'#995130':ink);
      c.translate(15,-22+respond*11+rest*9+Math.sin(t*2+x));
      c.rotate(.1*Math.sin(t*1.7+x)*(1-rest));
      if (lion && k === 1) {
        silhouette(c,'M-15 -3L-17 -10L-12 -9L-10 -15L-5 -13L-1 -18L5 -14L10 -15L11 -10L16 -9L14 -4L17 2L13 5L14 10L8 10L5 15L1 14L-4 18L-8 12L-14 11L-13 6L-18 2Z','#963e29',ink,1.2);
        for(let j=0;j<12;j++){
          c.rotate(Math.PI/6);
          silhouette(c,'M-4 -7L0 -14L4 -6Z',j%2?'#b45028':'#dc792d');
        }
      }
      if (!lion) {
        r(-5, -17, 6, 17, ink);
        r(2, -16, 3, 9, ink);
      }
      for (const dx of [-6, 6]) {
        oval(dx, -8, 3, 4, coat);
        oval(dx,-9,2,2,'#b96955');
      }
      if (exterior && lion) {
        silhouette(c,'M-9 -3Q-7 -11 1 -9L8 -7L10 0L7 6L3 10H-3L-9 4Z',coat,ink,1.3);
        silhouette(c,'M-6 -3L-4 -6L0 -4L-1 -2ZM3 -4L7 -6L8 -3L4 -2Z','#a14a27');
        silhouette(c,'M-3 5Q-4 0 3 2Q10 0 10 5Q9 9 4 8Q0 10 -3 5Z','#ffe9b7');
        if(k<1) for(const u of [-5,0,5])r(u-1,-7,2,1.4,'#bb6727');
      } else if(exterior) {
        silhouette(c,'M-8 -7L-10 -15L-5 -12L-3 -8L4 -9L7 -15L8 -11L6 -6L10 3L6 10L0 8L-8 1Z',ivory,ink,1.4);
        silhouette(c,'M-2 -8L3 -7L1 -1ZM4 -7L6 -6L3 -3Z',ink);
        silhouette(c,'M-1 5Q2 1 9 1Q14 5 9 10L3 10Z','#635462',ink,1.1);
        r(4,7,5,.9,'#c7a290');
      } else {
        oval(0, 0, 10, 10, ink);
        oval(0, 0, 9, 9, coat);
        oval(4, 4, 7, 4, lion ? '#ffe9b7' : '#62515a');
      }
      for (const dx of [-3, 5]) r(dx, -3, 2, rest > .5 ? 1 : 3, ink);
      r(6, 2, 3, 2, ink);
      if (lion) {
        oval(5,6,2.5,1+2*respond,ink);
        oval(5,6+respond,1.7,.7,'#f99874');
      }
      if (lion) for(const dy of [3,6]) r(-5,dy,5,1,ivory);
      else for(let j=0;j<3;j++) stroke('M-8 '+(-5+j*3)+'l5 2',1.6,ink);
      if (rest < .5) for(const dx of [-3,5]) r(dx,-3,1,1,ivory);
      c.restore();
    }
    if (lion) {
      const x = 91 + Math.sin(progress * 12) * respond * 22,
        y = 69 - Math.abs(Math.sin(progress * 12)) * respond * 16;
      oval(x, 70, 8, 2, '#65432f88');
      oval(x, y, 7, 7, ink);
      oval(x, y, 6, 6, '#ef4e46');
      oval(x - 2, y - 2, 2, 2, '#ffd772');
    } else if (progress > 0) {
      const y = 85 - Math.min(1, progress * 3) * 27;
      for (let j = 0; j < 8; j++) r(83 + j * 2, y + Math.sin(j) * 3, 3, 11, '#ffec76');
      r(82, y + 5, 18, 2, '#9b6828');
    }
  }
}

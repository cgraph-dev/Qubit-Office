import { civicPad } from './civicDeck';
import { districts, districtJoin, flueMount } from './districtRoofs';
import { tools } from '../../world/render/drawingTools';
import { crown, frontLedge, ledge, returns } from '../../art/town/roofForms';
import { displayCases } from '../../art/town/cityScale';
import { cutPane } from './windows';
// Painted in the building's local 100 x 100 space, before its sign and door
// animations. The lanterns and marquee lights get another pass at street level.
type C = CanvasRenderingContext2D;

export function eaves(c: C, x: number, y: number, width: number, height: number, lift: number) {
  const centre = x + width / 2;
  ledge(c, centre - width * .32, y, width * .64, Math.min(5, height * .38), '#485975', '#ffe4a3');
  for (let row = 0; row <= height; row++) {
    const f = row / height;
    const half = width * (0.32 + 0.18 * f * f);
    for (let i = Math.ceil(-half); i <= half; i++) {
      const bend = lift * Math.pow(Math.abs(i / half), 4);
      const rib = Math.round((18 * i) / half);
      c.fillStyle =
        row === height
          ? '#312638'
          : row === height - 1
            ? '#eebe6b'
            : row === 0
              ? '#99b2ab'
              : rib % 3 === 0
                ? '#263044'
                : rib % 3 === 1 || rib % 3 === -2
                  ? '#627886'
                  : '#404f64';
      c.fillRect(centre + i, y + row - Math.round(bend), 1.1, 2);
    }
  }
}

export const stationBays = [5, 72] as const;
export const vaultEdge = { left:3, right:97, run:3, spring:37 } as const;

// Reserve a solid central pier for the clock. Each pane is bounded by
// the lower of its two intersections with the elliptical head.
export function stationLights(w:number,h:number) {
  const pier=14.2*Math.min(w,h)/w+1;
  const pitch=(30-pier)/3;
  const panes=[];
  for(const side of [-1,1]) for(let bay=0;bay<3;bay++){
    const inner=pier+bay*pitch+.65, outer=pier+(bay+1)*pitch-.65;
    const height=25*Math.sqrt(1-(outer/36)**2)-2;
    panes.push({x:50+(side<0?-outer:inner),y:vaultEdge.spring-1-height,
      width:outer-inner,height,warm:bay===1});
  }
  return panes;
}

export function timberStation(c: C) {
  const { box: bar } = tools(c);
  returns(c, 28, 45, 44, 49, 5);
  for(const x of [3,95]){
    bar(x,46,2,49,'#183959');
    bar(x+.5,47,.5,46,'#528997');
  }
  for (const x of stationBays) {
    // One pair of structural jambs per bay. Keep the display, glazing
    // and sill inside the same opening, including the lamp swing.
    bar(x,46,23,48,'#183959');
    for (const u of [x,x+20]) {
      bar(u,46,3,48,'#472e3e');
      bar(u+.5,47,1.8,43,'#a24e35');
      bar(u+.5,47,.6,43,'#ffcb7c');
      bar(u-.5,88,4,6,'#526176');
      bar(u-.5,88,4,1,'#e1ba7d');
    }
    bar(x+3,48,17,10,'#152c42');
    for (let i=0;i<3;i++) {
      const u=x+4+i*5.2;
      bar(u,50,4.6,6,'#215369');
      bar(u+.5,51,3.6,1,i===1?'#ffe9a8':'#85e8e4');
      bar(u+.5,54,3,1,'#e1ba7d');
    }
    bar(x+3,61,17,19,'#b27849');
    bar(x+3.5,62,16,17,'#ffe7bd');
    cutPane(c,x+4,63,15,15,true);
    for(let i=0;i<4;i++){
      bar(x+4+i*4,83,3,8,'#a95739');
      bar(x+4+i*4,83,1,7,'#da8856');
    }
    bar(x+3,92,17,1,'#ebb363');
    frontLedge(c,x+3,80,17,1,'#763c35','#ffd282');
    frontLedge(c,x-1,59,25,2,'#245467','#ffdc99');
  }
  // The moving marquee owns the bulbs. The fixed beam carries no
  // second set of lights and terminates flush with the vault return.
  const {left,right,run}=vaultEdge;
  bar(left,vaultEdge.spring,right-left,10,'#703431');
  bar(left,46,right-left,1,'#e2af6d');
  frontLedge(c,left,42,right-left,run,'#336672','#ffcf7e');
}

export function theatreWings(c: C) {
  for (const x of [1, 71]) {
    for (const u of [x+3, x+24]) {
      c.fillStyle = '#803442';
      c.fillRect(u, 34, 3, 60);
      c.fillStyle = '#eba452';
      c.fillRect(u+.6, 35, .55, 58);
    }
    // Deep ticket bays share the office reflection and warm interior pass.
    const left = x + 6;
    c.fillStyle = '#281f38';
    c.fillRect(left, 63, 18, 30);
    for (let bay = 0; bay < 3; bay++) {
      const u = left + 0.6 + bay * 5.8;
      c.fillStyle = '#c68557';
      c.fillRect(u, 69, 5.2, 21);
      cutPane(c, u + .4, 70, 4.4, 4, true, true);
      cutPane(c, u + .4, 75, 4.4, 10, bay === 1);
      c.fillStyle = '#693546';
      c.fillRect(u + .4, 86, 4.4, 3.4);
      c.fillStyle = '#f9d890';
      c.fillRect(u + 1, 86.8, 3, .7);
    }
    frontLedge(c,left-1,86,20,1,'#673444','#ffdb90');
    frontLedge(c,left-1,92,20,1,'#504054','#ddaa78');
    c.fillStyle = '#2b1835';
    c.fillRect(left - 2, 63, 22, 6);
    for (let j = 0; j < 11; j++) {
      c.fillStyle = j % 2 ? '#90283c' : '#c2463b';
      c.fillRect(left - 2 + j * 2, 64, 2, 3);
    }
    frontLedge(c,left-2,67,22,1,'#713746','#ffcf7e');
    frontLedge(c,x+2,60,24,2,'#633045','#ffd388');
  }
}

export function lanterns(c: C, id: string, t: number, night: number, w: number, h: number) {
  const opera = id === 'theatre';
  c.save();
  c.scale(w / 50, h / 50);
  c.translate(-50, -100);
  if (opera) {
    for (const left of [5, 75]) {
      for (let j = 0; j < 11; j++) {
        const u = left + j * 2 + .5;
        const lit = (Math.floor(t * 5) + j) % 4 < 2;
        if (lit && night > 0) {
          c.fillStyle = '#ffae4355';
          c.fillRect(u - .9, 64, 2.8, 4);
        }
        c.fillStyle = lit ? '#fffbd0' : '#eda455';
        c.fillRect(u, 65, 1, 1.5);
      }
    }
  }
  for (const x of opera ? [8, 24, 76, 92] : [6, 94]) {
    c.save();
    c.translate(x, opera ? 37 : 46);
    c.scale(h/w,1);
    c.rotate(0.1 * Math.sin(t * 1.6 + x * 0.18));
    c.fillStyle = '#402736';
    c.fillRect(-0.35, 0, 0.7, 17);
    c.fillStyle = '#e49a42';
    c.fillRect(-0.45, 14, 1, 4);
    if (night > 0) {
      c.save();
      c.globalAlpha = night * 0.4;
      const light = c.createRadialGradient(0, 9, 0, 0, 9, 11);
      light.addColorStop(0, '#ffb934');
      light.addColorStop(1, '#ff853500');
      c.fillStyle = light;
      c.fillRect(-11, -2, 22, 22);
      c.restore();
    }
    c.fillStyle = '#572133';
    c.fillRect(-2, 3, 4, 12);
    for (const [a, b, color] of [
      [0, 0, '#831c32'],
      [0.4, 0.8, '#e3442c'],
      [1.2, 1.3, '#ff9434'],
    ] as const) {
      c.fillStyle = color;
      c.beginPath();
      c.ellipse(-a * 0.4, 9, (opera ? 2.45 : 3.1) - a, 5 - b, 0, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = '#ffe797';
    for (const y of [4, 13]) c.fillRect(-1.6, y, 3.2, 0.7);
    c.restore();
  }
  c.restore();
}

// Reuse the host tree's checked footprint, wind pivot and shadow position.
const palms = new Map<string, HTMLCanvasElement>();
export function datePalm(sprite: { canvas: {width:number;height:number}; ax: number; ay: number }, lean: number) {
  const { width, height } = sprite.canvas;
  const key = [width, height, sprite.ax, sprite.ay, lean].join('/');
  let crown = palms.get(key);
  if (crown) return crown;
  crown = document.createElement('canvas');
  crown.width = width * 4;
  crown.height = height * 4;
  const g = crown.getContext('2d')!;
  g.scale(4,4);
  g.translate(sprite.ax, sprite.ay);
  g.scale(Math.min(sprite.ax, width - sprite.ax) / 17, sprite.ay / 40);
  g.fillStyle = '#37233b50';
  g.beginPath();
  g.ellipse(0, -1, 7, 1.8, 0, 0, Math.PI * 2);
  g.fill();
  for (let i = 0; i < 27; i++) {
    const u = Math.round(lean * 2 * Math.sin(i / 17));
    g.fillStyle = '#553949';
    g.fillRect(u - 2, -i - 1, 4, 1);
    g.fillStyle = i % 4 ? '#b1663d' : '#eeb35f';
    g.fillRect(u - 1, -i - 1, 2, 1);
  }
  g.translate(2 * lean, -26);
  for (const d of [-1, 1]) {
    for (const [span, rise, drop, base, light] of [
      [10, 4, 10, '#245344', '#498549'],
      [14, 10, 3, '#1d5351', '#69a444'],
      [10, 17, -6, '#25695b', '#a1bd4e'],
      [4, 14, -10, '#327950', '#aeca59'],
    ] as const) {
      for (let j = span; j >= 0; j--) {
        const f = j / span;
        const x = d * j,
          y = Math.round(f * (drop * f - rise * (1 - f) * 2));
        g.fillStyle = base;
        g.fillRect(x, y, 1, 2 + Math.floor(4 * (1 - f)) + (j % 2));
        g.fillStyle = light;
        g.fillRect(x, y, 1, 1 + (j % 3 === 0 ? 1 : 0));
      }
    }
    g.fillStyle = '#80432a';
    g.fillRect(d * 2 - 1, 1, 3, 4);
    g.fillStyle = '#f29636';
    g.fillRect(d * 2 - 1, 1, 2, 2);
  }
  palms.set(key, crown);
  return crown;
}

// A small trail gate at the bend in the forest path. The path remains
// visible through the posts, with the lanterns mounted on their outer faces.
export function trailGate(c: C, t: number, night: number, canopy = false) {
  const { box: block } = tools(c);
  c.save();
  c.scale(2, 2);
  c.translate(111, 179);
  if (!canopy) for (const x of [-10, 10]) {
    block(x - 2, -18, 4, 19, '#452735');
    block(x - 1.5, -17, 2, 16, '#bd4935');
    block(x - 1.5, -15, 0.8, 13, '#ed8047');
    block(x - 3, -3, 6, 5, '#414057');
    block(x - 2, -3, 4, 3, '#999890');
    block(x - 2, -3, 4, 0.8, '#ebe1be');
  }
  if (!canopy) { c.restore(); return; }
  block(-16, -19, 32, 3, '#542735');
  block(-16, -19, 32, 1, '#ed6244');
  block(-13, -14, 26, 2, '#aa4030');
  block(-2, -18, 4, 6, '#653334');
  block(-1, -18, 2, 5, '#ecb354');
  eaves(c, -19, -25, 38, 6, 3);
  for (const sign of [-1, 1]) {
    c.save();
    c.translate(sign * 14, -18);
    c.rotate(0.13 * Math.sin(t * 1.6 + sign));
    block(-0.4, 0, 0.8, 11, '#4e2837');
    block(-2, 3, 4, 6, '#442838');
    block(-2.6, 4, 5.2, 4, '#c73b32');
    block(-1.5, 4, 3, 4, '#ffb043');
    block(-0.5, 4, 1, 4, '#ffec93');
    if (night > 0) {
      const light = c.createRadialGradient(0, 6, 1, 0, 6, 9);
      light.addColorStop(0, '#ffba47bb');
      light.addColorStop(1, '#ffb63200');
      c.globalAlpha = night;
      c.fillStyle = light;
      c.fillRect(-9, -3, 18, 18);
    }
    c.restore();
  }
  c.restore();
}

// Folded slate and glass clerestories above the repair bays.
export function coachHouse(c: C) {
  const { box: r } = tools(c);
  for (const x of [6, 73]) {
    ledge(c,x-2,45,26,4,'#20465c','#ffd086');
    for(let i=0;i<4;i++){
      const u=x+1+i*5;
      r(u,45,3,2,'#16263d');
      r(u+.5,45,2,1,'#fff6b8');
    }
    for (const u of [x - 2, x + 24]) {
      r(u - 1, 52, 2, 40, '#8c5440');
      for (let j = 0; j < 10; j++) r(u - 1, 52 + j * 4, 2, 1, '#d29163');
      r(u - 1.5, 54, 3, 7, '#293040');
      r(u - 1, 55, 2, 4, '#ffca65');
    }
  }
}

// Secondary streets share the landmarks' roof materials. Leave the centre
// clear for the original clock, shop signs, moving doors and direction lights.
export function neighbourhood(c: C, id: string) {
  const ink = '#29243b', cream = '#fff0bd';
  const { box: bar } = tools(c);
  // Blade signs hang clear of the venue names and central doorway. Two
  // separate wires sag between the arcade's bracket and its service mast.
  if (id === 'arcade' || id === 'restaurant') {
    if (id === 'arcade') {
      for (const x of [13, 86]) {
        bar(x, 8, 2, 20, ink);
        bar(x - 2, 10, 6, 2, cream);
      }
      for (let i = 0; i <= 73; i++) {
        const sag = Math.sin(i * Math.PI / 73);
        bar(14 + i, 11 + sag * 4, 1.1, 1.2, ink);
        bar(14 + i, 14 + sag * 5, 1.1, 1, ink);
        if (i % 8 === 4) {
          bar(13 + i, 15 + sag * 5, 3, 4, i % 16 === 4 ? '#ff678e' : '#63ebe8');
          bar(14 + i, 15 + sag * 5, 1, 3, cream);
        }
      }
    }
    for (const x of id === 'arcade' ? [17, 83] : [83]) {
      // The bowl hangs from the fascia between the gallery and lantern.
      c.save();
      if(id==='restaurant'){
        c.translate(86,29);
        c.scale(.42,.42);
        c.translate(-x,0);
      }
      const pizza = x === 83;
      const y = 36;
      const rim = pizza ? '#ff577d' : '#5ff1df';
      bar(x - 8, y - 10, 16, 2, ink);
      for (const dx of [-5, 4]) bar(x + dx, y - 9, 1, 5, ink);
      bar(x - 9, y - 6, 18, 19, ink);
      bar(x - 8, y - 5, 16, 17, rim);
      bar(x - 7, y - 4, 14, 15, '#401f49');
      if (id === 'restaurant') {
        // A steaming porcelain noodle bowl for the ramen shop.
        for(const dx of [-3,0,3]) {
          bar(x+dx,y-3,1,2,cream);
          bar(x+dx+1,y-1,1,2,cream);
        }
        bar(x-6,y+2,13,2,'#ffb44d');
        for(let i=0;i<4;i++) bar(x-5+i,y+4+i,11-2*i,1,cream);
        bar(x-3,y+8,7,1,rim);
      } else if (pizza) {
        for (let j = 0; j < 11; j++) {
          const half = Math.floor((10 - j) / 2);
          bar(x - half, y - 2 + j, half * 2 + 1, 1, j < 2 ? '#f49745' : '#ffe07a');
        }
        for (const [u, v] of [[-3, 0], [1, 1], [-1, 4]]) bar(x + u, y + v, 2, 2, '#e63351');
      } else {
        // A split-top loaf with three scores and rising steam.
        bar(x - 6, y + 3, 12, 5, '#be5e31');
        bar(x - 5, y + 2, 10, 4, '#ffbd55');
        for (const dx of [-3, 0, 3]) {
          bar(x + dx, y + 2, 1, 2, cream);
          bar(x + dx - 1, y + 4, 1, 1, cream);
          bar(x + dx + 1, y - 2, 1, 2, cream);
        }
      }
      c.restore();
    }
  }
  if (id === 'fire') {
    for (const x of [17.5, 82.5]) {
      for (const u of x < 50 ? [4, 19.5] : [79.5, 94]) {
        bar(u, 24, 2, 18, '#7b3836');
        for (let i = 0; i < 5; i++) bar(u, 25 + i * 3.5, 2, 2, '#d5956a');
      }
    }
  } else if (id === 'school') {
    // Swept tile wings around the school bell and a vermilion timber gallery.
    for (const x of [1, 69]) {
      bar(x + 2, 37, 26, 5, '#713443');
      for (let j = 0; j < 6; j++) bar(x + 4 + 4 * j, 38, 2, 3, '#eab076');
      for (const a of [x + 4, x + 26]) {
        bar(a, 42, 3, 48, '#812e38');
        bar(a, 42, 1, 45, '#ec6941');
        bar(a, 86, 3, 3, '#d4a84e');
      }
      eaves(c, x + 1, 60, 28, 6, 2);
    }
  } else if (id === 'cafe' || id === 'market') {
    // Mansard dormers flank the cup. Iron scrollwork casts a shadow below
    // the flower boxes and above the painted sign.
    for (const x of [18, 82]) {
      if (id==='market') {
        bar(x - 6, 10, 14, 11, '#1e193956');
        bar(x - 6, 9, 12, 11, ink);
        bar(x - 5, 10, 10, 9, '#e4b47d');
        bar(x - 4, 10, 8, 8, '#364e63');
        bar(x - 3, 11, 6, 5, '#a3c6d2');
        bar(x, 11, 1, 6, ink);
        crown(c, x - 8, 1, 16, 8, '#466988', cream);
      }
      const left = x < 50 ? 8 : 54;
      c.save();
      if(id==='cafe')c.translate(0,3);
      bar(left, 42, 37, 4, '#301b3977');
      bar(left, 42, 37, 2, ink);
      bar(left, 37, 37, 1, ink);
      for (let j = 0; j < 10; j++) {
        bar(left + 4 * j, 37, 1, 6, ink);
        bar(left + 4 * j, 36, 1, 1, '#ffc264');
        if (j < 9) bar(left + 1 + j * 4, 39, 3, 1, '#362e40');
      }
      c.restore();
    }

  }
}

// The static street study and animated frontage share the same round dial.
export function clockFace(c: C, id: string, w: number, h: number, t = 0) {
  const size = Math.min(w, h) * (id === 'station' ? 1.42 : 1);
  c.save();
  c.translate(50, id === 'station' ? 21 : 23);
  c.scale(size / w, size / h);
  for (const [radius, color] of [[10, '#24243f'], [9, '#eaa443'], [8, '#fff3ce']] as const) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(0, 0, radius, 0, Math.PI * 2);
    c.fill();
  }
  c.fillStyle = '#713a38';
  for (let j = 0; j < 12; j++) {
    c.rotate(Math.PI / 6);
    c.fillRect(-0.45, -7.5, 0.9, j % 3 ? 0.9 : 1.7);
  }
  const seconds = 36600 + t;
  for (const [period, length, width] of [[43200, 4.5, 1.6], [3600, 6, 1], [60, 7, 0.6]]) {
    c.save();
    c.rotate((seconds / period) * 2 * Math.PI);
    c.fillStyle = period === 60 ? '#ce342c' : '#24243f';
    c.fillRect(-width / 2, -length, width, length + 1);
    c.restore();
  }
  c.restore();
}

export function roofLife(c: C, id: string, w: number, h: number, t: number, rise: number) {
  if (id === 'alley' && rise) {
    c.save();
    c.scale(2,2);
    c.translate(-w/2,-h);
    const {wings}=districts.alley;
    for(const [i,[a,b,height]] of wings.entries()){
      const next=wings[i+1];
      const {face}=districtJoin(w,h,a,b,height,next?.[2]);
      for(let u=2;u<face-3;u+=2){
        const level=1+Math.floor(2.4*(1+Math.sin(t*3+u*.44+a)));
        c.fillStyle=u%6===0?'#ff8bdf':'#73fff1';
        c.fillRect(a*w/100+u,4-height-level,1,level);
      }
    }
    c.restore();
  }
  if (id === 'homes') {
    // Short balcony lines stay inside the two recessed bays.
    c.save();
    c.scale(w / 50, h / 50);
    c.translate(-50, -100);
    for (const x of [12, 67]) {
      c.fillStyle = '#362939';
      c.fillRect(x, 51, 21, 1);
      for (let i = 0; i < 3; i++) {
        c.save();
        c.translate(x + 2 + i * 6, 51);
        c.transform(1, 0, .13 * Math.sin(t * 2 + i + x), 1, 0, 0);
        c.fillStyle = ['#e26d5c', '#fff1c8', '#79c9c4'][i];
        c.fillRect(0, 0, 5, 7);
        c.fillStyle = '#36293966';
        c.fillRect(0, 5, 5, 1);
        c.restore();
      }
    }
    c.restore();
    return;
  }
  if (id === 'arcade') {
    // Reflected motion keeps the ball inside each miniature brick-breaker screen.
    const { starts, width, top, bottom } = displayCases(w, h,id);
    c.save();
    c.scale(w / 50, h / 50);
    c.translate(-50, -100);
    c.fillStyle = '#fff7b2';
    for (const x of starts) {
      const phase = t * 1.7 + x;
      const u = x + width / 2 + (width / 2 - 4) * Math.sin(phase);
      const v = bottom - 8 - (bottom - top - 13) * Math.abs(Math.sin(phase * 2));
      c.fillRect(u - .7, v - .7, 1.4, 1.4);
    }
    c.restore();
    return;
  }
  if (id === 'police' || id === 'hospital') {
    const police=id==='police';
    if(police && !rise)return;
    const {lights,shoulder}=civicPad(id,w,h);
    const {box}=tools(c);
    const pole=-.86*w, top=2*(shoulder-h)-30;
    box(pole,top,2,30,'#17243c');
    for(let i=0;i<12;i++){
      const y=top+2+Math.sin(t*3-i*.45)*i*.18;
      box(pole+2+i,y,1,14,police?'#214576':'#ad3945');
      box(pole+2+i,y+10,1,2,'#ffcf73');
    }
    for(const {x,y} of lights){
      box(2*x-w-1.4,2*(y-h-2),2.8,1.8,t%2<.24?'#fffac6':'#ed5347');
    }
    return;
  }
  if(id === 'theatre' || id === 'station'){
    c.save();
    c.scale(w / 50,h / 50);
    c.translate(-50,-100);
    const opera=id==='theatre';
    const y=opera ? 42 : 44;
    for(let i=0;i<21;i++){
      const x=50+(i-10)*(opera?2.45:4.5);
      const pulse=(i+Math.floor(t*5))%7;
      c.fillStyle=pulse<2?'#ffcd5466':'#502f38';
      c.fillRect(x-1,y-1,2,2);
      c.fillStyle=pulse<2?'#fffbd2':'#ffa950';
      c.fillRect(x-.5,y-.7,1,1.3);
    }
    c.restore();
  }
  if (id === 'station' || id === 'school' || id === 'hall') {
    c.save();
    c.scale(w / 50, h / 50);
    c.translate(-50, -100);
    clockFace(c, id, w, h, t);
    c.restore();
    return;
  }
  if (id === 'studio' || id === 'tech') {
    c.save();
    c.scale(w / 50, h / 50);
    c.translate(-50, -100);
    if (id === 'studio') {
      c.fillStyle = t % 2 < 0.3 ? '#ffecd0' : '#dd383e';
      c.beginPath();
      c.arc(80.5, -6-rise*100/h, 1.55, 0, Math.PI * 2);
      c.fill();
      const meterBase = displayCases(w,h,id).sign + 9;
      for (const x of [12, 72]) {
        for (let i = 0; i < 6; i++) {
          const level = Math.round(3 + 2 * Math.sin(t * 4 + i * 2 + x));
          c.fillStyle = i % 3 ? '#ffb762' : '#ff6276';
          c.fillRect(x + i * 2.7, meterBase - level, 1.6, level);
        }
      }
    } else {
      // Clip the moving reflection to the roof glass, away from the visitor panes.
      c.beginPath();
      c.moveTo(31, 5);
      c.lineTo(69, 5);
      c.lineTo(79, 19);
      c.lineTo(21, 19);
      c.clip();
      const u = (t / 8 % 1) * 112;
      c.transform(1, 0, -0.5, 1, u, 0);
      c.fillStyle = '#d6ffff4d';
      c.fillRect(0, 5, 5, 14);
      c.fillRect(7, 5, 1, 14);
    }
    c.restore();
    return;
  }
  if (id !== 'suburb' && id !== 'cafe') return;
  c.save();
  const top=flueMount(id,w,h);
  c.translate(2*top.x-w,2*(top.y-h-7));
  c.scale(w / 50, h / 50);
  for (let i = 0; i < 6; i++) {
    const age = (t / 2.5 + i / 6) % 1;
    const dx = Math.sin(age * 7 + t) * 1.5 + age * 4;
    c.fillStyle = id === 'cafe' ? '#fff4d8' : '#dfe9ff';
    c.globalAlpha = (1 - age) * 0.64;
    c.beginPath();
    c.ellipse(dx, -13 * age, 1 + age * 2.6, 1.7 + age * 1.3, 0, 0, 2 * Math.PI);
    c.fill();
  }
  c.restore();
}

// Dynamic lamps only on flat ledges. Vaults, spires and gables use
// their own fixtures instead of a horizontal row over empty corners.
export function roofAtmosphere(c: C, id: string, w: number, h: number, t: number, night: number) {
  if (w <= 0 || h <= 0) return;
  c.save();
  c.scale(2, 2);
  c.translate(-w / 2, -h);
  const span = Math.max(18, w);
  const top = -h * 0.012;
  const roofDepth = Math.max(9, Math.min(18, h * 0.18));
  c.beginPath();
  // roofLife's transform maps the sprite-local [0, width] range to the
  // centered facade. Keep the treatment in that range so it cannot produce
  // a shadow bar in the surrounding sky.
  c.rect(0, top - 4, span, roofDepth + 8);
  c.clip();

  // Small, evenly spaced roofline lamps establish one placement rule without
  // turning every roof into a neon strip. They only brighten after dusk.
  const lampAlpha = Math.max(0, Math.min(1, night)) * (0.32 + 0.12 * Math.sin(t * 1.7));
  if (lampAlpha > 0 && !['station','castle','port','restaurant','hall','theatre'].includes(id)) {
    c.globalAlpha = lampAlpha;
    c.fillStyle = '#ffd88a';
    const count = Math.max(4, Math.min(12, Math.round(span / 13)));
    for (let i = 0; i < count; i++) {
      const u = span * 0.11 + (i + 0.5) * (span * 0.78 / count);
      const slope = Math.abs(u - span * 0.5) / Math.max(1, span) * 2.6;
      c.fillRect(u - 0.7, top + 2.1 + slope, 1.4, 1.2);
    }
  }

  // Deterministic motes read as rooftop dust, steam or light rain. Their
  // short paths remain above the roofline and avoid random per-frame churn.
  if (night > 0.08) {
    c.globalAlpha = Math.min(0.58, night * 0.62);
    for (let i = 0; i < 4; i++) {
      const phase = (t * (0.28 + i * 0.035) + i * 0.23 + id.length * 0.017) % 1;
      const u = span * (0.32 + i * 0.12) + Math.sin(t * 0.8 + i) * 1.2;
      const v = top - 2 - phase * Math.min(10, h * 0.08);
      c.fillStyle = i % 2 ? '#a9eaff' : '#ffe3a2';
      c.fillRect(u - 0.45, v, 0.9, 0.9);
    }
  }
  c.globalAlpha = 1;
  c.restore();
}

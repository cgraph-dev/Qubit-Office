import { tools } from '../../world/render/drawingTools';
import { crown, cupola, gable, ledge, returns } from '../../art/town/roofForms';
import { displayCases, facadeSignY } from '../../art/town/cityScale';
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

export function timberStation(c: C) {
  const { box: bar } = tools(c);
  for (const x of [6, 73]) {
    // One opening per ticket booth. The window stays clear of the
    // brass counter, departure board and the two suspended lanterns.
    bar(x,48,21,45,'#183959');
    ledge(c,x-1,47,23,4,'#286888','#ffce7e');
    for(const u of [x-1,x+20]){
      bar(u,48,2,44,'#813932');
      bar(u,48,.8,44,'#ffd680');
    }
    bar(x+1,49,19,10,'#152c42');
    for (let i=0;i<3;i++) {
      const u=x+2+i*6;
      bar(u,50,5,7,'#215369');
      bar(u+.5,51,4,1,i===1?'#ffe9a8':'#85e8e4');
      bar(u+.5,54,3,1,'#e1ba7d');
    }
    bar(x+2,61,17,18,'#b27849');
    bar(x+3,62,15,16,'#ffe7bd');
    cutPane(c,x+3,62,15,16,true);
    bar(x+3,65,15,1,'#704337');
    for (const u of [x+6,x+14]) bar(u,62,.7,16,'#704337');
    ledge(c,x+1,79,19,2,'#763c35','#ffd282');
    for (let i=0;i<4;i++) {
      bar(x+3+i*4,82,3,9,'#a95739');
      bar(x+3+i*4,82,1,8,'#da8856');
    }
    bar(x+2,92,17,1,'#ebb363');
    for (const u of [x - 1, x + 18]) {
      bar(u, 46, 3, 47, '#673538');
      bar(u, 46, 1, 44, '#e78c54');
      bar(u - 0.5, 89, 4, 5, '#4e4753');
    }
  }
  returns(c, 27, 45, 46, 49, 5);
  bar(3, 43, 94, 5, '#703431');
  for (let i = 5; i < 98; i += 4) bar(i, 44, 2, 3, '#e2af6d');
  // The barrel vault ends in a copper gutter over two covered ticket bays.
  ledge(c, 2, 43, 96, 7, '#336672', '#ffcf7e');
  for(const x of [3,72]){
    gable(c,x,27,25,16,'#38808b','#193a52','#964948','#ffcc7b',4);
    for(let i=0;i<3;i++)bar(x+9+i*3,39,2,3,'#ffdea4');
    ledge(c,x,59,25,6,'#245467','#ffdc99');
    for(const u of [x+1,x+21]) {
      bar(u,60,3,33,'#472e3e');
      bar(u,61,1,29,'#eda766');
      bar(u-1,86,5,6,'#536079');
    }
  }
}

export function theatreWings(c: C) {
  for (const x of [1, 71]) {
    const centre = x < 50 ? 14 : 86;
    c.fillStyle='#653545';
    c.fillRect(centre-10,19,20,13);
    gable(c, centre-12, 4, 24, 21, '#437887', '#203951','#a44b41', '#f1bd72',4);
    for(let i=-1;i<=1;i++){
      c.fillStyle='#302137';
      c.fillRect(centre+i*5-2,24,4,7);
      c.fillStyle='#ffd783';
      c.fillRect(centre+i*5-1.5,25,3,4);
    }
    ledge(c, centre-12, 32, 24, 3, '#843d38', '#ffc87c');
    returns(c, centre-10, 34, 20, 54, 3);
    for (const u of [x + 3, x + 24]) {
      c.fillStyle = '#622639';
      c.fillRect(u, 36, 3, 54);
      c.fillStyle = '#d85239';
      c.fillRect(u, 36, 1.8, 53);
      c.fillStyle = '#f7c578';
      for (const y of [40, 64, 88]) c.fillRect(u - 0.4, y, 3.8, 1.5);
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
    ledge(c, left - 1, 84, 20, 2, '#673444', '#ffdb90');
    ledge(c, left - 1, 90, 20, 3, '#504054', '#ddaa78');
    c.fillStyle = '#2b1835';
    c.fillRect(left - 2, 63, 22, 6);
    for (let j = 0; j < 11; j++) {
      c.fillStyle = j % 2 ? '#90283c' : '#c2463b';
      c.fillRect(left - 2 + j * 2, 64, 2, 3);
    }
    ledge(c, left - 2, 67, 22, 1.5, '#713746', '#ffcf7e');
    eaves(c, x + 2, 57, 24, 7, 3);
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
    if (opera) c.scale(h/w,1);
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
    gable(c, x-2, 0, 25, 21, '#586d82', '#324054', '#934633', '#f1cc98', 4);
    r(x + 4, 13, 13, 7, '#292e45');
    for (let i = 0; i < 4; i++) {
      r(x + 5 + i * 3, 14, 2, 5, '#79aec2');
      r(x + 5 + i * 3, 14, 2, 2, '#cae9dc');
    }
    r(x - 1, 21, 23, 2, '#362f41');
    r(x - 1, 21, 23, 0.8, '#d98d58');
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
    }
  }
  if (id === 'fire') {
    // Twin copper dormers. The rotating beacons sit just below the cornices.
    for (const x of [17.5, 82.5]) {
      bar(x - 8, 8, 18, 10, '#16183366');
      bar(x - 8, 7, 16, 10, ink);
      bar(x - 7, 8, 14, 8, '#984039');
      for (let i = 0; i < 7; i++) {
        bar(x - 9 + i, 8 - i, 18 - 2*i, 1.2, ink);
        if (i < 5) bar(x - 6 + i, 8 - i, 12 - 2*i, 1.1, '#537480');
      }
      bar(x - 6, 9, 12, 7, ink);
      for (let i = -5; i <= 3; i += 4) {
        bar(x + i, 10, 3, 5, '#7399ac');
        bar(x + i, 10, 3, 2, '#c8ebe5');
      }
      bar(x - 8, 16, 16, 1, cream);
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
      bar(x - 6, 10, 14, 11, '#1e193956');
      bar(x - 6, 9, 12, 11, ink);
      bar(x - 5, 10, 10, 9, '#e4b47d');
      bar(x - 4, 10, 8, 8, '#364e63');
      bar(x - 3, 11, 6, 5, '#a3c6d2');
      bar(x, 11, 1, 6, ink);
      crown(c, x - 8, id === 'cafe' ? 4 : 1, 16, id === 'cafe' ? 5 : 8, '#466988', cream);
      const left = x < 50 ? 8 : 54;
      bar(left, 42, 37, 4, '#301b3977');
      bar(left, 42, 37, 2, ink);
      bar(left, 37, 37, 1, ink);
      for (let j = 0; j < 10; j++) {
        bar(left + 4 * j, 37, 1, 6, ink);
        bar(left + 4 * j, 36, 1, 1, '#ffc264');
        if (j < 9) bar(left + 1 + j * 4, 39, 3, 1, '#362e40');
      }
    }
  } else if (['studio', 'cinema', 'cabaret', 'alley'].includes(id)) {
    // Sandstone wind catchers with shaded vents and glazed turquoise cornices.
    const tile = id === 'cabaret' ? '#933c79' : '#297886';
    if (id === 'cinema') {
      cupola(c, 50, 16, 22, 15, '#ffcb75', '#cf633d', '#60273d', '#ffdf86');
      ledge(c, 26, 20, 48, 2, '#913747', '#ffc978');
    }
    if (id === 'alley') {
      // An open shade pergola casts alternating strips across the terrace.
      for (let i = 0; i < 10; i++) {
        const u = 8 + i * 6;
        bar(u + 3, 5, 3, 16, '#24183570');
        bar(u, 3, 3, 16, '#7b3d3a');
        bar(u, 3, 1, 16, '#ffc889');
      }
      for (const v of [3, 16]) bar(6, v, 59, 2, '#c16e46');
    }
    const towers = id === 'alley' ? [76] : id === 'studio' ? [8] : [8, 76];
    for (const x of towers) {
      bar(x + 3, 8, 17, 15, '#1f132c88');
      bar(x, 3, 16, 20, ink);
      bar(x + 1, 4, 14, 17, '#e29762');
      bar(x + 10, 4, 5, 17, '#99543f');
      for (const u of [2, 5, 8, 12]) {
        bar(x + u, 8, 2, 9, ink);
        bar(x + u, 9, 0.7, 8, '#816352');
      }
      returns(c, x, 5, 16, 16, 3);
      crown(c, x - 2, -3, 20, 6, tile, cream);
      for (const y of [3, 18]) {
        bar(x - 1, y - 1, 18, 4, ink);
        bar(x - 1, y - 1, 18, 1, '#ffe29c');
        for (let j = 0; j < 8; j++) bar(x + j * 2, y, 2, 2, j % 2 ? tile : cream);
      }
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

export function roofLife(c: C, id: string, w: number, h: number, t: number) {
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
  if (id === 'police') {
    c.save();
    c.scale(w / 50, h / 50);
    c.translate(0, -99);
    c.fillStyle = t % 2 < .24 ? '#fffac6' : '#ed5347';
    c.fillRect(-1.25, -1, 2.5, 2.5);
    c.restore();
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
      c.arc(80.5, 2.5, 1.55, 0, Math.PI * 2);
      c.fill();
      const meterBase = facadeSignY(w,h,61) + 9;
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
  c.scale(w / 50, h / 50);
  c.translate(id === 'cafe' ? -1 : -27, id === 'cafe' ? -89 : -98);
  for (let i = 0; i < 6; i++) {
    const age = (t / 2.5 + i / 6) % 1;
    const dx = (id === 'cafe' ? (i % 3 - 1) * 4 : 0) + Math.sin(age * 7 + t) * 1.5 + age * 4;
    c.fillStyle = id === 'cafe' ? '#fff4d8' : '#dfe9ff';
    c.globalAlpha = (1 - age) * 0.64;
    c.beginPath();
    c.ellipse(dx, -13 * age, 1 + age * 2.6, 1.7 + age * 1.3, 0, 0, 2 * Math.PI);
    c.fill();
  }
  c.restore();
}

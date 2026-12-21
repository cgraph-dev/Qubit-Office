import { finishes, type Finish } from '../../world/layout/roomStyle';
import { tools } from '../../world/render/drawingTools';
export { tools };
import { crown, ledge } from './roofForms';
import { gardenSeats, runningTrail } from './gardenPaths';
import { mulberry32 } from '../../../../shared/hash';
// Foot anchors are shared with the walk grid. Static landscape work is baked once.
type C = CanvasRenderingContext2D;
function brush(c: C) {
  return (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
}
// Paint a seamless transparent meadow once. Tile-sized calls at HQ sample the
// same world coordinates as their neighbours, so the tufts cross tile seams.
let meadow: CanvasPattern | null = null;
function meadowPattern() {
  const tile = document.createElement('canvas');
  tile.width = tile.height = 768;
  const g = tile.getContext('2d')!, rand = mulberry32(227);
  // Fine, broken strokes with space between clumps. Wrap at both seams.
  function dot(x:number,y:number,w:number,h:number,color:string) {
    g.fillStyle=color;
    g.fillRect((Math.round(x)+768)%768,(Math.round(y)+768)%768,w,h);
  }
  for(let i=0;i<5500;i++){
    const x=rand()*768,y=rand()*768;
    dot(x,y,1+Math.floor(rand()*5),2,i%3?'#154d3a28':'#f8ea8147');
    if(i>=455) continue;
    dot(x-4,y,10,2,'#12493240');
    for(let j=-1;j<=1;j++){
      const h=3+Math.floor(rand()*4);
      dot(x+3*j,y-h,2,h,'#376d39a1');
      dot(x+4*j,y-h,2,2,'#c7e77da8');
    }
    if(i%18===0){
      dot(x-3,y-7,7,2,'#fff6d2');
      dot(x-1,y-9,3,6,'#fff8df');
      dot(x-1,y-7,3,2,'#ffa748');
    }
  }
  const p=g.createPattern(tile,'repeat')!;
  p.setTransform(new DOMMatrix().scale(1/3));
  return p;
}
export function turf(c:C,x:number,y:number,w:number,h:number){
  meadow ??= meadowPattern();
  c.save();
  c.imageSmoothingEnabled=false;
  c.fillStyle=meadow;
  c.fillRect(x,y,w,h);
  c.restore();
}
export function seat(c: C, x: number, y: number, finish: Finish = 'grove') {
  const [ink, enamel, brass, light] = finishes[finish];
  const r = brush(c);
  r(x - 15, y - 2, 31, 3, '#30213755');
  for (const a of [x - 13, x + 10]) {
    r(a, y - 16, 3, 16, ink);
    r(a + 1, y - 15, 1, 14, '#718191');
  }
  for (const b of [y - 16, y - 12, y - 7, y - 5]) {
    r(x - 15, b, 30, 4, '#483041');
    r(x - 14, b, 28, 2, enamel);
    r(x - 14, b, 28, 1, brass);
    for (const a of [x - 12, x + 11]) r(a, b + 1, 1, 1, '#4e3843');
  }
  for (const a of [x - 15, x + 12]) {
    r(a, y - 9, 3, 6, '#32384a');
    r(a, y - 9, 3, 1, light);
  }
  for (const dx of [-13, 10]) {
    r(x + dx, y - 17, 3, 2, brass);
    r(x + dx + 1, y - 17, 1, 1, light);
  }
  r(x - 3, y - 16, 6, 6, ink);
  r(x - 1, y - 15, 2, 4, brass);
  r(x - 2, y - 14, 4, 2, brass);
}
// These boxes also sit in the moving depth queue in front of HQ.
const planters = new Map<string, HTMLCanvasElement>();
export function bed(c: C, x: number, y: number, w: number, kind = 0) {
  const key = w + '/' + kind;
  let tile = planters.get(key);
  if (!tile) {
    tile = document.createElement('canvas');
    tile.width = w * 4;
    tile.height = 72;
    const g = tile.getContext('2d')!;
    g.scale(4, 4);
    plant(g, w, kind);
    planters.set(key, tile);
  }
  c.fillStyle = '#25244138';
  c.fillRect(x + 2, y - 4, w, 6);
  c.drawImage(tile, x, y - 18, w, 18);
}

function plant(c: C, w: number, kind: number) {
  const rand = mulberry32((w * 117 + kind * 29) >>> 0);
  const teal = kind % 2 !== 0;
  const petals = [
    ['#bf2354','#ff6078','#ffe6c1'], ['#d2521f','#ffac30','#fff5a2'],
    ['#844098','#cf8afd','#fff2ff'], ['#cb5164','#ffafae','#fff9da'],
  ];
  function oval(x:number,y:number,a:number,b:number,r:number,color:string) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x,y,a,b,r,0,Math.PI*2);
    c.fill();
  }
  const r = brush(c);
  r(1,9,w-2,9,'#3b2b38');
  r(2,12,w-4,5,teal?'#316570':'#914932');
  for(let i=3;i<w-3;i+=7) {
    r(i,13,Math.min(6,w-2-i),3,teal?'#478f90':'#c07149');
    r(i,13,Math.min(6,w-2-i),.65,teal?'#74c5b7':'#f59d63');
    r(i+.5,14,.7,.7,'#ffdc94');
  }
  r(0,8,w,5,'#402e3d');
  r(.5,8,w-1,4,'#774838');
  for(let i=1;i<w-1;i+=1.35) {
    const y=8+rand()*2;
    c.save();
    c.translate(i,y+1);
    c.rotate(rand()*1.9-.95);
    const tip = 3.2+rand()*1.7;
    c.fillStyle='#19473a';
    c.beginPath();
    c.moveTo(0,0);
    c.quadraticCurveTo(-2.6,-1.7,0,-tip);
    c.quadraticCurveTo(2.4,-1.5,0,0);
    c.fill();
    c.fillStyle=rand()<.5?'#53a24e':'#99c950';
    c.beginPath();
    c.moveTo(0,-.3);
    c.quadraticCurveTo(-2,-1.9,0,-tip);
    c.lineTo(.22,-1.4);
    c.fill();
    c.restore();
  }
  r(.5,11.4,w-1,1.1,'#efaa6e');
  r(1,11.4,w-2,.4,'#ffdf95');
  for (let i=3; i<w-2; i+=4.5) {
    const y=4.2+rand()*4.1;
    const colors=petals[Math.abs(Math.floor(kind+(rand()<.28?1:0)))%4];
    r(i-.35,y,.7,10-y,'#2d6735');
    for(const d of [-1,1]){
      c.save();
      c.translate(i,y+3.6+d*.48);
      c.scale(d,1);
      c.fillStyle='#194f38';
      c.fill(new Path2D('M0 0Q0 -2.3 3.2 -2.6Q2.7 .45 0 0'));
      c.fillStyle=d<0?'#b8da60':'#86bd48';
      c.fill(new Path2D('M0 0Q0 -2 3 -2.5L1.5 -1.5Z'));
      c.restore();
    }
    // Distinct silhouettes still fit the same planter and leaf canopy.
    const bloom = Math.abs(kind) % 4;
    if (bloom === 0) {
      // Cupped tulip, split crown and shaded outer petals.
      c.save();
      c.translate(i,y);
      c.fillStyle=colors[0];
      c.fill(new Path2D('M-2.2 -1.7L-1 -.8L0 -2.6L1 -.8L2.2 -1.7Q2.6 2.2 0 2.4Q-2.6 2.2 -2.2 -1.7'));
      c.fillStyle=colors[1];
      c.fill(new Path2D('M-1.8 -1.2Q.5 -.2 1 1.7Q-1.6 2 -1.8 -1.2'));
      oval(-.7,.45,.33,.77,-.65,colors[2]);
      c.restore();
    } else if (bloom === 2) {
      // Spires of paired lavender florets.
      for(let j=0;j<4;j++) {
        const d=j%2 ? .54 : -.54;
        oval(i+d,y+1-j,1.14-j*.1,.85,d,colors[0]);
        oval(i+d,y+.65-j,.84-j*.1,.55,d,colors[1]);
      }
      oval(i,y-2.8,.52,.73,0,colors[2]);
    } else {
      const petals = bloom === 1 ? 9 : 5;
      for(let k=0;k<petals;k++) {
        const a=k*2*Math.PI/petals;
        oval(i+Math.cos(a)*1.12,y+Math.sin(a)*1.12,1.18,bloom===1?.55:.93,a,colors[k>petals/2?2:1]);
      }
      oval(i,y,.91,.91,0,colors[0]);
      oval(i,y-.22,.7,.7,0,'#ffdd61');
    }
    if(rand()<.4) {
      oval(i,11.4,.6,1.55,-.4,'#4e8d46');
      oval(i+1,12.7,.58,1.25,.8,'#9cc753');
    }
  }
}

// A copper bandstand seen from the garden gate. Work in scanlines so the
// ribs meet the same stepped eaves at both scene and street zoom.
export function bandstand(c: C) {
  const { box, oval } = tools(c);
  const wood = '#4c2b3c', brass = '#ffc673', ink = '#142d42';
  c.save();
  c.translate(288, 0);
  c.scale(.89,1);
  oval(3, 113, 56, 13, '#22364555');
  // Raised octagonal stage, inset stair treads and slatted balustrades.
  for (let j = 0; j < 17; j++) {
    const w = 43 - Math.max(j - 8, 8 - j) * 2;
    box(-w, 94 + j, 2*w, 5, wood);
    box(1-w, 94 + j, 2*w-2, 1, j % 4 === 3 ? '#96523b' : '#cb8051');
  }
  for (let i = 0; i < 4; i++) {
    const w = 14 + i * 2;
    box(-w, 108 + i * 4, 2*w, 4, wood);
    box(1-w, 108 + i * 4, 2*w-2, 3, '#ad6043');
    box(1-w, 108 + i * 4, 2*w-2, 1, '#ffdc91');
  }
  for (const dir of [-1, 1]) {
    c.save();
    c.scale(dir, 1);
    box(13, 89, 26, 13, wood);
    for (let x = 14; x < 38; x += 4) box(x, 90, 2, 11, '#d78747');
    box(12, 88, 27, 2, brass);
    ledge(c, 12, 103, 27, 4, '#a74634', brass);
    for (const [x, base] of [[35, 101], [16, 110]]) {
      box(x-3, 67, 6, base-67, wood);
      box(x-2, 68, 4, base-69, '#c57443');
      box(x-2, 74, 2, base-77, '#ffe4a3');
      for (const y of [74, base - 5]) {
        box(x-4, y, 8, 5, wood);
        box(x-3, y+1, 6, 2, brass);
      }
    }
    for (let j = 0; j < 8; j++) box(16+j, 82-j, 3, 3, '#924433');
    c.restore();
  }

  // The roof flares out at the corners, with alternating light and shade
  // on the four visible facets and narrow seams between shingle courses.
  c.save(); c.scale(1,.74);
  for (let i = 0; i < 43; i++) {
    const w = 8 + Math.floor(i * .6 + i*i * .012);
    const seam = i % 7 === 6;
    const edge = Math.floor(w * .47);
    const y = 31+i;
    box(-w-1, y, w*2+2, 2, ink);
    box(-w, y, w-edge, 1, seam ? '#15606c' : '#4fb4a3');
    box(-edge, y, edge, 1, seam ? '#125261' : '#288d87');
    box(0, y, edge, 1, seam ? '#143e53' : '#1a6d74');
    box(edge, y, w-edge, 1, seam ? '#122e49' : '#145166');
    for (const x of [-edge, 0, edge]) {
      box(x-1, y, 3, 1, ink);
      box(x-1, y, 1, 1, x < 0 ? '#fff1aa' : '#efa857');
    }
    for (const d of [-1, 1]) box((w-1)*d, y, 2, 1, brass);
  }
  for (let x = -54; x <= 54; x++) {
    const y = 73 - Math.floor(7 * (Math.abs(x)/54)**4);
    box(x, y, 1, 7, ink);
    box(x, y+1, 1, 2, brass);
    box(x, y+4, 1, 2, '#ae5842');
    if (x % 5 === 0) box(x, y+5, 1, 3, '#ffe598');
  }
  c.restore();
  for(const x of [-35,-16,16,35]) { box(x-3,57,6,19,wood);box(x-2,57,3,18,brass); }
  // Lanterns hang from the outer rafters on both sides of the steps.
  for (const x of [-27,27]) {
    box(x-1,58,2,26,ink);
    oval(x,85,5,7,ink);
    oval(x,85,4,6,'#df5035');
    oval(x-1,85,2,5,'#ffb647');
    box(x-2,91,4,2,brass);
  }
  // Open lantern and gilded spire above the ridge.
  c.scale(1,.74);
  box(-10, 23, 20, 12, ink);
  for (const x of [-7, -2, 3]) box(x, 25, 4, 7, '#ffbb57');
  crown(c, -14, 12, 28, 11, '#388d82', brass);
  box(-14, 23, 28, 2, brass);
  box(-1, 5, 2, 10, wood);
  oval(0, 10, 4, 4, ink);
  oval(0, 10, 3, 3, '#ed9440');
  box(-2, 8, 3, 2, '#fff7b4');
  c.restore();
}

// Painted once into the park cache. Keep the entrance centred on the
// north-south pedestrian route and the activity path clear at y=149.
export function parkGround(c: C) {
  const { box, oval, stroke } = tools(c);
  c.save();
  c.lineCap = 'round';
  c.lineJoin = 'round';
  const trails = runningTrail + ' M190 224V50 M288 149V112';
  for (const [w, color] of [
    [23, '#497241'],
    [20, '#b98754'],
    [17, '#e6bf83'],
  ] as const)
    stroke(trails, w, color);
  const promenade = 'M26 196H352 ' + gardenSeats.map(x => 'M' + x + ' 196V186').join(' ');
  stroke(promenade, 12, '#a47652');
  stroke(promenade, 10, '#eac68b');
  stroke('M192 208V184', 15, '#e6bf83');
  c.setLineDash([2, 10]);
  stroke(trails, 2, '#fff1c088');
  c.setLineDash([]);
  const pond = new Path2D('M38 92Q46 60 92 70C138 54 175 76 160 105Q151 136 100 123C72 137 22 125 38 92Z');
  for (const [w, col] of [
    [10, '#4e8340'],
    [7, '#817957'],
    [4, '#8ee4bf'],
  ] as const) {
    c.lineWidth = w;
    c.strokeStyle = col;
    c.stroke(pond);
  }
  const water = c.createLinearGradient(0, 70, 0, 129);
  water.addColorStop(0, '#247da3');
  water.addColorStop(1, '#48cac5');
  c.fillStyle = water;
  c.fill(pond);
  for (const [x, y] of [
    [51, 91],
    [59, 84],
    [129, 104],
    [115, 116],
    [72, 113],
  ]) {
    oval(x, y, 6, 3, '#1a6753');
    oval(x, y - 1, 5, 2, '#a4d340');
    box(x, y - 4, 4, 3, '#ff97c3');
    box(x + 1, y - 5, 2, 2, '#fffde4');
  }
  // Timber footbridge and lantern caps.
  for (let i = 0; i < 16; i++) {
    const y = 57 + i * 5;
    box(84, y, 22, 5, '#673e31');
    box(85, y, 20, 4, '#cd8c4c');
    box(85, y, 20, 1, '#ffd989');
  }
  for (const x of [81, 105]) {
    box(x, 51, 3, 83, '#503746');
    box(x, 51, 1, 81, '#fcaf61');
    for (const y of [53, 79, 106, 133]) {
      box(x - 1, y - 5, 5, 10, '#463044');
      box(x, y - 4, 3, 4, '#ffdd72');
      box(x - 1, y - 6, 5, 1, '#d58d55');
    }
  }
  bandstand(c);
  for (const x of [216, 329]) bed(c, x, 128, 26, 1);
  for (const x of [20, 90, 214, 314]) bed(c, x, 28, 44, 2);
  for (const x of [115, 222]) bed(c, x, 187, 39, 1);
  c.restore();
}

const cache = new Map<string, HTMLCanvasElement>();
export function grounds(c: C, id: string, sharedTerrain = false) {
  const key = sharedTerrain ? id + '-outside' : id;
  let sheet = cache.get(key);
  if (!sheet) {
    sheet = document.createElement('canvas');
    sheet.width = 384 * 3;
    sheet.height = 224 * 3;
    const g = sheet.getContext('2d')!,
      r = brush(g);
    g.scale(3, 3);
    if (!sharedTerrain) {
      r(0, 0, 384, 224, id === 'park' ? '#82ad59' : '#63aa58');
      turf(g, 0, 0, 384, 224);
    }
    const path = (x: number, y: number, w: number, h: number) => {
      const garden = id === 'garden';
      const stones = garden ? ['#99c8b3', '#bee0c6'] : ['#d19762', '#e7b77d'];
      const [ink, enamel, brass] = finishes[garden ? 'grove' : 'hearth'];
      r(x - 2, y - 2, w + 4, h + 4, ink);
      r(x - 1, y - 1, w + 2, h + 2, brass);
      r(x, y, w, h, enamel);
      g.save();
      g.beginPath();
      g.rect(x, y, w, h);
      g.clip();
      for (let j = 0; j < h; j += 6)
        for (let i = (j % 12 ? -5 : 0); i < w; i += 10) {
          r(x + i, y + j, 9.7, 5.7, stones[(Math.floor(i / 10) + j / 6) & 1]);
          r(x + i, y + j, 9.7, .6, '#fff3d4a0');
        }
      if (Math.min(w,h) > 20) {
        for (const k of [1, 4, w < h ? w - 5 : h - 5, w < h ? w - 2 : h - 2]) {
          r(x + (w < h ? k : 0), y + (w < h ? 0 : k), w < h ? 1 : w, w < h ? h : 1, enamel);
        }
      }
      g.restore();
    };
    if (id === 'park') parkGround(g);
    else {
      path(168, 0, 42, 224);
      path(0, 132, 384, 32);

    }
    if (id === 'garden') {
      // Connect both planting courts to the main promenade and pool.
      path(13, 33, 155, 12);
      path(210, 33, 162, 12);
      path(283, 112, 13, 20);
      path(33, 164, 10, 28);
      path(80, 164, 9, 28);
      path(295, 164, 10, 28);
      path(354, 164, 10, 28);
      path(13, 43, 12, 90);
      path(141, 43, 12, 90);
      path(77, 43, 13, 90);
      for (const x of [30, 94])
        for (let j = 0; j < 3; j++) bed(g, x, 67 + 27 * j, 42, (j + (x === 30 ? 0 : 1)) % 4);
      // A circular lily pool set into a stone apron.
      for (const [radius, color] of [
        [48, '#396745'],
        [46, '#b58759'],
        [44, '#efd5a2'],
        [38, '#544754'],
        [36, '#f9e3b6'],
        [33, '#35647a'],
        [31, '#348c9d'],
        [27, '#53bfbd'],
      ] as const) {
        g.fillStyle = color;
        g.beginPath();
        g.ellipse(289, 80, radius, radius * 0.79, 0, 0, Math.PI * 2);
        g.fill();
      }
      for (const [x, y] of [
        [267, 82],
        [307, 71],
        [295, 96],
      ]) {
        r(x - 5, y, 10, 4, '#27635c');
        r(x - 4, y - 1, 8, 4, '#8cc650');
        r(x - 2, y - 3, 4, 3, '#ffc4db');
      }
      for (const x of [224, 352]) for (const y of [59, 83, 107]) bed(g, x, y, 17, 2);
      // Four new parterres flank the entry. Keep the lamp and seat sockets open.
      for (const x of [104, 221]) {
        for (const y of [180, 198]) {
          bed(g, x, y, 49, (x + y) % 4);
        }
      }
      for (const x of [50, 315]) bed(g, x, 182, 18, 1);
    }
    cache.set(key, sheet);
  }
  c.drawImage(sheet, 0, 0, 384, 224);
}

// Keep Office sprites immutable. Tint and detail each unique silhouette once,
// so public gardens can bloom while the northern pines carry snow.
type Foliage = 'snow' | 'blossom' | 'orchard' | 'leaf';
const foliageCache = new WeakMap<HTMLCanvasElement, Partial<Record<Foliage, HTMLCanvasElement>>>();
export function foliage(base: HTMLCanvasElement, kind: Foliage) {
  const variants = foliageCache.get(base) ?? {};
  const cached = variants[kind];
  if (cached) return cached;
  const tile = document.createElement('canvas');
  tile.width = base.width;
  tile.height = base.height;
  const c = tile.getContext('2d')!;
  c.drawImage(base, 0, 0);
  c.globalCompositeOperation = 'source-atop';
  const r = brush(c);
  if (kind === 'snow') {
    for (let i = 0; i < 4; i++) {
      const radius = 4 + i * 2;
      for (let x = -radius; x <= radius; x++) {
        const y = 5 + 8 * i + Math.floor((Math.abs(x) * 11) / radius);
        const drop = ((x + radius) * 7 + i) % 3;
        r(14 + x, y, 1, 4 + drop, '#8faacf');
        r(14 + x, y, 1, 2 + drop, x > 0 ? '#cee8ff' : '#fffefa');
      }
    }
  } else {
    if (kind === 'blossom') {
      const rose = c.createLinearGradient(10, 4, 22, 32);
      rose.addColorStop(0, '#ffbfcfe8');
      rose.addColorStop(0.55, '#ee7999be');
      rose.addColorStop(1, '#682853b0');
      c.fillStyle = rose;
      c.fillRect(0, 0, tile.width, 31);
    }
    const light = c.createRadialGradient(12, 9, 2, 12, 9, 23);
    light.addColorStop(0, '#fff3a146');
    light.addColorStop(.52, '#fff3a100');
    light.addColorStop(1, '#11284173');
    c.fillStyle = light;
    c.fillRect(0, 0, tile.width, 32);
    // Separate deterministic noise from the road and plot placement stream.
    const rng = mulberry32(kind === 'leaf' ? 341 : kind === 'orchard' ? 627 : 152);
    for (let i = 0; i < 34; i++) {
      const x = Math.floor(tile.width * (0.17 + rng() * 0.66));
      const y = 5 + Math.floor(rng() * 22);
      c.globalAlpha = 1 - (0.38 * y) / 27;
      const fruit = kind === 'orchard' && i % 5 === 0;
      const pink = kind === 'blossom';
      r(x - 1, y + 1, 3, 2, pink ? '#94345a84' : '#10373495');
      if (pink) {
        r(x-1,y,3,1,'#ffb9cf');
        r(x,y-1,1,3,'#fff0ef');
        r(x,y,1,1,'#ffc251');
      } else if (fruit) {
        r(x-1,y,3,2,'#d33e2d');
        r(x,y+2,1,1,'#bb3922');
        r(x,y-1,2,1,'#6aa444');
        r(x-1,y,1,1,'#ffe386');
      } else {
        const d = i%2 ? 1 : -1;
        r(x-1,y,3,1,'#6aa444');
        r(x+d,y-1,1,1,'#cfe87e');
        r(x-d,y+1,1,1,'#467d41');
        r(x,y,1,1,'#93bf51');
      }
    }
  }
  variants[kind] = tile;
  foliageCache.set(base, variants);
  return tile;
}

export { wind } from './wind';

import { lamp } from './lamplight';
import { expanded } from './expansion';
import { groundFinish } from '../../art/town/surfaces';
import { tools } from '../../world/render/drawingTools';
import { speciesHeight } from '../../art/town/cityScale';
import { groundPitch } from '../../art/town/projection';
import { silhouette } from '../../art/town/silhouette';
import { crown, gable, ledge } from '../../art/town/roofForms';
import { windowFrame } from './windowFrame';
import { wildlife } from './wildlife';
// Keep the little masonry courses and animal silhouettes aligned at every map zoom.
const plots = new Map<string, { canvas: HTMLCanvasElement; frame: number }>();

// Reserve skyline space independently of the graves and visitor paths.
export const chapelRise=24;
export function sanctuary(
  c: CanvasRenderingContext2D,
  id: string,
  x: number,
  y: number,
  w: number,
  h: number,
  t: number,
) {
  const zoo = id === 'zoo',
    width = zoo ? 128 : 81,
    height = zoo ? 108 : 80;
  const sky=zoo?0:chapelRise;
  let plot = plots.get(id);
  if (!plot) {
    const canvas = document.createElement('canvas');
    canvas.width = width * 3;
    canvas.height = (height+sky) * 3;
    canvas.getContext('2d')!.setTransform(3,0,0,3,0,3*sky);
    plot = { canvas, frame: -1 };
    plots.set(id, plot);
  }
  const fps=zoo?16:8;
  const frame = Math.floor(t * fps);
  if (plot.frame !== frame) {
    paint(plot.canvas.getContext('2d')!, zoo, width, height, frame / fps, [width/(2*w),height/(2*h*groundPitch)]);
    plot.frame = frame;
  }
  c.save();
  c.imageSmoothingEnabled = false;
  const elevation=h*(height+sky)/height;
  c.drawImage(plot.canvas, x - w / 2, y - elevation, w, elevation);
  c.restore();
}

// Inverse of the two axes used by the park canvas. The pens stay
// projected, but a change in plot proportions must not stretch animals.

function paint(c: CanvasRenderingContext2D, zoo: boolean, w: number, h: number, t: number, zooUnits: readonly [number,number]) {
  const ink = '#29243b',
    sun = '#fff0bb',
    mid = Math.floor(w / 2);
  function r(x: number, y: number, a: number, b: number, color: string) {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), a, b);
  }
  function oval(x: number, y: number, a: number, b: number, color: string) {
    for (let j = -b; j <= b; j++) {
      const dx = Math.round(a * Math.sqrt(1 - (j / (b + 0.4)) ** 2));
      r(x - dx, y + j, 2 * dx + 1, 1, color);
    }
  }
  function flowers(x: number, y: number) {
    oval(x, y, 3, 1, '#285148');
    for (const k of [-2, 0, 2]) {
      const top = y - (k ? 2 : 4);
      r(x + k, top, 1, y - top, '#97bc55');
      r(x + k, top, 2, 2, k === 0 ? '#ffee94' : '#ce6897');
      r(x + k, top, 1, 1, '#fff0d6');
    }
  }
  c.clearRect(0,zoo?0:-chapelRise,w,zoo?h:h+chapelRise);
  if (zoo) {
    c.save();
    c.translate(2, 16);
    wildlife(c, t, zooUnits);
    c.restore();
    // Macaws perch on the upper fence, clear of the northwestern road bend.
    for (let i = 0; i < 6; i++) {
      const px = 31 + 16 * i + (i % 2 ? -2 : 2);
      const flap = Math.max(0, Math.sin(t * 2 + i * 4)) ** 8;
      const py = 16 - 2 * flap;
      const [crown, wing, chest] = [
        ['#1b99bf', '#285287', '#ffd050'],
        ['#d34843', '#902f52', '#ff9c40'],
        ['#43996a', '#166168', '#ffdb71'],
      ][i % 3];
      r(px, 16, 1, 6, ink);
      r(px - 4, 16, 9, 2, '#764034');
      r(px - 4, 16, 9, 1, '#cc935d');
      c.save();
      c.translate(px, 0);
      if (i % 2) c.scale(-1, 1);
      c.translate(0,py);
      c.scale(zooUnits[0]*speciesHeight.macaw/11,zooUnits[1]*speciesHeight.macaw/11);
      c.rotate(.09*Math.sin(t*2+i));
      function feather(x:number,y:number,a:number,b:number,color:string,angle=0){
        c.fillStyle=color;
        c.beginPath();
        c.ellipse(x,y,a,b,angle,0,Math.PI*2);
        c.fill();
      }
      for(const d of [-1,1]){
        feather(-3+d,-.6,.89,4.6,wing,.49);
        feather(-3+d,-1,.42,3.8,crown,.49);
        feather(d,-.2,1.1,.55,'#ed923c');
      }
      silhouette(c,'M-4 1Q-3 -10 1 -8Q5 -3 1 0L-1 -1Z',crown,ink);
      silhouette(c,'M0 -6L2.5 -5Q3 -1 0 -.5L-1 -2Z',chest);
      feather(-1.6-flap,-4.2-flap*2,1.8,3.3,wing,.48+flap);
      for(let j=0;j<3;j++) feather(-3+j*.8-flap,-4-j*.4-flap*2,.4,1.6,j===2?chest:crown,.58+flap);
      c.translate(1,-7.7);
      c.rotate(.45*Math.sin(i+t*1.7));
      feather(0,0,2.9,2.7,crown);
      feather(.8,.3,1.7,1.9,sun);
      feather(1,-.2,.69,(t+i)%4<.16?.12:.82,ink);
      feather(.8,-.52,.23,.23,'white');
      feather(-1,-1.5,.9,.42,'#fff8bc');
      feather(.15,1.25,1.5,.45,chest);
      silhouette(c,'M2 -.7Q5 -.2 3 2.7L2.7 1L1.6 .8Z',ink);
      feather(2.8,.4,.7,.8,'#ffb84b');
      feather(3.9,2,.42,.94,ink,.25);
      c.restore();
    }
    return;
  }
  const grass = c.createRadialGradient(mid, 39, 20, mid, 39, 50);
  grass.addColorStop(0, '#42695e');
  grass.addColorStop(0.75, '#416c55dd');
  grass.addColorStop(1, '#49704e00');
  c.fillStyle = grass;
  c.beginPath();
  c.roundRect(0, 0, w, h, 7);
  c.fill();
  for (let j = 0; j < 165; j++) {
    const x = (j * 73 + j * j * 7) % w,
      y = (j * 41 + Math.floor(j / 5)) % h;
    r(x, y, 2, 1, j % 3 ? '#12293624' : '#ffff942f');
  }
  const cross = 47;
  c.fillStyle=groundFinish(c,'promenade');
  c.fillRect(mid-5,24,11,h-24);
  c.fillRect(7,cross-4,w-14,10);
  r(mid-4,cross-3,9,8,'#513955');
  r(mid-3,cross-2,7,6,'#be9e72');
  r(mid-2,cross-1,5,4,'#584364');
  r(mid, cross-1,1,4,'#fff0c8');
  r(mid-1,cross,3,1,'#fff0c8');
  for (const side of [-1, 1]) {
    for (const y of [5, h - 3]) {
      // The south-west corner follows the curved kerb instead of crossing it.
      const inset = side < 0 && y > 5 ? 10 : 0;
      const left = side < 0 ? inset : mid + 6;
      if (inset) {
        for (let x = 0; x < inset; x++) {
          const v = y + x - inset;
          r(x, v - 2, 1, 4, ink);
          r(x, v - 1, 1, 1, '#81778a');
          if (x % 3 === 0) {
            r(x, v - 4, 1, 7, ink);
            r(x, v - 5, 1, 1, '#e1ae62');
          }
        }
      }
      r(left, y - 2, mid - 5 - inset, 4, ink);
      r(left, y - 1, mid - 5 - inset, 1, '#81778a');
      for (let x = left + 1; x < left + mid - 5 - inset; x += 3) {
        r(x, y - 4, 1, 7, ink);
        r(x, y - 5, 1, 1, '#e1ae62');
      }
    }
    for (const x of [mid + side * 13, mid + side * (mid - 7)]) {
      flowers(x < 10 ? x + 5 : x, h - 7);
      flowers(x + 2, cross - 6);
    }
  }

  const slate = '#51476b',
    stone = '#918998',
    trim = '#d5c7bb';
  function crossAt(x: number, y: number, color: string) {
    r(x, y, 1, 6, color);
    r(x - 2, y + 2, 5, 1, color);
  }
  function cypress(x: number, y: number, size: number) {
    oval(x, y, 5, 2, '#305250');
    r(x - 1, y - size, 3, size, '#493441');
    c.save();
    c.translate(x, y);
    c.transform(1, 0, Math.sin(t * 1.65 + x * 0.4) * 0.068, 1, 0, 0);
    c.translate(-x, -y);
    oval(x, y - size - 2, 5, size, '#203749');
    oval(x - 1, y - size - 4, 4, size - 1, '#295858');
    oval(x - 2, y - size - 6, 2, size - 3, '#4e8980');
    r(x - 2, y - size - 9, 1, 4, '#93ac7b');
    c.restore();
  }
  for (const s of [-1, 1]) {
    cypress(mid + s * 33, 32, 13);
    cypress(mid + s * 24, 26, 10);
    for (const y of [40, 67]) {
      for (const i of [0, 1]) {
        const x = mid + s * (14 + i * (y === 40 ? 14 : 11));
        oval(x, y, 6, 2, '#2e514d');
        r(x - 5, y - 2, 11, 3, ink);
        r(x - 4, y - 2, 9, 2, stone);
        if (i) {
          oval(x, y - 9, 4, 4, slate);
          r(x - 4, y - 9, 9, 7, slate);
          oval(x - 1, y - 9, 3, 3, trim);
          r(x - 4, y - 9, 7, 6, trim);
          crossAt(x - 1, y - 10, slate);
        } else {
          r(x - 2, y - 14, 5, 12, slate);
          r(x - 5, y - 11, 11, 4, slate);
          r(x - 2, y - 14, 3, 11, trim);
          r(x - 5, y - 11, 10, 2, trim);
        }
        flowers(x + s * 4, y + 1);
      }
    }
    cypress(mid + s * 36, 72, 10);
    // Stone grave beds, with a low bronze rail and votive lights.
    for(const u of [14,25]){
      const x=mid+s*u;
      r(x-4,69,9,5,'#342f45');
      r(x-3,69,7,4,'#a8a2a3');
      r(x-2,70,5,2,'#746984');
      r(x-1,70,3,.8,'#e5bf81');
    }
    const arch=mid+s*19;
    for(let i=-9;i<=9;i++){
      const y=76-Math.round(3*Math.cos(i*.17));
      r(arch+i,y,1,1,'#c79864');
      if(i%3===0){r(arch+i,y-1,1,78-y,ink);r(arch+i,y-2,1,1,sun);}
    }
    const x = mid + s * 7;
    r(x - 2, 68, 5, 11, ink);
    r(x - 1, 70, 3, 7, stone);
    r(x - 2, 69, 5, 1, trim);
    oval(x, 66, 5 + Math.sin(t * 5 + s), 5, '#ffc05433');
    oval(x, 66, 2, 3, ink);
    oval(x, 66, 1, 2, '#ffb444');
    r(x, 65, 1, 2, sun);
  }

  function spire(x: number, base: number, size: number) {
    crown(c, x - size - 1, base - size * 2, 2 * size + 3, size * 2, '#77669a', '#eed79b');
    crossAt(x, base - size * 2 - 5, '#ffcd72');
  }

  // The tower faces share a jamb line and a single sill datum. Keep
  // candlelight inside the leaded glass, below the crown's cast shadow.
  const {box}=tools(c);
  function lancet(x:number,y:number,width:number,height:number) {
    windowFrame(c,'chapel',x-width/2,y,width,height,(u,v,w,h)=>{
      box(u,v,w,h,'#55437a');
      const light=.5+.5*Math.sin(t*3+x);
      box(u+.15*w,v,.7*w,h,'#e79557');
      box(x-.17*w,v+.36*h,.34*w,h*(.42+.18*light),sun);
      box(u,v+h*.72,w,.35,ink);
    });
  }
  c.save();
  c.translate(40.5,44);c.scale(1.48,1);c.translate(-40.5,-44);
  oval(40, 39, 20, 3, '#29494c');
  // Raised nave with a leaded clerestory. Its sill meets the high gable.
  r(28,1,25,20,ink);
  for(let i=0;i<5;i++){
    const x=29+i*4.6;
    lancet(x+2,2,4.2,15);
  }
  gable(c,27,-10,27,12,'#517893','#343759','#8c869d',trim,3);
  ledge(c,28,1,25,1.5,slate,trim);
  for (const x of [26,54]) {
    const centre=x+.5;
    r(x-4,19,9,21,ink);
    r(x-3,20,7,18,stone);
    for(let j=0;j<6;j++){
      r(x-3,20+j*3,7,.55,'#675975');
      r(x-3+(j%2)*2,20+j*3,1,2,'#b4a195');
    }
    r(x-3,21,1,17,trim);
    r(x+3,21,1,17,slate);
    lancet(centre,22,4.5,9);
    lancet(centre,32,4.5,4.5);
    ledge(c,x-5,37,11,1,slate,trim);
    // Paired belfries rise from the same piers as the lower windows.
    r(x-4,-3,9,23,ink);
    r(x-3,-2,7,21,'#514668');
    for(const dx of [-3,3]){
      r(x+dx,-2,1.2,21,trim);
      r(x+dx,-1,1,4,'#ffdea3');
    }
    lancet(centre,5,4.6,11);
    for(const y of [-3,3,17])ledge(c,x-5,y,11,1.7,slate,trim);
    spire(x,-3,6);

  }
  // The nave sits in front of both towers. Its gable meets the wall
  // directly, without a second side return across the right tower.
  r(30,19,21,21,ink);
  r(31,20,19,19,stone);
  for(let j=0;j<6;j++){
    r(31,21+3*j,19,1,'#7b7489');
    if(j===0)r(32,22,3,1,trim);
  }
  for(const side of [-1,1]){
    const x=side<0?31:48;
    r(x,21,2,17,slate);r(x,21,1,16,trim);
    ledge(c,x-1,35,4,2,slate,trim);
  }
  for(const x of [33,48])lancet(x,25,3,10);
  gable(c,29,4,23,16,'#68548c','#362e55',stone,trim,4);
  crossAt(40,-1,'#ffd57b');
  // Radial tracery leaves a full course of stone above the entry arch.
  const {oval:disc}=tools(c);
  disc(40.5,24,3.8,3.8,ink);
  disc(40.5,24,3.2,3.2,trim);
  disc(40.5,24,2.8,2.8,slate);
  for(let i=0;i<6;i++) {
    const a=i*Math.PI/3;
    disc(40.5+Math.cos(a)*1.8,24+Math.sin(a)*1.8,.78,.78,i%2?'#cb8df5':'#e16485');
  }
  disc(40.5,24,.8,.8,sun);
  const gleam=.55+.35*Math.sin(t*2.4);
  c.save();c.globalAlpha=gleam;c.globalCompositeOperation='screen';
  disc(40.5,24,3.2,3.2,'#fc985647');
  for(const x of [26.5,54.5])disc(x,28,2,3,'#ffbb6c69');
  c.restore();
  for(const [radius,base,color] of [[5,33,trim],[4,33,ink],[3.5,33,'#683650']] as const){
    disc(40.5,base,radius,radius,color);
    box(40.5-radius,base,radius*2,39-base,color);
  }
  for(const x of [37,41]){
    box(x,32,3,7,'#994b50');
    lancet(x+1.5,32,2.5,3);
    box(x+.4,36.5,2.2,2,'#633245');
    box(x===37?39:41,35.5,1,.75,'#ffda79');
  }
  for (let i = 0; i < 3; i++) {
    r(34 - i, 39 + 2 * i, 13 + 2 * i, 2, slate);
    r(34 - i, 39 + 2 * i, 13 + 2 * i, 1, trim);
  }
  c.restore();
  for (const side of [-1, 1]) {
    // Drift along the yews, outside the two reading spots.
    const x = mid + side * 32 + Math.sin(t * 0.92) * 1.8;
    const y = 48 + Math.sin(t * 2 + side) * 2;
    oval(x, 52, 4, 1, '#25263b66');
    oval(x, y - 3, 6, 7, '#65ebf822');
    oval(x, y - 5, 3, 4, '#cff5ffeb');
    for (let u = -3; u <= 3; u++) {
      const hem = Math.round(2 * Math.sin(t * 4 + u * 1.4));
      r(x + u, y - 4, 1, 6 + hem, '#b8e3f5');
      r(x + u, y + 2 + hem, 1, 1, '#88bce5');
    }
    for (const u of [-2, 1]) r(x + u - side * 0.6, y - 6, 1, 2, ink);
    r(x - 1, y - 8, 3, 1, '#f4ffff');
  }
  for (let i = 0; i < 13; i++) {
    const x = 6 + ((i * 23) % 69) + Math.sin(i + t) * 3,
      y = 16 + ((i * 19) % 57) + Math.cos(i + t * 1.5) * 3;
    if (Math.sin(t * 2 + i * 7) > 0) {
      oval(x, y, 2, 2, '#ffec8628');
      r(x, y, 1, 1, '#fff797');
    }
  }
}

// The two gates face the same east-west processional walk.
const [keep, lane] = expanded.castle;
const [chapel] = expanded.cemetery;
// The public promenade owns all paving. Fixtures occupy its south verge,
// leaving the crossing between the keep and chapel unobstructed.
const lanterns=[keep+16,keep+36,chapel-36,chapel-9];
function gateLights(c:CanvasRenderingContext2D){
  const {box,oval}=tools(c);
  for(const x of lanterns){
    oval(x-1,lane+12,4,1.3,'#39243e55');
    box(x-2,lane+10,4,2,'#342738');
    box(x-1,lane+6,2,5,'#312a42');
    box(x-.7,lane+6,.6,5,'#cca175');
    box(x-2.5,lane+1,5,6,'#312a42');
    box(x-1.5,lane+2,3,4,'#ffb558');
    box(x-.5,lane+2,1,3,'#fff9c9');
    box(x-3,lane+1,6,1,'#67484a');
    box(x-1,lane,2,1,'#dfba72');
  }
}

// A second garden across the cemetery gate. Leave the public east-west path
// at y=636 intact and align the private paving with the visitor's footsteps.
export const memorial = { x: chapel-25, y: lane+16, w: 50, h: 70 };
export function memorialGarden(c: CanvasRenderingContext2D) {
  c.save();
  gateLights(c);
  c.translate(memorial.x + memorial.w / 2 - 20, memorial.y);
  const { box: r } = tools(c);
  // Side cloisters meet the crosswalk at y=636. The north end of
  // each walk has a little arched shrine, clear of the main candle aisle.
  for (const center of [-2, 42]) {
    c.save();
    c.translate(center, 0);
    c.scale(.95, 1);
    const x = 0;
    r(x-5,0,10,36,'#41634d');
    for (let j=0;j<7;j++) {
      r(x-4,9+j*4,8,3.8,'#68596c');
      r(x-3,9+j*4,6,3,'#bcac9f');
      r(x-2,9+j*4,4,.65,'#efdbc1');
    }
    r(x-4,47,8,19,'#385149');
    for (const y of [0,53]) {
      r(x-4,y,9,10,'#332c42');
      r(x-3,y-2,7,10,'#7f7889');
      r(x-2,y-3,5,2,'#e1d3cb');
      r(x-2,y,5,7,'#40354e');
      r(x,y+1,1,5,'#ffdea3');
      r(x-1,y+2,3,1,'#ffdea3');
      r(x-4,y+8,9,1,'#c7bac7');
    }
    c.restore();
  }
  // Gabled reliquaries at the ends of the cloisters.
  for (const x of [-2,42]) {
    gable(c,x-6,-6,12,6,'#71688d','#443956','#997f8a','#ffd88e',3);
    ledge(c,x-5,10,10,1.8,'#807489','#ede2c9');
  }
  // Brass vases flank the eastern offering stone, clear of the visitor's feet.
  for(const vase of [39,45]){
    r(vase-1,8,3,4,'#a67950');
    r(vase-1,8,2,1,'#ffec92');
    for(let i=-1;i<=1;i++) {
      r(vase+i,5+i*i,1,3,'#358655');
      r(vase+i*1.6,4+i*i,1.7,1.7,i?'#ffa1bc':'#ffdd72');
    }
  }
  // Paired rose trellises flank the procession walk. Break at the public path.
  for (const x of [6, 34]) {
    for (const [top, end] of [[2, 33], [50, 67]]) {
      r(x - 5, top, 11, end - top + 1, '#36453777');
      r(x - 4, top, 9, end - top, '#4f4546');
      for (let j = top; j < end - 2; j += 3) {
        for (const dx of [-5, 4]) {
          r(x + dx, j, 2, 3, '#5e5765');
          r(x + dx, j, 1.5, 2.5, '#c7ae94');
        }
        const offset = Math.sin(j * 13);
        r(x - 3 + offset, j, 7, 4, '#204a43');
        r(x - 3 + offset, j - 1, 6, 3, '#427549');
        r(x - 2 + offset, j - 1, 3, 1, '#92b457');
        const bud = x + 2 * Math.cos(j + x);
        r(bud - 1, j - 1, 2.5, 2.5, '#943b59');
        r(bud - 1, j - 1, 2, 1.5, j % 2 ? '#f28c98' : '#f6c6d6');
        r(bud, j - 1, 1, 1, '#ffefac');
      }
      r(x - 5, end - 2, 11, 3, '#5f5461');
      r(x - 5, end - 3, 11, 2, '#dfc7a6');
      for (const dx of [-4, 4]) {
        r(x + dx - 0.5, top - 4, 1, 9, '#35334a');
        r(x + dx - 1, top - 5, 2, 2, '#eab760');
      }
      for (let j = -4; j <= 4; j++) {
        const height = 3 + Math.round(Math.sqrt(16 - j * j));
        r(x + j, top - height, 1, height, '#36354a');
        r(x + j, top - height + 1, 0.6, height - 1, j % 2 ? '#759350' : '#495869');
        if (j % 2) r(x + j, top - height, 1.5, 1.5, '#f6a0a5');
      }
    }
  }
  c.translate(0, -14);
  r(10, 79, 20, 4, '#392f42');
  r(11, 78, 18, 3, '#918998');
  r(13, 75, 14, 4, '#474358');
  r(14, 75, 12, 3, '#d6c3a2');
  r(17, 74, 6, 2, '#736174');
  for (const x of [12, 27]) {
    r(x - 1, 74, 3, 6, '#573447');
    r(x, 74, 1, 5, '#fff0d3');
  }
  c.restore();
  return {
    y: 2 * (memorial.y + 65),
    glow(ctx:CanvasRenderingContext2D,t:number,night:number){
      for(const x of lanterns)lamp(ctx,2*x,2*(lane+4),25,night*(.66+.06*Math.sin(t*5+x)));
      for(const side of [-1,1])lamp(ctx,2*(chapel+side*7.5),2*(memorial.y+59),15,night*.54);
    },
    paint(ctx: CanvasRenderingContext2D, t: number) {
      ctx.save();
      // Wisps travel between the castle steps and the graveyard gate.
      for (let j = 0; j < 4; j++) {
        const progress=(t / 13 + j / 4) % 1;
        const x = 2 * (keep+(chapel-keep)*progress);
        const y = 2 * lane - 9 + Math.sin(t * 3 + j) * 3;
        ctx.fillStyle = '#86f7ff33';
        ctx.beginPath();
        ctx.arc(x, y, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#c9ffff';
        ctx.fillRect(x - 1, y - 2, 3, 4);
      }
      ctx.translate(2 * memorial.x + memorial.w - 40, 2 * (memorial.y - 14));
      // A pair of doves settle on opposite shrines before crossing the roses.
      for (const side of [-1,1]) {
        const u=(t/12+(side < 0 ? .12 : 0))%2;
        const f=Math.min(1,(u%1)*2);
        const x=40+side*44*Math.cos((Math.floor(u)+f)*Math.PI);
        const y=15-33*Math.sin(f*Math.PI)+side*4;
        const wing=f===1?1:Math.round(Math.sin(t*15)*4);
        ctx.fillStyle='#514976';
        ctx.fillRect(x-4,y-1,8,4);
        ctx.fillStyle='#f9f2dc';
        ctx.fillRect(x-3,y-2,6,4);
        ctx.fillRect(x-side*3-1,y-4,3,3);
        ctx.fillStyle='#cebfe1';
        ctx.fillRect(x-1,y-2+Math.min(0,wing),4,2+Math.abs(wing));
      }
      for (let i = 0; i < 10; i++) {
        const phase = (t / 4 + i * 0.37) % 1;
        const x = (i % 2 ? 68 : 12) + Math.sin(i + phase * 6) * 8;
        ctx.fillStyle = i % 3 ? '#ffb9c9' : '#ffe5ae';
        ctx.fillRect(x, 22 + phase * 69, 2, 1.5);
      }
      for (const x of [24, 54]) {
        const h = Math.sin(t * 7 + x);
        ctx.fillStyle = '#ffcb4433';
        ctx.beginPath();
        ctx.arc(x, 146, 8 + h, 0, 2 * Math.PI);
        ctx.fill();
        ctx.fillStyle = '#ffb444';
        ctx.fillRect(x - 1, 143 + h, 4, 5 - h);
        ctx.fillStyle = '#fff7ab';
        ctx.fillRect(x, 145 + h, 2, 3 - h);
      }
      ctx.restore();
    },
  };
}

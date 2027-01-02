import { bulb, spill } from './fairLights';
import { groundFinish } from './surfaces';
import { silhouette } from './silhouette';
import { midway } from './midway';
import { groundPitch } from './projection';
import { appearanceFromSeed, characterSprite, poseFrameDuration } from '../../art';
import { windowFrame } from '../../ui/town/windowFrame';
import { cabinSeat, swingDeck, swingPose, fairgroundAt, exposedBulbs, wheelCentre, wheelCars, wheelLights } from './rides';
import { joggerAt } from './gardenPaths';
import { tools } from '../../world/render/drawingTools';
import { bed, turf } from './horticulture';
type C = CanvasRenderingContext2D;

// One continuous promenade between the station and the theatre. Boundaries
// follow the pedestrian path, the metro trench and the adjacent civic road.
export function promenadeGround(c: C) {
  const { box, oval, stroke } = tools(c);
  c.save();
  const apron = new Path2D(
    'M50 300V275Q50 235 96 235H136Q152 235 152 215V200L196 160H332L352 144H448L456 120H468V301H165L152 300Z',
  );
  c.strokeStyle = '#637446';
  c.lineWidth = 6;
  c.stroke(apron);
  c.strokeStyle = '#8c7564';
  c.lineWidth = 3;
  c.stroke(apron);
  c.clip(apron);
  c.fillStyle=groundFinish(c,'promenade');
  c.fillRect(45,115,425,192);
  for (const x of [165, 271]) {
    box(x, 257, 76, 15, '#7e7259');
    box(x + 1, 258, 74, 13, '#719c50');
    turf(c, x + 2, 259, 72, 11);
    for (const a of [x + 6, x + 49]) {
      c.save();
      c.translate(a, 268);
      c.scale(0.54, 0.54);
      bed(c, 0, 0, 38, x % 4);
      c.restore();
    }
  }
  // Formal gardens leave an open centre aisle to the eastern tunnel.
  for (const x of [355, 399]) {
    box(x, 154, 26, 85, '#697150');
    box(x + 1, 155, 24, 83, '#638e48');
    turf(c, x + 1, 155, 24, 83);
    for (const y of [181, 207, 234]) {
      c.save();
      c.translate(x + 4, y);
      c.scale(0.5, 0.5);
      bed(c, 0, 0, 36, 2);
      c.restore();
    }
  }
  for (const [radius, color] of [
    [15, '#766655'],
    [14, '#efe0c4'],
    [12, '#665457'],
    [11, '#58d8d1'],
    [9, '#248ab1'],
    [4, '#ffecb6'],
  ] as const)
    oval(382, 252, radius, radius * 0.79, color);
  stroke('M48 297H405', 2, '#766755');
  stroke('M48 296H405', 1, '#fff3d4');
  c.restore();
}

export function parkLife(c: C, t: number) {

  const { box, oval } = tools(c);
  // Keep the jets west of the bridge and leave the duck run clear.
  oval(58,94,15,5,'#216880');
  oval(58,92,12,4,'#a8eeff');
  box(55,83,6,10,'#486079');
  oval(58,83,9,3,'#ecdbab');
  oval(58,82,7,2,'#58bfe2');
  for (let j=0;j<20;j++) {
    const f = (j/10 + t*1.35)%1;
    const dx = (j%2 ? -1 : 1)*f*13;
    box(57+dx,81+12*f-59*f*(1-f),2,3,j%3?'#dafeff':'#8ad6ec');
  }
  for(const start of [212,326]) for(let i=0;i<5;i++){
    const x=start+i*6;
    oval(x,123,6,4,'#305545');
    oval(x,120,5,4,'#4e8d42');
    oval(x-1,118,4,2,'#89b649');
    box(x,119,2,2,i%2?'#ffe394':'#ffc4c8');
  }
  for (let i = 0; i < 10; i++) {
    const x = (i % 2 ? 124 : 50) + Math.sin(i + t) * 8,
      y = 86 + i * 3;
    box(x, y, 6, 1, '#b7fff2');
  }
  for (let i = 0; i < 3; i++) {
    const x = 136 + Math.sin(t * 0.7 + i * 0.49) * 13 - i * 5,
      y = 85 + i * 6 + Math.sin(t * 2 + i);
    const d = Math.cos(t * 0.7 + i * 0.49) > 0 ? 1 : -1;
    oval(x, y + 1, 6, 2, '#256f82');
    c.save();
    c.translate(x, y);
    c.scale(d, 1);
    silhouette(c, 'M-6 -4L-3 -3Q0 -4 2 -4L4 -3Q6 2 0 2Q-4 2 -6 -4Z', i ? '#ffd972' : '#fff7da', '#70433e');
    silhouette(c, 'M-5 -3Q2 -4 1 0Q-3 1 -5 -3Z', i ? '#ef9d45' : '#997455');
    silhouette(c, 'M1 -3Q0 -7 3 -7Q6 -7 5 -3L3 -2Z', i ? '#ffe593' : '#345548');
    c.restore();
    box(x + 3 * d, y - 5, 1, 1, '#242433');
    box(x + 5 * d - 1, y - 4, 3, 1.5, '#f69248');
  }
  for (let i = 0; i < 4; i++) {
    const p = (t * 0.44 + i * 0.25) % 1,
      x = 314 + Math.sin(7 * p + i) * 7,
      y = 85 - p * 33;
    box(x, y, 4, 2, '#fff1aa');
    box(x + 3, y - 6, 1, 6, '#fff1aa');
    box(x + 3, y - 6, 3, 2, '#fff1aa');
  }
}

// Cabins hang vertically from pivots on the rotating rim.
// Full-height rides live on the upper promenade, outside the compressed
// pond canvas. Bases face the southern footpath, leaving its lane clear.
// The central span clears the heads of visitors on the rear bench.
export const strings=[[174,248,-68,46],[313,354,-70,58],[400,440,-64,34]] as const;
// A visitor on the return ramp first passes behind the festoon posts,
// then behind the wheel, before joining the front boarding line.
export function walkerLayer(x:number,y:number){
  if(y<strings[1][2])return 'upperWalk';
  return (x>=355 ? y<swingDeck.rest : y< -45)?'rearWalk':'frontWalk';
}
export function fairground(c: C, t: number, exteriorNight?:number,
  part?:'festoon'|'midway'|'carousel'|'toss'|'swing'|'wheel'|'walkers'|'upperWalk'|'rearWalk'|'frontWalk',
  look?:(seed:number)=>ReturnType<typeof appearanceFromSeed>|undefined,
  paint?:(seed:number,seated:boolean,draw:()=>void)=>void) {
  const { box, oval, stroke } = tools(c);
  const ink = '#382844', brass = '#ffc559', cream = '#fff3ce';
  const { cabins, swings, walkers } = fairgroundAt(t);
  function visitor(seed: number, x: number, y: number, dir?: 'left' | 'right' | 'up' | 'down', action?: 'stand' | 'raise_hand') {
    const sprite = characterSprite({
      appearance: look?.(seed)??appearanceFromSeed(seed), dir: dir ?? 'down', pose: action ?? (dir ? 'walk' : 'sit'),
      held: 'none', seated: !dir, frame: Math.floor(t * (dir ? 9 : 2)),
    });
    c.save();
    c.translate(Math.round(x), Math.round(y));
    c.scale(.5, .5 / groundPitch);
    if(exteriorNight!==undefined)c.imageSmoothingEnabled=false;
    const draw=()=>c.drawImage(sprite.canvas,-sprite.ax,-sprite.ay);
    if(paint)paint(seed,!dir,draw);
    else draw();
    c.restore();
  }
  // The posts sit outside the boarding aprons. Bulbs and pennants run
  // behind the attractions so they cannot cover riders or the FAIR sign.
  if(!part||part==='festoon'){
    c.save();
    for (const [post, right, base,rise] of strings) {
      const left=exteriorNight===undefined && post===strings[0][0]?177:post;
      const height=exteriorNight===undefined?34:rise;
      const top = base - height;
      for (const x of [left, right]) {
        oval(x, base, 4, 1.5, '#53394a77');
        box(x - 1.5, top, 3, height, ink);
        box(x - .8, top, 1, height-1, '#dc9a66');
        box(x - 2, base - 5, 4, 5, '#604157');
        box(x - 2, base - 5, 4, 1, brass);
        oval(x, top, 2.5, 2.5, ink);
        oval(x, top, 1.8, 1.8, cream);
        bulb(c,x,top,x,t,exteriorNight);
      }
      const count = Math.round((right - left) / 6);
      c.beginPath();
      for (let j = 0; j <= count; j++) {
        const u = j / count;
        c.lineTo(left + u * (right - left), top + 32 * u * (1 - u));
      }
      c.lineWidth = .9;
      c.strokeStyle = ink;
      c.stroke();
      for (let j = 1; j < count; j++) {
        const u = j / count;
        const x = left + u * (right - left), y = top + 32 * u * (1 - u);
        if (j % 2) {
          c.fillStyle = ['#d64462', '#ffbc4c', '#348c91'][(left + j) % 3];
          c.beginPath();
          c.moveTo(x - 2.7, y);
          c.lineTo(x + 2.7, y);
          c.lineTo(x + 1.6 * Math.sin(t * 3 + x * .2), y + 6);
          c.fill();
        } else {
          const pulse = Math.cos(t * 3 - j) * .5 + .5;
          oval(x, y + 1.5, 3 + pulse, 3 + pulse, '#ffe67c44');
          oval(x, y + 1.5, 1.4, 1.6, pulse > .45 ? cream : brass);
          bulb(c,x,y+1.5,j+left,t,exteriorNight);
        }
      }
    }
    c.restore();
  }
  if(!part||part==='midway')midway(c,t,visitor,exteriorNight);
  if(part==='toss'||part==='carousel')midway(c,t,visitor,exteriorNight,part);
  if(!part||part==='wheel'){
    c.save();
    c.translate(wheelCentre.x,wheelCentre.y);
    oval(0,39,28,5,'#24334d66');
    for(const [w,color] of [[6,ink],[4,'#c64448'],[1,cream]] as const)
      stroke('M-20 40L0 0L20 40',w,color);
    box(-25,38,50,4,ink);
    for(let j=0;j<12;j++)box(-24+4*j,39,3.7,2,j%2?'#b3684b':'#d99a62');
    // Rotating triangular trusses join the hub to the cabin pivots.
    c.save();
    c.rotate(Math.atan2(cabins[0].y,cabins[0].x));
    for(let i=0;i<8;i++){
      c.rotate(Math.PI/4);
      c.fillStyle=i%2?'#b6366266':'#269caa66';
      c.fill(new Path2D('M12 -5L28 0L12 5Z'));
      stroke('M12 -5L28 0L12 5',1.8,ink);
      stroke('M12 -5L28 0L12 5',.8,i%2?brass:'#89fffb');
      stroke('M28 0L29.56 12.25L19.8 19.8',1,cream);
    }
    c.restore();
    for (const radius of [32,28,13]) {
      c.beginPath();c.arc(0,0,radius,0,Math.PI*2);
      c.lineWidth=3;c.strokeStyle=ink;c.stroke();
      c.lineWidth=1;c.strokeStyle=radius===28?'#52cbd2':brass;c.stroke();
    }
    if(exteriorNight===undefined){
      for(let i=0;i<32;i++){
        const a=i*Math.PI/16;
        oval(30*Math.cos(a),30*Math.sin(a),1.2,1.2,(i+Math.floor(t*4))%4?brass:cream);
      }
    }else for(const {x,y,i} of wheelLights)
      oval(x,y,1,1,(i+Math.floor(t*4))%4?brass:cream);
    for (const { x, y } of cabins) {
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(x, y);
      c.strokeStyle = cream;
      c.stroke();
    }
    const cars=wheelCars(cabins);
    if(exteriorNight){
      for(const {x,y,i} of exposedBulbs(cars))bulb(c,x,y,i,t,exteriorNight);
      spill(c,0,0,20,20,'#49e1ff',exteriorNight*.38);
    }
    cars.forEach(({ x, y, seed }, i) => {
      const paint = ['#e24952',brass,'#32a397','#cd5796'][i%4];
      if(exteriorNight!==undefined){
        // A seated rider stays behind a single sheet of glass. Trim and
        // the sill are painted after the passenger, never through the face.
        box(x-1,y-7,2,3,ink);
        oval(x,y-6,1.3,1.3,brass);
        bulb(c,x,y-6,i,t,exteriorNight,.8);
        box(x-7,y-5,14,13,ink);
        box(x-6.5,y-4.5,13,12,paint);
        box(x-6,y-4,12,1,cream);
        windowFrame(c,'wheelCabin',x-6.5,y-3,13,8,(u,v,w,h)=>{
          box(u,v,w,h,'#376480');
          box(u,v,w,h*.48,'#81bdd0');
          if(exteriorNight){
            c.save();
            c.globalAlpha*=exteriorNight*.76;
            box(u,v,w,h,'#ffb45c');
            box(u,v,w,h*.34,'#ffe9a7');
            c.restore();
          }
          if(seed!==undefined){
            c.save();
            c.beginPath();c.rect(u,v,w,h);c.clip();
            visitor(seed,x,y+cabinSeat);
            c.restore();
          }
          box(u+w*.08,v,w*.12,h,'#eeffff66');
          box(u+w*.85,v,w*.06,h,'#eeffff44');
        });
        box(x-6,y+5,12,2,paint);
        box(x-3,y+5.5,6,.65,cream);
        return;
      }
      box(x-1,y-6,2,4,ink);
      box(x-7,y-5,14,13,ink);
      box(x-6,y-4,12,10,'#80cbd8');
      box(x-6,y-4,3,7,'#b1e6e1');
      box(x-7,y-5,14,2,paint);
      box(x-5,y-5,8,1,cream);
      if (seed !== undefined) visitor(seed, x, y + 8);
      box(x-6,y+3,12,4,paint);
      box(x - 3, y + 3, 4, 1, cream);
    });
    oval(0,0,9,9,ink);
    oval(0,0,8,8,'#2c8391');
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      bulb(c,6.6*Math.cos(a),6.6*Math.sin(a),i,t,exteriorNight,.7);
      oval(6.6*Math.cos(a),6.6*Math.sin(a),.9,.9,(i+Math.floor(t*4))%3?brass:cream);
    }
    oval(0, 0, 5, 5, ink);
    oval(0, 0, 4, 4, brass);
    oval(0, 0, 2, 2, '#c84442');
    c.restore();

  }
  if(!part||part==='swing'){
    c.save();
    c.translate(26, swingDeck.rest-110);
    // Two swings share a timber frame. Shorten the projected chains at the apex.
    for (const x of [332, 355]) {
      box(x, 78, 3, 35, ink);
      box(x, 78, 1, 34, brass);
    }
    stroke('M330 113L333 78L337 113M353 113L356 78L360 113',1.8,ink);
    // Fluted pavilion roof with a striped valance and inset lights.
    c.fillStyle=ink;c.fill(new Path2D('M328 75L344 61L361 75V78H328Z'));
    for(let j=0;j<8;j++){
      const x=329+j*3.9;
      c.beginPath();c.moveTo(344,63);c.lineTo(x,75);c.lineTo(x+4,75);
      c.fillStyle=j%2?'#318797':'#255074';c.fill();
      box(x,74,4,4,j%2?cream:'#e5494c');
    }
    oval(344,62,2,2,ink);oval(344,62,1.3,1.3,brass);
    box(330, 77, 29, 4, ink);
    box(331, 77, 27, 2, '#ed6450');
    if(exteriorNight){
      spill(c,344,86,16,17,'#74f4ff',.58*exteriorNight);
      for(let j=0;j<8;j++)bulb(c,331+j*3.9,76,j,t,exteriorNight,.78);
      bulb(c,344,62,2,t,exteriorNight);
    }
    if(exteriorNight!==undefined){
      for(const post of [332,355]){
        for(const y of [81,91,101,110]){
          box(post-.5,y,4,2,ink);box(post,y,3,1,brass);
          bulb(c,post+1.5,y+.5,y,t,exteriorNight,.62);
        }
      }
      box(331,79,27,1,brass);
    }
    for (const { x: worldX, angle: a, seed } of swings) {
      const pose=swingPose(worldX,a);
      const x=pose.x-26,y=pose.y-swingDeck.rest+106;
      oval(x, 111 + Math.sin(a) * 6, 5, 2, '#27364f55');
      for (const side of [-4, 4]) {
        c.beginPath();
        c.moveTo(worldX-26+side,81);
        c.lineTo(x+side,y);
        c.lineWidth=.85;
        c.strokeStyle=ink;
        c.stroke();
      }
      if(exteriorNight!==undefined){
        for(const side of [-4,4]){
          const hinge=worldX-26+side;
          oval(hinge,81,1.3,1.3,ink);oval(hinge,81,.75,.75,brass);
          for(let k=1;k<5;k++)box(hinge+(x-worldX+26)*k/5-.4,81+(y-81)*k/5,.8,1,cream);
        }
        spill(c,x,y-4,6,9,'#ffd680',exteriorNight*.53);
      }
      box(x - 4, y, 9, 3, ink);
      box(x - 4, y, 9, 2, brass);
      if (seed !== undefined) visitor(seed, x, y + 4);
      box(x-4,y+1,9,1,'#e16443');
    }
    c.restore();
  }
  if(!part||part==='walkers'||part==='upperWalk'||part==='rearWalk'||part==='frontWalk')for (const { seed, x, y, dir } of walkers.sort((a, b) => a.y - b.y)) {
    if(part&&part!=='walkers'&&part!==walkerLayer(x,y))continue;
    oval(x, y, 4, 1.5, '#27364f55');
    visitor(seed, x, y, dir);
  }
}

export function parkRunners(c: C, t: number, size?: readonly [number, number]) {
  for (const [seed, phase] of [[614, 0], [712, 0.07], [198, 0.53]]) {
    const { x, y, dir } = joggerAt(t, phase);
    const sprite = characterSprite({
      appearance: appearanceFromSeed(seed), dir, pose: 'run', held: 'none', seated: false,
      frame: Math.floor((t + phase) * 1000 / poseFrameDuration('run')),
    });
    c.save();
    c.translate(Math.round(x), Math.round(y));
    if (size) c.scale(size[0], size[1]);
    tools(c).oval(0, 0, 7, 2, '#2223414d');
    c.drawImage(sprite.canvas, -sprite.ax, -sprite.ay);
    c.restore();
  }
}

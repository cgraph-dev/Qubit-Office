import { groundFinish } from './surfaces';
import { silhouette } from './silhouette';
import { midway } from './midway';
import { groundPitch } from './projection';
import { appearanceFromSeed, characterSprite, poseFrameDuration } from '../../art';
import { windowFrame } from '../../ui/town/windowFrame';
import { swingDeck, swingPose, transferLights, fairgroundAt, exposedBulbs, wheelCentre, wheelCars, wheelLights } from './rides';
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
const strings=[[177,248,-68],[313,354,-70],[400,440,-64]];
export function fairground(c: C, t: number, exteriorNight?:number,
  part?:'festoon'|'midway'|'carousel'|'toss'|'swing'|'wheel'|'walkers'|'rearWalk'|'frontWalk') {
  const { box, oval, stroke } = tools(c);
  const ink = '#382844', brass = '#ffc559', cream = '#fff3ce';
  const { cabins, swings, walkers } = fairgroundAt(t);
  function visitor(seed: number, x: number, y: number, dir?: 'left' | 'right' | 'up' | 'down', action?: 'stand' | 'raise_hand') {
    const sprite = characterSprite({
      appearance: appearanceFromSeed(seed), dir: dir ?? 'down', pose: action ?? (dir ? 'walk' : 'sit'),
      held: 'none', seated: !dir, frame: Math.floor(t * (dir ? 9 : 2)),
    });
    c.save();
    c.translate(Math.round(x), Math.round(y));
    c.scale(.5, .5 / groundPitch);
    c.drawImage(sprite.canvas, -sprite.ax, -sprite.ay);
    c.restore();
  }
  // The posts sit outside the boarding aprons. Bulbs and pennants run
  // behind the attractions so they cannot cover riders or the FAIR sign.
  if(!part||part==='festoon'){
    c.save();
    for (const [left, right, base] of strings) {
      const top = base - 34;
      for (const x of [left, right]) {
        oval(x, base, 4, 1.5, '#53394a77');
        box(x - 1.5, top, 3, 34, ink);
        box(x - .8, top, 1, 33, '#dc9a66');
        box(x - 2, base - 5, 4, 5, '#604157');
        box(x - 2, base - 5, 4, 1, brass);
        oval(x, top, 2.5, 2.5, ink);
        oval(x, top, 1.8, 1.8, cream);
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
          if(exteriorNight){
            c.save();
            c.globalAlpha*=exteriorNight*(.48+.38*pulse);
            oval(x,y+1.5,5,5,'#ffb75744');
            oval(x,y+1.5,2.7,2.7,'#ffcc7488');
            c.restore();
          }
          oval(x, y + 1.5, 3 + pulse, 3 + pulse, '#ffe67c44');
          oval(x, y + 1.5, 1.4, 1.6, pulse > .45 ? cream : brass);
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
    wheelCars(cabins).forEach(({ x, y, seed }, i) => {
      const paint = ['#e24952',brass,'#32a397','#cd5796'][i%4];
      if(exteriorNight!==undefined){
        // A seated rider stays behind a single sheet of glass. Trim and
        // the sill are painted after the passenger, never through the face.
        box(x-1,y-7,2,3,ink);
        oval(x,y-6,1.3,1.3,brass);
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
            visitor(seed,x,y+8);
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
      box(x - 4, y, 9, 3, ink);
      box(x - 4, y, 9, 2, brass);
      if (seed !== undefined) visitor(seed, x, y + 4);
      box(x-4,y+1,9,1,'#e16443');
    }
    c.restore();
  }
  if(!part||part==='walkers'||part==='rearWalk'||part==='frontWalk')for (const { seed, x, y, dir } of walkers.sort((a, b) => a.y - b.y)) {
    const behind=x>=355 ? y<swingDeck.rest : y< -45;
    if((part==='rearWalk' && !behind) || (part==='frontWalk' && behind))continue;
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

// Relight the moving rides after the daylight wash, using the same clock.
export function fairNeon(c:C,t:number,night:number){
  const m=c.getTransform();
  if(night<=0 || m.f<0 || 348*m.a+m.e>c.canvas.width || 888*m.a+m.e<0)return;
  c.save();
  c.scale(2,2);
  c.globalCompositeOperation='lighter';
  const {oval}=tools(c);
  const palette=['#ff4789','#71fbff','#ffd774','#ae89ff'];
  function bulb(x:number,y:number,i:number){
    const glow=.62+.38*Math.cos(t*4-i*.64);
    const color=palette[i%4];
    c.globalAlpha=night*glow;
    oval(x,y,5,5,color+'22');oval(x,y,2.6,2.6,color+'55');oval(x,y,1,1,color);
  }
  // Pools on the boarding aprons, followed by fixture-sized bulbs.
  for(const [x,y,w] of [[208,-61,32],[281,-31,30],[336,-43,18],[371,swingDeck.rest,19],[418,-56,24]]){
    c.save();
    c.translate(x,y);
    c.scale(w,8);
    const pool=c.createRadialGradient(0,0,0,0,0,1);
    pool.addColorStop(0,'#ffb84c66');pool.addColorStop(1,'#ff804000');
    c.globalAlpha=night*.8;c.fillStyle=pool;c.fillRect(-1,-1,2,2);
    c.restore();
  }
  for(const [left,right,base] of strings){
    const count=Math.round((right-left)/6);
    for(let i=0;i<=count;i+=2){
      const f=i/count;
      bulb(left+(right-left)*f,base-34+32*f*(1-f)+(i&&i<count?1.5:0),i+left);
    }
  }
  transferLights.forEach((x,i)=>bulb(x,-30.5,i));
  for(let i=0;i<10;i++)bulb(181+6*i,-96.5,i);
  for(let i=0;i<7;i++)bulb(359+4*i,swingDeck.rest-34,i+2);
  for(let i=0;i<8;i++)bulb(400.5+5*i,-91,i+1);
  for(let i=0;i<3;i++)bulb(408+10*i,-84,i);
  for(let i=0;i<7;i++)bulb(323+4.3*i,-69,i+2);
  c.translate(wheelCentre.x,wheelCentre.y);
  const cars=wheelCars(fairgroundAt(t).cabins);
  // Clip the soft halo as well as the lamp core, including at the
  // loading stop. Cabin silhouettes are disjoint throughout a turn.
  c.save();
  c.beginPath();
  c.rect(-42,-42,84,84);
  for(const {x,y} of cars)c.rect(x-7,y-5,14,13);
  c.clip('evenodd');
  for(const {x,y,i} of exposedBulbs(cars))bulb(x,y,i);
  c.restore();
  cars.forEach(({x,y},i)=>bulb(x,y-6,i));
  c.restore();
}

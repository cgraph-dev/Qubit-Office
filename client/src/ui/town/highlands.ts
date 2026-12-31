import { windowFrame } from './windowFrame';
import { tools } from '../../world/render/drawingTools';
import { mulberry32 } from '../../../../shared/hash';
type Context = CanvasRenderingContext2D;

// Shared by the rock silhouette and wind-blown snow.
export function peakProfile(x:number,y:number){
  const random=mulberry32(x*313-y);
  return {height:77+random()*11,crest:-11+random()*22,random};
}

// North faces share the portals' mineral colours. Each buttress runs from a
// skyline vertex to a point on the curved toe, so neighbouring facets meet.
export function highlands(c: Context, peaks: readonly (readonly [number,number,number])[]) {
  const polygon=(fill:string,...points:number[])=>{
    c.beginPath();
    for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
    c.closePath();c.fillStyle=fill;c.fill();
  };
  for(const [x,y,size] of [...peaks].sort((a,b)=>a[1]-b[1])){
    const {height,crest,random}=peakProfile(x,y);
    const east=x>=1500;
    const sun=east?['#c98f80','#a26a73','#825568','#694962']:['#b4d7ed','#82a7ce','#6085b3','#466897'];
    const shade=east?['#754c65','#523553','#412d50','#30223f']:['#536f9c','#38517e','#283d68','#192947'];

    const snowLine=east?.36:.52;
    c.save();c.translate(x,y);c.scale(size,size);
    const cast=c.createRadialGradient(8,0,3,8,0,69);
    cast.addColorStop(0,'#101937b0');cast.addColorStop(1,'#111a3700');
    c.save();c.scale(1,.31);c.fillStyle=cast;c.fillRect(-62,-70,140,140);c.restore();
    // A solid core stops background pixels shining through subpixel joins.
    polygon(shade[2],-56,-3,-32,-25,crest,-height,34,-26,56,-4,20,5,-22,5);
    for(const dir of [-1,1]){
      const stone=dir<0?sun:shade;
      const ridge=[1,.82,.71,.74,.54,.39,.43,.22,.17,0].map((h,i)=>{
        const t=i/9;
        const u=crest+(dir*60-crest)*t;
        const v= -height*(h+(i===0||i===9?0:(random()-.5)*.11));
        const toe=dir*(t*60+Math.sin(t*Math.PI)*4);
        return {u,v,toe,base:7-10*t+random()*3};
      });
      for(let i=ridge.length-2;i>=0;i--){
        const a=ridge[i],b=ridge[i+1];
        const mid=(a.u+a.toe)/2+dir*(random()*7-2);
        const fall=(a.v+a.base)/2;
        polygon(stone[2],a.u,a.v,b.u,b.v,b.toe,b.base,a.toe,a.base);
        polygon(stone[0],a.u,a.v,mid,fall,a.toe,a.base,a.toe-dir*2,a.base-5);
        polygon(stone[3],a.u,a.v,b.u,b.v,mid,fall,a.toe,a.base,b.toe,b.base);
        polygon(stone[1],a.u,a.v,b.u,b.v,mid,fall);
        for(let j=1;j<=3;j++){
          const f=.16+j*.16+random()*.13;
          const u=a.u+(a.toe-a.u)*f,v=a.v+(a.base-a.v)*f;
          polygon(j%2?'#101b3933':'#e4faff2f',u,v,u+dir*(2+random()*3),v-1,u+dir*1.5,v+2+random()*4);
        }
        if(-a.v>height*(1-snowLine)){
          const d=Math.min(-a.v*.53,4+random()*13);
          polygon(dir<0?'#f7fdff':'#a6cee9',a.u,a.v,b.u,b.v,b.u-dir*2,b.v+4,
            a.u+dir*3,a.v+d*.54,a.u+dir,a.v+d,a.u-dir*1.2,a.v+4);
          polygon('#e6faff',a.u,a.v,b.u,b.v,a.u+dir*2,a.v+4);
        }
      }
    }
    polygon(shade[3],crest,-height,crest+3,-height*.68,-3,-32,5,-15,2,7,-6,-16);
    polygon('#dbf3ff',crest,-height,crest+2,-height*.83,crest-3,-height*.66,crest-7,-height*.78);
    // Broken strata follow the fall line on each face instead of a
    // horizontal seam across the snow. Use an independent detail seed.
    const frost=mulberry32(x+31*y);
    for(let i=0;i<78;i++){
      const side=i%2?-1:1,depth=.32+.63*frost();
      const u=crest*(1-depth)+side*depth*(2+33*frost()),v=-height*(1-depth);
      const n=.3+frost()*.85;
      polygon(side<0?'#d8f4ff4a':'#0c183866',u,v,u+side*n,v+n,u+side*n*.3,v+4*n);
    }
    // Short shelves break up the vertical buttresses, with a warmer
    // exposed rim on the volcanic side of the pass.
    for(let j=0;j<14;j++){
      const side=j%2?1:-1,d=.37+.48*frost();
      const u=crest*(1-d)+side*d*(4+17*frost()),v=-height*(1-d);
      const run=side*(1.4+3*frost());
      polygon('#101b395c',u,v,u+run,v-1,u+run*.7,v+1,u+run*.95,v+3.6);
      polygon(east?'#ffbf9366':'#cdf0ff91',u-1,v,u+run*.6,v-1.1,u+run,v-1,u+run*.33,v+.3);
    }
    // Talus descends into the forest in uneven clusters, without a flat shelf.
    for(let j=0;j<130;j++){
      const u=random()*112-56;
      const v=6-Math.abs(u)*.15+random()*5+Math.cos(u*.3);
      const s=.45+random()*2.2;
      c.save();c.translate(u,v);c.scale(s,s*.7);
      polygon('#12203a66',-1,0,1,-1,2.4,.4,1,1,-1,.6);
      polygon(shade[1],-1,0,-.6,-1,.5,-1.4,1.4,-.3,1,.4,-.5,.4);
      polygon(sun[1],-1,0,-.6,-1,.5,-1.4,.25,-.2,-.6,.3);
      polygon(!east&&random()<.6?'#def6ff':sun[0],-.9,-.6,-.6,-1,.5,-1.4,1,-.8,0,-.55);
      c.restore();
    }
    c.restore();
  }
}

// Two depths of wind-driven powder, fading before the coast and the road.
export function flurries(c: Context, t: number, sparse=false) {
  const m=c.getTransform();
  if (m.f-2020*m.d < 0 || m.f-3440*m.d>c.canvas.height || m.e+460*m.a>c.canvas.width || m.e+4020*m.a<0) return;
  c.save();
  c.scale(2,2);
  const squall = (1+Math.sin(.36*t))/2;
  for(let layer=0;layer<2;layer++){
    const speed=layer?42:19;
    const wind= t*speed*.57 - 34*Math.cos(.36*t);
    c.lineWidth=layer?1.05:.56;
    c.lineCap='round';
    c.strokeStyle='#f9ffff';
    const bands=Array.from({length:8},()=>new Path2D());
    for(let i=0;i<(sparse?124:612);i++){
      const x=230+((i*137.33+wind+1800+layer*151)%1780)+3*Math.cos(t+i);
      const y=-1720+((i*37.77+t*(speed+i%6))%710);
      const fade=Math.min(1,(y+1720)/95,(-1010-y)/110,(x-230)/125,(2010-x)/145,(-1050-y-Math.abs(x-1120)*.51)/125);
      if(fade<=0 || x*2*m.a+m.e < -10 || x*2*m.a+m.e>c.canvas.width) continue;
      if(y*2*m.d+m.f < -10 || y*2*m.d+m.f > c.canvas.height+10) continue;
      const path=bands[Math.ceil(fade*8)-1];
      path.moveTo(x,y);
      path.lineTo(x+(.28+squall)*(layer?2:.8),y+(layer?2:1));
    }
    for(const [index,path] of bands.entries()){
      c.globalAlpha=(index+1)/8*(layer?.72:.51)*(.37+.62*squall);
      c.stroke(path);
    }
  }
  c.restore();
}

// The water and live cascade share a single footprint west of the east sidewalk.
export const springSite = {x:1275,y:269,scale:.25} as const;
function atSpring(c: Context) {
  c.save();
  c.translate(springSite.x,springSite.y);
  c.scale(springSite.scale,springSite.scale);
  c.translate(-1300, -475);
}
// A sheltered spring between the forest footpath and the eastern ridge road.
export function spring(c: Context) {
  atSpring(c);
  // Keep the upper cascade connected to the basin. The old oval-only render
  // left a dry gap between the falls and the spring at close zoom.
  const feeder = new Path2D('M1300 414 C1292 426 1294 438 1300 451');
  for (const [width, color] of [[13, '#587742'], [9, '#b7ad83'], [5, '#71d9df']] as const) {
    c.lineWidth = width;
    c.lineCap = 'round';
    c.strokeStyle = color;
    c.stroke(feeder);
  }
  const edge = new Path2D(
    'M1280 453 Q1308 439 1320 458 Q1341 483 1317 508 Q1289 532 1279 500 Q1271 477 1280 453Z',
  );
  for (const [width, color] of [
    [12, '#587742'],
    [8, '#b7ad83'],
    [5, '#98ecd2'],
  ] as const) {
    c.lineWidth = width;
    c.strokeStyle = color;
    c.stroke(edge);
  }
  // Mossy stones and reed beds follow both banks. Keep the stream open.
  for (const [x, y] of [
    [1276, 463],
    [1273, 477],
    [1276, 493],
    [1329, 480],
    [1324, 499],
    [1306, 516],
  ]) {
    for (let i = 0; i < 4; i++) {
      const u = x + i * 2 - 4,
        v = y + (i % 2) * 2;
      c.fillStyle = '#494857';
      c.fillRect(u - 1, v, 5, 4);
      c.fillStyle = '#998b78';
      c.fillRect(u, v - 1, 4, 4);
      c.fillStyle = '#c1ce78';
      c.fillRect(u, v - 1, 3, 1);
      const h = 5 + ((i * 3 + x) % 7);
      c.fillStyle = '#537443';
      c.fillRect(u, v - h, 1.8, h + 1);
      c.fillStyle = '#bdd755';
      c.fillRect(u, v - h, 0.8, h - 1);
      if (i % 2) {
        c.fillStyle = '#853d2d';
        c.fillRect(u, v - h - 3, 2, 4);
        c.fillStyle = '#ffd692';
        c.fillRect(u, v - h - 3, 1, 1);
      }
    }
  }
  const g = c.createLinearGradient(1280, 450, 1320, 513);
  g.addColorStop(0, '#32d0b9');
  g.addColorStop(1, '#146691');
  c.fillStyle = g;
  c.fill(edge);
  for (const [x, y] of [
    [1283, 481],
    [1287, 485],
    [1292, 506],
    [1300, 509],
    [1319, 472],
  ]) {
    c.beginPath();
    c.moveTo(x, y);
    c.ellipse(x, y, 4.2, 2.8, 0, 0.3, Math.PI * 1.9);
    c.fillStyle = '#255f58';
    c.fill();
    c.fillStyle = '#86c956';
    c.fillRect(x - 2, y - 2, 4, 3);
    c.fillStyle = '#ffafcc';
    c.fillRect(x - 2, y - 3, 3, 2);
    c.fillStyle = '#fff5ca';
    c.fillRect(x - 1, y - 4, 1, 2);
  }
  c.restore();
}

// Two brass-edged bowls feed the koi pond from a common pedestal.
export function cascade(c: Context, t: number) {
  atSpring(c);
  // A continuous stream leaves the upper bowl and lands in the spring below.
  const stream = new Path2D('M1300 405 C1295 420 1304 435 1300 451');
  c.lineCap = 'round';
  for (const [width, color] of [[11, '#355c6a'], [7, '#63d8e4'], [3, '#d7ffff']] as const) {
    c.lineWidth = width;
    c.strokeStyle = color;
    c.stroke(stream);
  }
  for (let i = 0; i < 7; i++) {
    const f = (t * 1.8 + i / 7) % 1;
    c.fillStyle = '#eaffff';
    c.fillRect(1298 + Math.sin(i * 2.4) * 3, 409 + f * 38, 1.5, 2.5);
  }
  function rim(y:number,r:number,color:string){
    c.fillStyle=color;
    c.beginPath();
    c.ellipse(1300,y,r,r*.32,0,0,Math.PI*2);
    c.fill();
  }
  rim(466,17,'#10495b88');
  for(const [y,w] of [[462,13],[451,10],[440,6]]){
    c.fillStyle='#594556'; c.fillRect(1296,y-11,8,12);
    c.fillStyle='#ffe0a2'; c.fillRect(1297,y-11,3,12);
    rim(y+2,w,'#423147'); rim(y,w,'#efba69'); rim(y-1,w-1,'#71dfeb');
    for(const d of [-1,1]){
      c.beginPath(); c.moveTo(1300+d*w,y);
      c.quadraticCurveTo(1300+d*(w+5),y-3,1300+d*(w+4),y+10);
      c.lineWidth=1.6; c.strokeStyle='#c2ffff'; c.stroke();
      const f=(t*1.7+y*.15)%1;
      c.fillStyle='#ffffff';c.fillRect(1299+d*(w+4),y+10*f,2,2);
    }
  }
  rim(431,4,'#aa6039'); rim(429,3,'#ffe195');
  for (let j = 0; j < 3; j++) {
    const f = (j / 3 + t * 0.55) % 1;
    c.strokeStyle = '#d7ffff';
    c.globalAlpha = 1 - f;
    c.lineWidth = 1.2;
    c.beginPath();
    c.ellipse(1300, 462 + f * 3, 6 + f * 13, 1.8 + f * 4, 0, 0.1, Math.PI - 0.1);
    c.stroke();
    c.globalAlpha = 1;
    const x = 1300 + Math.sin(t * 0.65 + 2 * j) * 13;
    const y = 476 + 9 * j + Math.sin(t + j) * 4;
    c.fillStyle = '#ffc662';
    c.fillRect(x, y, 5, 2);
    c.fillRect(x + (Math.cos(t * 0.65 + 2 * j) > 0 ? -2 : 5), y + Math.sin(t * 6), 2, 2);
  }
  c.restore();
}

// A timber rest stop sits below the west scree, just off the ridge trail.
export function refuge(c: Context, x: number, y: number, t: number, night: number, site:'lake'|'summit') {
  const snow=site==='summit';
  c.save();
  c.scale(2, 2);
  c.translate(x, y);
  c.scale(1.38, 1.48);
  const wood = '#593945';
  const { box: r } = tools(c);
  const path = (color: string, ...points: number[]) => {
    c.fillStyle = color;
    c.beginPath();
    for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
    c.closePath();
    c.fill();
  };
  path('#8096bd88', -22, 0, -12, -12, 21, -10, 28, 2, 17, 5, -12, 4);
  r(-20, -20, 40, 22, wood);
  for (let i = 0; i < 7; i++) {
    r(-20, -20 + i * 3, 40, 2, '#ab6544');
    r(-20, -20 + i * 3, 36, 0.8, '#e99854');
    for (const a of [-20, 18]) r(a, -20 + i * 3, 2, 2, '#dfa965');
  }
  // The snow follows two separate roof pitches. Expose a timber gable
  // under the front ridge and leave the lantern windows unobstructed.
  path(wood,-21,-17,0,-34,21,-17);
  for (let j=0;j<7;j++) r(-j*2.7,-31+j*2,j*5.4,1.5,'#c5814b');
  for (let j=-24;j<=24;j++) {
    const back = -44 + Math.abs(j)*.67;
    r(j,back,1.1,13,'#283953');
    if(!snow){
      // Standing seam copper, with a folded drip edge on both pitches.
      r(j,back+1,1.1,9,j<0?'#428987':'#255565');
      if(j%4===0){
        r(j,back+1,1,9,'#163749');
        r(j+.7,back+1,.55,9,j<0?'#9ccabc':'#518993');
      }
      r(j,back+10,1.1,1.25,'#d7a15f');
      continue;
    }
    r(j,back+1,1.1,9,j<0?'#e1f4ff':'#8ca9ce');
    r(j,back+1,1.1,3,'#ffffff');
    if (j % 5 === 0) r(j,back+2,.65,8,'#5c799d77');
    r(j,back+10,1.1,1.3,'#fdfdff');
    if (j%4 === 1 || j%5 === -1) r(j,back+11,1,3,'#b7eaff');
  }
  r(10,-41,5,12,wood);
  r(11,-40,2,10,'#c47150');
  r(9,-42,7,2,snow?'#f4fcfe':'#e2a35f');
  r(-19,-16,38,2,'#73403e');
  for (const a of [-12, 0, 12]) {
    const v = a === 0 ? -25 : -13;
    windowFrame(c,'homes',a-4,v,8,10,(u,top,w,h)=>{
      r(u,top,w,h,'#416c83');
      c.save();
      c.globalAlpha*=.25+.75*night;
      r(u,top,w,h,'#ffb44d');
      r(u,top,w,h*.46,'#fff6b8');
      c.restore();
    });
    r(a-5,v-1,10,1,snow?'#dafff4':'#e2a35f');
    r(a-4,v+10,8,1,snow?'#d7fff8':'#e2a35f');
  }
  r(-5, -12, 10, 14, '#2f3448');
  r(-3, -11, 6, 12, '#834739');
  r(-5, -13, 10, 2, snow?'#e0fffb':'#e2a35f');
  r(1, -5, 1.5, 1.5, '#ffd658');
  for (let i = 0; i < 3; i++) {
    r(-5 - i, 1 + i * 2, 10 + 2 * i, 2, wood);
    r(-5 - i, 1 + i * 2, 10 + 2 * i, 1, snow?'#c9e6f4':'#e2a35f');
  }
  // Snow-covered verandas and a warm lantern under each roof bracket.
  for (const d of [-1, 1]) {
    const u = d * 17;
    r(u - 1, -16, 2, 18, wood);
    r(u - .5, -12, 1, 7, '#c59066');
    r(u - 1.5, -14, 3, 4, '#32273b');
    r(u - 1, -13.5, 2, 2.5, Math.sin(t*4+d) > .6 ? '#fffde3' : '#ffba44');
    const left = d > 0 ? 7 : -22;
    r(left, 1, 15, 3, '#67464a');
    for (let j = 0; j < 5; j++) r(left + 3*j, -3, 1.5, 5, wood);
    r(left, -4, 15, 1.6, '#915039');
    r(left, -5, 15, 1.3, snow?'#edffff':'#e2a35f');
    if(!snow){
      r(left+2,-4,11,3,'#9b5039');
      r(left+1,-5,13,2,'#326449');
      for(let j=0;j<5;j++)r(left+2+j*2.2,-6-j%2,1.6,2,j%2?'#ff9572':'#ffe180');
    }else for (let j=0; j<4; j++) {
      const px = d*(8+j*3);
      r(px, -19, 1, 2 + j%2, '#c6e7ff');
    }
  }
  r(-2.5,-10,5,4,'#352438');
  r(-2,-9.5,4,3,'#ffb35d');
  r(-.5,-10,1,4,wood);
  r(-2,-8,4,.6,wood);
  for (let i = 0; i < 6; i++) {
    const u = (t * 0.33 + i / 6) % 1;
    c.globalAlpha = 0.65 * (1 - u);
    c.fillStyle = '#fffbf2';
    c.beginPath();
    c.arc(12 + u * 9 + Math.sin(t * 1.4 - i) * u * 3, -42 - u * 23, 1.2 + 4 * u, 0, 2 * Math.PI);
    c.fill();
  }
  c.restore();
}

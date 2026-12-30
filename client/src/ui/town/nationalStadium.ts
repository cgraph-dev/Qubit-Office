import { windowFrame } from './windowFrame';
import { stadiumCentre, stadiumScale } from './stadiumPlan';
import { planMetres as m } from '../../art/town/cityScale';

type C = CanvasRenderingContext2D;
export const arena = {...stadiumCentre, length:m(105),width:m(68),radius:m(36.5),straight:m(84.39),lane:m(1.22)};
const {length,width,radius,straight,lane}=arena;
const half=straight/2;
// One central entrance occupies six structural bays. Keep the sill on
// the concourse even when changing the pitch or the arena site scale.
const portalHalf=straight*3/20;
const sconces=[-1,1].map(side=>side*(portalHalf-14));
const white='#fff7dd';
const navy='#1d3046';

// Arc length along a pair of tangent straights and semicircles.
export function onOval(distance:number,r:number) {
  const end=straight+Math.PI*r;
  const d=distance%(2*end), side=d<end?1:-1, u=d%end;
  if(u<straight) return {x:side*(u-half),y:-side*r,dx:side,dy:0};
  const angle=(u-straight)/r;
  return {x:side*(half+r*Math.sin(angle)),y:-side*r*Math.cos(angle),dx:side*Math.cos(angle),dy:side*Math.sin(angle)};
}

export const ovalLength=(r:number)=>2*(straight+Math.PI*r);

// A single plan drives painting and visitor placement. Bench coordinates
// use the doubled walking grid, independent of the camera pitch.
const sections=40;
export const grandstand=Array.from({length:sections*25},(_,i)=>{
  const section=Math.floor(i/25),row=Math.floor(i%25/5);
  const fraction=(section+(i%5+1)/6)/sections,r=412+20*row;
  const p=onOval(fraction*ovalLength(r),r);
  const dir:'left'|'right'|'up'|'down'=Math.abs(p.dy)>.707
    ? (p.dy>0?'left':'right') : (p.dx>0?'down':'up');
  return {...p,section,row,dir,number:i+1,
    bench:[2*(arena.x+p.x*stadiumScale),2*(arena.y+p.y*stadiumScale)] as const};
});

export function stadiumSeatAt(x:number,y:number){
  if(Math.abs(x-2*arena.x)>750||Math.abs(y-2*arena.y)>430)return;
  let best=12*12,hit:typeof grandstand[number]|undefined;
  for(const seat of grandstand){
    const d=(x-seat.bench[0])**2+(y-seat.bench[1])**2;
    if(d<best){best=d;hit=seat}
  }
  return hit;
}

function loop(r:number){
  const path=new Path2D();
  path.roundRect(-half-r,-r,straight+2*r,2*r,r);
  return path;
}

export function nationalStadium(c:C) {
  c.save();
  c.translate(arena.x,arena.y);c.scale(stadiumScale,stadiumScale);
  const fill=(r:number,color:string)=>{
    c.fillStyle=color;c.fill(loop(r));
  };
  const border=(r:number,color:string,w:number)=>{
    c.strokeStyle=color;c.lineWidth=w;c.stroke(loop(r));
  };
  const box=(x:number,y:number,w:number,h:number,tint:string)=>{
    c.fillStyle=tint;c.fillRect(x,y,w,h);
  };
  c.save();c.translate(-13,50);fill(540,'#12243455');c.restore();
  // Street-facing concrete shell and recessed entrance bays.
  for(let y=36;y>=0;y-=4){
    c.save();c.translate(0,y);
    fill(532,y===36?navy:y===28?'#c29762':y<10?'#456784':'#30405c');
    c.restore();
  }
  fill(530,'#7c95a6');border(525,'#e4e6d4',6);
  fill(505,navy);
  for(let row=0;row<5;row++){
    border(411+20*row,'#40546a',17);
    border(402+20*row,'#9babb0',2);
  }
  for(let i=0;i<sections;i++){
    for(let r=402;r<505;r+=7){
      const p=onOval(i*ovalLength(r)/sections,r);
      c.save();c.translate(p.x,p.y);c.rotate(Math.atan2(p.dy,p.dx));
      box(-5,-4,10,8,'#918f8b');box(-5,-3,10,2,'#efe3bd');c.restore();
    }
  }
  for(const p of grandstand){
    c.save();c.translate(p.x,p.y);c.rotate(Math.atan2(p.dy,p.dx));
    const amber=p.section%5===0,light=(p.section+p.row)%3===0;
    box(-8,-8,16,16,'#192942');
    box(-6,-4,12,10,amber?'#d27846':light?'#5199ae':'#326094');
    box(-7,-8,14,5,amber?'#ffcd76':light?'#9ee3e6':'#6aaeda');
    box(-6,4,12,2,amber?'#ffc078':'#89c6d6');c.restore();
  }
  // Narrow roof over the circulation ring, clear of the last row.
  for(const s of [-1,1]){
    c.save();c.scale(1,s);
    for(let i=0;i<22;i++){
      const x=-half+i*straight/22,w=straight/22;
      box(x,504,w,28,navy);box(x+1,506,w-2,23,'#466885');
      box(x+3,508,w-6,9,'#94bfcc');box(x+3,518,w-6,9,'#6896aa');
      box(x,505,2,25,'#fff7dd');
    }
    c.restore();
  }
  // Cantilevered glass canopy. Tie the paired rafters into the same
  // structural bays as the concourse glazing, outside the seating bowl.
  const span=straight/20;
  for(const sign of [-1,1]){
    c.save();c.scale(1,sign);
    box(-half,528,straight,5,'#13253c');
    for(let i=0;i<20;i++){
      const left=-half+i*span;
      c.beginPath();c.moveTo(left,529);c.lineTo(left+span*.5,505);c.lineTo(left+span,529);
      c.strokeStyle='#193049';c.lineWidth=3.5;c.stroke();
      c.strokeStyle='#def1ee';c.lineWidth=1.3;c.stroke();
      box(left+1,529,span-2,1.5,i%4?'#a1f2eb':'#ffd78b');
    }
    c.restore();
  }
  for(let i=0;i<20;i++){
    if(i>=7 && i<13)continue;
    const x=-half+i*span;
    windowFrame(c,'tower',x,532,span,31,(u,v,w,h)=>{
      box(u,v,w,h,'#325272');box(u,v,w,h*.48,'#72b0c5');
      box(u+w*.12,v,w*.16,h,'#d7faff66');
      box(u+2,v+h-5,w-4,3,'#f3bf79');
    });
  }
  fill(400,'#344b58');fill(radius+8*lane+6,'#a44b41');
  for(let i=0;i<=8;i++)border(radius+i*lane,white,i%8===0?2:1);
  for(let i=0;i<8;i++){
    const x=half-i*lane*2*Math.PI;
    box(x,radius+i*lane,2,lane,white);
  }
  box(-half,-radius-8*lane,2,8*lane,white);
  fill(radius-1,'#29794e');
  c.save();c.clip(loop(radius-1));
  for(let i=0;i<20;i++)box(-length/2+i*length/20,-width/2,length/20+.2,width,i%2?'#57a95d':'#62b665');
  c.strokeStyle=white;c.lineWidth=m(.12);
  c.strokeRect(-length/2,-width/2,length,width);
  box(-.5,-width/2,1,width,white);
  c.beginPath();c.arc(0,0,m(9.15),0,2*Math.PI);c.stroke();
  for(const side of [-1,1]){
    c.save();c.scale(side,1);c.translate(-length/2,0);
    for(const depth of [5.5,16.5])c.strokeRect(0,-m(depth+3.66),m(depth),m(2*depth+7.32));
    const a=Math.acos(5.5/9.15);
    c.beginPath();c.arc(m(11),0,m(9.15),-a,a);c.stroke();
    box(m(11)-1,-1,2,2,white);
    for(const d of [-1,1]){
      c.beginPath();c.arc(0,d*width/2,m(1),d===1?-Math.PI/2:0,d===1?0:Math.PI/2);c.stroke();
    }
    box(-17,-31,17,62,'#153e4166');
    for(let y=-30;y<=30;y+=3)box(-17,y,17,.6,'#ffffffaa');
    for(let x=-16;x<=0;x+=3)box(x,-30,.6,60,'#ffffffaa');
    c.strokeRect(-17,-m(3.66),17,m(7.32));c.restore();
  }
  c.restore();
  // Set the entrance between the last seat row and the gate paving.
  // Continuous lintel, recessed full-height glass and four paired doors.
  box(-portalHalf,504,portalHalf*2,60,navy);
  box(-portalHalf,504,portalHalf*2,3,'#f1ba67');
  box(-portalHalf,507,portalHalf*2,16,'#304d67');
  for(const s of [-1,1]){
    for(let j=0;j<3;j++)box(s*(82+j*6)-1,508,3,14,j%2?'#7fe4df':'#ffce87');
    box(s*portalHalf-2,504,4,60,'#192636');
    box(s*portalHalf-1,504,1,58,'#9ccdd3');
  }
  box(-portalHalf,523,portalHalf*2,2,'#8db6ce');
  c.textAlign='center';c.textBaseline='middle';c.fillStyle=white;
  c.font='bold 14px sans-serif';c.fillText('QUBIT  STADIUM',0,515);
  for(let i=0;i<4;i++){
    const x=-80+i*40;
    box(x,526,39,36,'#557698');
    for(let d=0;d<2;d++){
      const u=x+2+d*18;
      box(u,528,17,32,navy);
      windowFrame(c,'tower',u,528,17,31,(x,y,w,h)=>{
        box(x,y,w,h,'#276589');box(x,y,w,h*.36,'#689db2');
        box(x+w*.16,y,2,h,'#c7fdff66');
      });
      box(u+2,530,2,25,'#caefff80');
      box(u+1,538,15,1.5,'#193550');
      box(u+2,547,13,2,'#e5af60');
      box(u+(d?2:13),544,2,8,'#ffdea2');
    }
    box(x,561,39,2,'#e5c484');
  }
  for(const x of sconces){
    box(x-8,526,16,36,'#36516b');
    box(x-6,531,12,22,navy);box(x-4,534,8,16,'#e6a658');
    box(x-2,534,4,14,'#fff2bb');
  }
  c.restore();
}

// Emissive light belongs above the night wash. Keep the wash off the roads.
export function stadiumLighting(c:C,night:number){
  const view=c.getTransform();
  if(view.a*2*(arena.x-940)+view.e>c.canvas.width||view.a*2*(arena.x+940)+view.e<0)return;
  c.save();
  c.scale(2,2);
  c.translate(arena.x,arena.y);c.scale(stadiumScale,stadiumScale);
  c.globalCompositeOperation='screen';
  c.globalAlpha*=night;
  for(const x of sconces){
    const glow=c.createRadialGradient(x,542,2,x,542,31);
    glow.addColorStop(0,'#ffdc8cd9');glow.addColorStop(1,'#ffbb6600');
    c.fillStyle=glow;c.fillRect(x-31,511,62,62);
  }
  c.save();
  c.clip(loop(441));
  for(const x of [-390,390])for(const y of [-290,290]){
    const light=c.createRadialGradient(x,y,0,x,y,608);
    light.addColorStop(0,'#e3faff4c');light.addColorStop(1,'#93def400');
    c.fillStyle=light;c.fillRect(x-608,y-608,1216,1216);
  }
  c.restore();
  for(const x of [-640,640])for(const y of [-456,550]){
    c.fillStyle='#fffee6';c.fillRect(x-32,y-76,64,20);
    const halo=c.createRadialGradient(x,y-66,0,x,y-66,94);
    halo.addColorStop(0,'#fffbcdae');halo.addColorStop(1,'#fff9ea00');
    c.fillStyle=halo;c.fillRect(x-94,y-160,188,188);
  }
  c.restore();
}

export function stadiumLife(c:C,t:number,night:number){
  const view=c.getTransform();
  if(view.a*(arena.x-940)+view.e>c.canvas.width||view.a*(arena.x+940)+view.e<0)return;
  c.save();c.translate(arena.x,arena.y);c.scale(stadiumScale,stadiumScale);
  for(const sign of [-1,1])for(let i=0;i<40;i++){
    const u=-half+straight*i/40;
    const lit=(i+Math.floor(t*5))%10;
    if(sign>0&&Math.abs(u)<portalHalf+12)continue;
    c.fillStyle=lit<2?'#fff5b4':lit<5?'#5adadb':'#437997';
    c.fillRect(u,sign*529,straight/40-2,2);
  }
  for(const x of [-640,640])for(const y of [-456,550]){
    if(night>0){
      const pool=c.createRadialGradient(x,y-48,0,x,y-48,186);
      pool.addColorStop(0,'#fff6d2');pool.addColorStop(1,'#ffecaa00');
      c.save();c.globalAlpha=night*(.46+.025*Math.sin(t*2+x));
      c.fillStyle=pool;c.fillRect(x-186,y-234,372,372);c.restore();
    }
    c.fillStyle=navy;c.fillRect(x-4,y-56,8,56);c.fillRect(x-34,y-80,68,28);
    for(let j=0;j<12;j++){
      c.fillStyle=night>.25?'#fffbd9':'#b1cfdb';c.fillRect(x-32+j%6*11,y-77+Math.floor(j/6)*12,9,10);
    }

  }
  c.restore();
}

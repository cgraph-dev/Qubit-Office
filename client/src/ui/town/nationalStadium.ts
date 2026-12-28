import { stadiumCentre, stadiumScale } from './stadiumPlan';
import { appearanceFromSeed, characterSprite } from '../../art';
import { planMetres as m } from '../../art/town/cityScale';
import { groundPitch } from '../../art/town/projection';

type C = CanvasRenderingContext2D;
export const arena = {...stadiumCentre, length:m(105),width:m(68),radius:m(36.5),straight:m(84.39),lane:m(1.22)};
const {length,width,radius,straight,lane}=arena;
const half=straight/2;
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
  for(let x=-half;x<half-10;x+=24){
    box(x,531,21,31,navy);box(x+2,534,17,18,'#668ea3');
    box(x+3,534,6,16,'#a2c6c8');box(x+1,556,19,3,'#ecbd72');
  }
  fill(530,'#7c95a6');border(525,'#e4e6d4',6);
  // Raked bowl. Keep a continuous safety apron between the front row and lane eight.
  for(let i=0;i<16;i++){
    const r=507-7*i;
    border(r,navy,7);
    border(r-1,i===7?'#dca95e':i%4<2?'#406785':'#699bbb',4);
    if(i===7)continue;
    const count=Math.floor(2*(straight+Math.PI*r)/5);
    c.setLineDash([3.9,2*(straight+Math.PI*r)/count-3.9]);
    border(r+1,i<7?'#add5da':'#6cabb9',1.6);c.setLineDash([]);
  }
  const decks=44;
  for(let i=0;i<decks;i++){
    const step=i/decks;
    const a=onOval(step*2*(straight+Math.PI*403),403);
    const b=onOval(step*2*(straight+Math.PI*530),530);
    c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);
    c.strokeStyle=navy;c.lineWidth=8;c.stroke();c.strokeStyle='#c2c6bd';c.lineWidth=4;c.stroke();
    if(i%2===0)box(a.x-6,a.y-5,12,10,navy);
  }
  // Cantilevered translucent canopies above the two main stands.
  for(const s of [-1,1]){
    c.save();c.scale(1,s);
    box(-half-2,452,straight+4,84,'#11273c77');
    for(let i=0;i<22;i++){
      const x=-half+i*straight/22,w=straight/22;
      box(x,462,w,70,navy);box(x+1,464,w-2,65,'#d4e0df');
      for(let j=0;j<4;j++)box(x+3,468+j*15,w-6,13,['#80a1b3','#9ebbc3','#c1d5d4','#aac5cd'][j]);
      box(x+1,465,2,63,'#fff7dd');
    }
    c.restore();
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
  box(-82,517,164,45,navy);box(-81,519,162,3,'#f1ba67');
  c.textAlign='center';c.fillStyle=white;c.font='bold 14px sans-serif';c.fillText('QUBIT  STADIUM',0,539);
  for(let x=-69;x<70;x+=20){box(x,544,16,18,'#76aebd');box(x+7,544,2,18,navy)}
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
  c.save();
  c.clip(loop(441));
  for(const x of [-390,390])for(const y of [-290,290]){
    const light=c.createRadialGradient(x,y,0,x,y,608);
    light.addColorStop(0,'#e3faff4c');light.addColorStop(1,'#93def400');
    c.fillStyle=light;c.fillRect(x-608,y-608,1216,1216);
  }
  c.restore();
  for(const x of [-560,560])for(const y of [-445,445]){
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
  // A timed passing drill uses the same actor scale as the street crowd.
  const stations=[[-260,60],[-128,-104],[96,-134],[270,40],[134,150],[-85,112]];
  const pass=t/2.6, index=Math.floor(pass)%stations.length;
  const points=stations.map(([x,y],i)=>({x:x+23*Math.sin(t*.86+i),y:y+18*Math.cos(t*1.1+i)}));
  const from=points[index],to=points[(index+1)%points.length];
  const phase=Math.min(1,(pass%1)*1.25);
  for(const [i,p] of points.entries()){
    const s=characterSprite({appearance:appearanceFromSeed(40+i,{}),pose:'walk',dir:Math.cos(t*.86+i)>0?'right':'left',frame:Math.floor(6*t+i)%4});
    c.save();c.translate(p.x,p.y);c.scale(.5/stadiumScale,.5/stadiumScale/groundPitch);
    c.drawImage(s.canvas,-s.ax,-s.ay);c.restore();
  }
  c.save();c.translate(from.x+(to.x-from.x)*phase,from.y+(to.y-from.y)*phase);
  c.fillStyle=navy;c.beginPath();c.arc(0,0,2,0,2*Math.PI);c.fill();
  c.fillStyle=white;c.beginPath();c.arc(0,-1.2,1.6,0,2*Math.PI);c.fill();c.restore();
  for(let i=0;i<6;i++){
    const r=radius+lane*(i+.5);
    const {x,y,dx,dy}=onOval(m(t*(6+i*.09)+i*4),r);
    const dir=Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up';
    const actor=characterSprite({appearance:appearanceFromSeed(158+i,{}),pose:'walk',dir,frame:Math.floor(10*t+i)%4});
    c.save();c.translate(x,y);c.scale(.5/stadiumScale,.5/stadiumScale/groundPitch);
    c.drawImage(actor.canvas,-actor.ax,-actor.ay);c.restore();
  }
  for(const x of [-560,560])for(const y of [-445,445]){
    c.fillStyle=navy;c.fillRect(x-4,y-56,8,56);c.fillRect(x-34,y-80,68,28);
    for(let j=0;j<12;j++){
      c.fillStyle=night>.25?'#fffbd9':'#b1cfdb';c.fillRect(x-32+j%6*11,y-77+Math.floor(j/6)*12,9,10);
    }

  }
  c.restore();
}

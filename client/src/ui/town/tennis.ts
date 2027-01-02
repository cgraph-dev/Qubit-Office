import {roomSprite} from './roomImpact';
import { courtMirror, courtWash, sportSun, playerShadows, tennisBanks, tennisBoard } from './sportLighting';
import { courtFrame, tennisPairs, tennisPoints } from './tennisSquads';
import { characterSprite } from '../../art';
import { groundPitch } from '../../art/town/projection';
import { lines } from './tennisMatch';
import { lamp } from '../../art/town/lamp';
import { bed } from '../../art/town/horticulture';
import { tools } from '../../world/render/drawingTools';
import { pierLantern } from './gardenWater';
import { gardenFence, hedge } from './gardenStreets';
import { sidewalkStone } from './streetMaterials';
import { shoreLights, shoreSeats, sideLanterns, arrivalSeats, plazaLights, fanSeats, sportsSeats, sportsLanterns, tennisCentres, tennisGround, tennisLights } from './stadiumPlan';

type C=CanvasRenderingContext2D;
const ink='#192e43',line='#f6f7df';
const {half,north,south}=tennisGround;
const mid=(north+south)/2;

function mesh(c:C,a:number,b:number,y:number,h:number,net=false){
  const {box}=tools(c);
  box(a,y-h,b-a,h,'#1129445e');
  for(let u=a;u<b;u+=2)box(u,y-h,.45,h,'#162d42');
  for(let i=1;i<h;i+=2)box(a,y-i,b-a,.55,'#263f4c');
  box(a,y-h,b-a,1,'#93b7b6');
  const spans=net?1:Math.ceil((b-a)/20);
  for(let i=0;i<=spans;i++){
    const u=a+i*(b-a)/spans;
    box(u-1,y-h-1,2,h+2,ink);
    box(u-.8,y-h-1,.65,h,'#95c3bc');
    box(u-1,y-h-2,2,1.2,'#e1c383');
  }
}

export function tennis(c:C){
  const {box}=tools(c);
  c.save();
  for(const [i,x] of tennisCentres.entries()){
    const l=x-half,r=x+half;
    hedge(c,l+4,north-19,r-4,north-19);
    for(const d of [-1,1])bed(c,x+d*20-14,north-9,28,(i+(d>0?1:0))%4);
    box(l-1,north+2,half*2+3,south-north+2,'#193d3959');
    box(l,north,half*2,south-north,ink);
    box(l+2,north+2,half*2-4,south-north-4,'#378373');
    // Regulation proportions inside a separate run-off zone.
    const {w,h,singles,service}=lines;
    const paint=c.createLinearGradient(x,mid-h,x,mid+h);
    paint.addColorStop(0,'#28618a');paint.addColorStop(.58,'#3885a7');paint.addColorStop(1,'#296e95');
    c.fillStyle=paint;c.fillRect(x-w,mid-h,2*w,2*h);
    c.strokeStyle=line;c.lineWidth=1;
    c.strokeRect(x-w,mid-h,2*w,2*h);
    c.strokeRect(x-singles,mid-h,2*singles,2*h);
    c.strokeRect(x-singles,mid-service,2*singles,2*service);
    box(x-.5,mid-service,1,2*service,line);
    for(const d of [-1,1]){
      box(x-.5,mid+d*h,1,-d*2,line);
      const u=x+d*(half-1);
      box(u-1,north,2,south-north,ink);
      box(u-.5,north,.7,south-north,'#88afa9');
      for(let y=north+12;y<south;y+=22)box(u-1.4,y-4,2.8,5,ink);
    }
    mesh(c,l+1,r-1,north+4,8);


    mesh(c,l+1,x-10,south,8);
    mesh(c,x+10,r-1,south,8);
    // The landing is framed by the two gateposts, outside the playing lines.
    box(x-9,south-2,18,2,'#edc586');
    for(const d of [-1,1]){
      const u=x+d*10;
      box(u-1.6,south-11,3.2,12,ink);
      box(u-1,south-10,1,10,'#89bfc0');
      box(u-2,south-12,4,2,'#f3c878');
    }
    // Put the plaque on a post above the planter canopy.
    const sign=x-26;
    box(sign-1,south-15,2,12,ink);
    box(sign-6,south-20,12,9,ink);
    box(sign-5,south-19,10,7,'#296574');
    box(sign-5,south-19,10,.7,'#f3c878');
    c.fillStyle=line;c.font='bold 6px sans-serif';c.textAlign='center';
    c.textBaseline='middle';c.fillText(String(i+1),sign,south-15);
    for(const d of [-1,1])bed(c,x+d*25-10,south+7,20,(i+2)%4);
  }
  for(const [x,y] of tennisLights){
    box(x-2,y-1,4,2,ink);
    box(x-1,y-12,2,12,ink);
    box(x-.8,y-10,.6,9,'#94bfce');
    box(x-3,y-15,6,6,ink);
    box(x-3,y-15,6,1,'#94bfce');
    for(const dx of [-2.4,-.6,1.2])for(const dy of [-13.5,-11.6])
      box(x+dx,y+dy,1.25,1.4,'#e1faff');
  }
  c.restore();
}

// Furniture goes down after the stonework. Keep the bench itself in the
// normal actor layer so reservations, occlusion and picking share a centre.
export function sportsBays(c:C){
  const {box,oval}=tools(c);
  c.save();
  for(const [x,y] of fanSeats){
    hedge(c,x-29,y-15,x+29,y-15);
    gardenFence(c,x-31,x+31,y-11);
    for(const d of [-1,1])bed(c,x+d*24-6,y,12,d<0?1:2);
  }
  for(const [x,y] of arrivalSeats){
    c.fillStyle=sidewalkStone(c);
    c.beginPath();c.roundRect(x-32,y-9,64,23,5);c.fill();
    for(const d of [-1,1])bed(c,x+d*24-6,y,12,d<0?2:1);
  }
  for(const [x,y] of [...sportsSeats,...arrivalSeats,...shoreSeats]){
    box(x-12,y-8,24,10,'#35424a42');
    for(let i=0;i<5;i++){
      box(x-12,y-8+i*2,24,1.8,'#ae7650');
      box(x-12,y-8+i*2,24,.5,'#efbb7f');
    }
    box(x-12,y+2,24,.8,'#674440');
  }
  for(const [x,y] of [...sportsLanterns,...shoreLights]){
    oval(x+1,y+1,3,1,'#24364655');
    box(x-1.5,y-5,3,6,ink);box(x-.8,y-5,.8,5,'#ebbc76');
    pierLantern(c,x,y);
  }
  c.restore();
}

export function courtLights(c:C,night:number){
  if(night<=.01)return;
  const m=c.getTransform();
  for(const [x,y] of [...sportsLanterns,...plazaLights,...shoreLights,...sideLanterns]){
    if(m.e+(x+20)*m.a<0||m.e+(x-20)*m.a>c.canvas.width)continue;
    lamp(c,x,y-6,17,night*.78);
  }
  if(4150*m.a+m.e>c.canvas.width||4520*m.a+m.e<0||
     60*m.d+m.f>c.canvas.height||310*m.d+m.f<0)return;
  for(const [x,y] of tennisLights)lamp(c,x,y-12,22,night*.78,'ice');
}

// Local competitors share city poses and scale. Never register synthetic
// office sessions for the public matches.
export function tennisLife(c:C,t:number,night=0,outdoor?:ReadonlySet<string>,hour=12){
  const m=c.getTransform();
  if(m.f+(north-14)*m.d>c.canvas.height||m.f+(south+4)*m.d<0)return;
  const sun=sportSun(hour);
  for(const [index,cx] of tennisCentres.entries()){
    if(m.e+(cx-half)*m.a>c.canvas.width||m.e+(cx+half)*m.a<0)continue;
    const match=courtFrame(index,t);
    c.save();c.translate(cx,mid);
    const {box,oval}=tools(c);
    const banks=tennisBanks[index];
    const pair=tennisPairs[index];
    const players=match.players.map((p,i)=>{
      const {id,look,reserve}=pair[i];
      return characterSprite({appearance:outdoor&&!outdoor.has(id)?reserve:look,
        dir:p.heading<0?'up':'down',pose:p.swing?'use':p.walking?'walk':p.run?'run':'stand',frame:Math.floor(t*(p.swing?9:p.run?21:18))});
    });
    courtWash(c,banks,night,sun.wet,2-half,north-mid+2,half*2-4,south-north-4,t);
    c.save();
    c.beginPath();c.rect(2-half,north-mid+2,half*2-4,south-north-4);c.clip();
    if(sun.wet){
      c.save();c.scale(1,-.48);c.globalAlpha=.28;
      mesh(c,5-half,half-5,0,5,true);c.restore();
      for(const [i,p] of match.players.entries())courtMirror(c,players[i],p.x,p.y,.5,groundPitch);
    }
    // Project the net tape and posts from their feet, below both competitors.
    c.save();c.globalAlpha=.18+.31*sun.power;
    const dx=sun.dx*sun.power/5,dy=1+sun.dy*sun.power/5;
    c.transform(1,0,dx,dy,0,0);
    box(5-half,0,half*2-10,1,'#11294164');
    box(5-half,.8,half*2-10,.35,ink);
    for(const d of [-1,1])box(d*(half-5)-1,0,2,1.5,ink);
    c.restore();
    for(const p of match.players)playerShadows(c,banks,night,p.x,p.y,.5,150,sun);
    if(match.visible)oval(match.x+sun.dx*sun.power*match.z/15,match.y+sun.dy*sun.power*match.z/15,1.8,.85,'#0b21399c');
    c.restore();
    // Mount the board on the rear fence, clear of the service run-up.
    c.fillStyle=ink;c.fillRect(tennisBoard.x,tennisBoard.y,tennisBoard.w,tennisBoard.h);
    c.font='bold 6px monospace';c.textAlign='center';c.textBaseline='middle';
    for(const [i,member] of pair.entries()){
      const {color}=member,d=i?1:-1;
      box(d*14-13,tennisBoard.y,26,1,color);
      const points=tennisPoints(match,i);
      c.fillStyle=color;
      c.fillText(match.sets[i]+' '+match.games[i]+' '+points,d*13,tennisBoard.y+tennisBoard.h/2);
      if(i===match.server)oval(d*26,tennisBoard.y+tennisBoard.h/2,1,1,'#edff72');
    }
    const drawNet=()=>{
      mesh(c,5-half,half-5,0,5,true);
      box(5-half,-5,2*half-10,1.2,line);
    };
    let net=false;
    for(const i of match.players[0].y<=match.players[1].y?[0,1]:[1,0]){
      const p=match.players[i];
      if(!net&&p.y>=0){drawNet();net=true;}
      const {color}=pair[i],sprite=players[i];
      oval(p.x+1,p.y,5,1.8,'#10273782');
      c.save();c.translate(p.x,p.y);c.scale(.5,.5/groundPitch);
      c.imageSmoothingEnabled=false;
      if(outdoor&&!outdoor.has(pair[i].id))c.drawImage(sprite.canvas,-sprite.ax,-sprite.ay);
      else roomSprite(c,pair[i].id,sprite,0,0);
      c.restore();
      const side=p.walking?(p.x>0?-1:1):match.x<p.x?-1:1;
      c.save();c.translate(p.x+side*2.7,p.y-5);
      const dx=p.swing?match.x-p.x-side*2.7:side*3;
      const dy=p.swing?match.y-match.z-p.y+5:-4;
      c.rotate(Math.atan2(dy,dx));
      const reach=p.swing?Math.min(8,Math.hypot(dx,dy)):5;
      box(0,-.55,reach,1.1,ink);
      oval(reach,0,2.7,1.95,ink);oval(reach,0,2.25,1.55,color);
      oval(reach,0,1.7,1.1,'#275569');
      for(const u of [-.7,.7])box(reach+u,-.9,.35,1.8,line);
      c.restore();
    }
    if(!net)drawNet();
    if(match.visible){
      const {x,y,z,bounce}=match;

      if(bounce>=0&&bounce<.16){
        const [u,v]=match.landing;
        c.save();c.globalAlpha*=1-bounce/.16;
        c.beginPath();c.ellipse(u,v,1.5+17*bounce,.6+7*bounce,0,0,Math.PI*2);
        c.strokeStyle='#edffbe';c.lineWidth=.65;c.stroke();c.restore();
      }
      for(const [j,[u,v]] of match.trail.entries())
        oval(u,v,1-j*.19,1-j*.19,['#f9ff9099','#f9ff9055','#f9ff9033'][j]);
      oval(x,y-z,1.55,1.55,ink);oval(x,y-z,1.2,1.2,'#eaff51');
      oval(x-.35,y-z-.4,.52,.52,'#ffffea');
    }
    c.restore();
  }
}

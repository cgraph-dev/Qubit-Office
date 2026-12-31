import { lamp } from '../../art/town/lamp';
import { groundPitch } from '../../art/town/projection';
import { tools } from '../../world/render/drawingTools';

type C=CanvasRenderingContext2D;
type Motion={vertical:boolean;dir:number;ride:boolean;pedal:number};
type Light={power:number;dx:number;wet:boolean};
const ink='#152038',chrome='#e0f6ff';
const paint=['#ffc451','#35d8cc','#ff7966','#93aaff','#f488bc','#85dd82'];

// Screen-space offsets from the midpoint of the two tyre contacts.
// Elevation stays upright. Only the wheelbase recedes along the ground.
export function bikePose(p:Motion){
  const d=p.dir;
  const dx=p.vertical?0:d,dy=p.vertical?d*groundPitch:0;
  const axle=(end:number)=>({x:end*9*dx,y:end*9*dy});
  // The seated sprite already includes bent knees. Lift its foot origin
  // so the jacket reaches the saddle before clipping those static legs.
  const seat=p.ride?{x:-3*dx,y:-10-2*dy}:{x:p.vertical?-8:-7*d,y:0};
  return {dx,dy,front:axle(1),rear:axle(-1),seat};
}

export function drawBicycle(c:C,p:Motion,night:number,light?:Light,rider?:()=>void,index=0){
  const {box,disc,oval}=tools(c);
  const {dx,dy,front,rear,seat}=bikePose(p);
  const color=paint[index%paint.length];
  const power=light?.power??1-night;
  const sun=(light?.dx??2)*power;
  const vertical=p.vertical;
  const riding=p.ride && !!rider;
  function line(color:string,w:number,...points:number[]){
    c.strokeStyle=color;c.lineWidth=w;c.beginPath();
    for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
    c.stroke();
  }
  c.save();
  c.lineCap='round';c.lineJoin='round';
  for(const a of [front,rear]){
    oval(a.x,a.y,vertical?2.3:4,1.35,'#14193288');
    line('#10193652',2,a.x,a.y,a.x+sun,a.y+power*2);
  }
  oval(sun,2*power,vertical?3:12,vertical?9:2.5,'#1218314d');
  if(rider)oval(seat.x+sun*1.6,3*power,5,2.4,'#10193744');
  if(light?.wet){
    for(let i=0;i<6;i++){
      const drift=Math.sin(i*4+p.pedal*.3);
      const near=vertical?9*groundPitch:0;
      box(drift-(vertical?2:8),near+1+i*1.5,vertical?4:16,1,i%2?color+'44':'#0f22384d');
    }
  }
  if(night>.01 && riding){
    c.save();c.translate(front.x,front.y);
    c.rotate(Math.atan2(dy,dx));c.globalCompositeOperation='screen';
    c.globalAlpha*=night;
    const beam=c.createLinearGradient(0,0,26,0);
    beam.addColorStop(0,'#fffaafae');beam.addColorStop(1,'#ffee9900');
    c.fillStyle=beam;
    c.beginPath();c.moveTo(0,-1);c.lineTo(26,-6);c.lineTo(26,6);c.lineTo(0,1);c.fill();
    lamp(c,-18,0,light?.wet?7:4,.64,'rose');
    c.restore();
  }
  function wheel(a:{x:number;y:number}){
    const x=a.x,y=a.y-5;
    if(vertical){
      oval(x,y,1.85,5.6,ink);
      oval(x-.35,y, .6,4.6,'#697785');
      box(x-1.6,y-3,3.2,1.3,color);
      return;
    }
    for(let i=0;i<6;i++){
      const angle=i*Math.PI/3+p.pedal*1.8;
      line('#bed2d9',.65,x,y,x+4*Math.cos(angle),y+4*Math.sin(angle));
    }
    c.beginPath();c.arc(x,y,4.6,0,Math.PI*2);c.strokeStyle=ink;c.lineWidth=1.8;c.stroke();
    c.beginPath();c.arc(x,y,3.7,0,Math.PI*2);c.strokeStyle='#a5d6e1';c.lineWidth=.65;c.stroke();
    disc(x,y,1.4,ink);disc(x,y,.65,chrome);
  }
  const near=dy>0?front:rear;
  wheel(dy>0?rear:front);
  if(!vertical)wheel(rear);
  const sx=-3*dx,sy=-13-3*dy;
  const gripX=7*dx,gripY=-15+7*dy;
  for(const [tint,w] of [[ink,3],[color,1.4]] as const){
    line(tint,w,rear.x,rear.y-5,sx,sy,0,-5,rear.x,rear.y-5);
    line(tint,w,sx,sy+2,5*dx,-11+5*dy,0,-5);
    line(tint,w,front.x,front.y-5,5*dx,-15+5*dy,gripX,gripY);
  }
  box(sx-3,sy-1,6,2,ink);
  disc(0,-5,2.2,ink);disc(0,-5,1.2,chrome);
  if(riding)for(const d of [-1,1]){
    const x=vertical?d*3:dx*d*Math.sin(p.pedal)*2.8;
    const y=-5+d*Math.cos(p.pedal)*2.2;
    line(ink,3,sx,sy,x+dx*2,-9+d*Math.cos(p.pedal),x,y);
    box(x-1.6,y,3.2,1.3,chrome);
  }
  if(rider){
    c.save();
    if(riding){c.beginPath();c.rect(-18,-45,36,sy+45);c.clip();}
    c.translate(seat.x,seat.y);rider();c.restore();
  }
  if(vertical)wheel(near);
  if(rider && vertical && dy<0 && !riding){
    line(ink,2.4,-5,-11,-3,-14,0,-15);
  }
  if(!vertical||dy>0){
    line(ink,2,gripX-(vertical?5:1),gripY,gripX+(vertical?5:1),gripY);
    if(rider){
      for(const d of vertical?[-1,1]:[1]){
        const end=gripX+(vertical?d*4:0);
        if(!riding && d===1 && vertical)continue;
        const shoulder=seat.x+(vertical?d*5:dx);
        const height=seat.y-(riding?8:11);
        const elbow=vertical?shoulder+d:(shoulder+end)/2;
        for(const [tint,width] of [[ink,2.6],['#647c96',1.25]] as const)
          line(tint,width,shoulder,height,elbow,(height+gripY)/2+1.6,end,gripY);
        disc(end,gripY,1.2,'#ffc386');
      }
    }
    disc(front.x,front.y-11,1.7,ink);
    disc(front.x,front.y-11,1.15,'#fff6bb');
    if(riding)lamp(c,front.x,front.y-11,6,night*.78,'amber');
  }
  if(!vertical||dy<0){
    if(!vertical && riding)line(ink,1.6,rear.x,rear.y-10,sx,sy);
    disc(rear.x,rear.y-10,1.9,ink);
    disc(rear.x,rear.y-10,1.25,'#ff405c');
    if(riding)lamp(c,rear.x,rear.y-10,5,night*.76,'rose');
  }
  c.restore();
}

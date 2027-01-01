import {wet} from './wetPixels';
import { lamp } from '../../art/town/lamp';
import { seatedResident } from './outdoorCrew';
import { skiPose, skiSpray, skiHull as hull, wakePair, castAt, fishingSpot } from './bayMotion';
import { tools } from '../../world/render/drawingTools';

type C=CanvasRenderingContext2D;
const ink='#152640',foam='#dbfff7',gold='#ffd77b';
function reflection(c:C,x:number,y:number,t:number,night:number){
  c.save();
  c.globalCompositeOperation='screen';
  for(let i=0;i<7;i++){
    c.globalAlpha=night*(1-i/7);
    c.fillStyle=i%2?gold:'#ff7747';
    c.fillRect(x-2+Math.sin(5*t+i*2),y+i*1.6,4-i*.38,.86);
  }
  c.restore();
}

export function paintSki(c:C,t:number,night:number){
  c.save();
  const {x,angle,at,riderX,riderY,level,heading}=skiPose(t);
  const {box,oval}=tools(c);
  for(let j=25;j>=0;j--){
    const f=j/26;
    c.globalAlpha=1-f;
    for(const p of wakePair(t,f)){
      const drift=Math.sin(j*3+t*7)*f;
      // Follow both historical wake curves through turns.
      if(j===4||j===13)wet(c,'bubbles',p.x,p.y,t+j*.37+p.y*.01,.19,.85);
      oval(p.x,p.y+drift,3.8,1.9,'#52ded7');
      box(p.x-1.6,p.y+drift,3.2,1.1,foam);
    }
  }
  c.restore();
  c.save();
  c.translate(x,level);
  function deck(points:number[][],z:number,color:string){
    c.fillStyle=color;c.beginPath();
    for(const [u,v] of points)c.lineTo(...at(u,v,z));
    c.closePath();c.fill();
  }
  // The waterline stays level while the layered chines and seat bob.
  if(night>.01){
    // Project the headlight onto the water in the local bow direction.
    const [a,b]=at(13,0),[u,v]=at(40,0);
    const beam=c.createLinearGradient(a,b,u,v);
    beam.addColorStop(0,'#ffec9985');beam.addColorStop(1,'#a9fff600');
    c.save();c.globalAlpha*=night;c.globalCompositeOperation='screen';
    c.beginPath();
    for(const [d,w] of [[12,-1],[40,-10],[40,10],[12,1]])c.lineTo(...at(d,w));
    c.fillStyle=beam;c.fill();
    for(let i=0;i<8;i++){
      const f=(t*1.6+i*.375)%1;
      const [x,y]=at(15+21*f,Math.sin(i*31)*5*f);
      c.globalAlpha=night*(1-f)*.7;
      box(x-1,y,2+f*3,.65,foam);
    }
    c.restore();
  }
  deck(hull,-2,'#0e395c88');
  c.save();
  // Broken bands of hull colour along the camera-facing chine.
  for(let i=0;i<11;i++){
    const [u,v]=at(-11+2*i,heading>0?4:-4);
    const jitter=Math.sin(t*5+i*2);
    c.globalAlpha=.38+.1*jitter;
    box(u+jitter-1,v+2,2.8,1.3,'#ff5537');
    box(u-jitter-.7,v+4,2,.75,foam);
  }
  c.restore();
  for(const [i,col] of [ink,'#a32a48','#ff5942',foam,ink].entries())deck(hull,i,col);
  deck([[-11,-4],[7,-4],[13,0],[7,4],[-11,4]],4.1,'#ed4b32');
  const [lx,ly]=at(11,0,0);
  reflection(c,lx,ly+3,t,night);
  for(let i=0;i<3;i++)deck([[-11,-3],[2,-3],[2,3],[-11,3]],4+i,i===2?'#376080':ink);
  function consolePanel(){
    for(let i=0;i<4;i++)deck([[3,-4],[8,-4],[13,0],[8,4],[3,4]],5+i,i===3?gold:ink);
    deck([[3,-3],[6,-3],[8,0],[6,3],[3,3]],9,'#58c8ed');
    const [a,b]=at(4,0,10);
    box(a-3,b,6,1.6,ink);
    lamp(c,lx,ly-5,10,night*.78);
    box(lx-1.5,ly-6,3,1.5,night>.2?'#fffbd1':foam);
  }
  const front=Math.sin(angle)>0;
  if(!front)consolePanel();
  const dir=Math.abs(heading)<.55?(front?'down':'up'):(heading>0?'right':'left');
  seatedResident(c,6,riderX-x,riderY-level,t,dir);
  if(front)consolePanel();
  for(let j=0;j<12;j++){
    const drop=skiSpray(t,j);
    c.globalAlpha=1-drop.age*drop.age;
    box(drop.x-x,drop.y-level,1.4,1,j%2?'#89ece1':foam);
  }
  c.restore();
}

export function paintAngler(c:C,t:number,night:number){
  const {tipX,tipY,x,y,water,beat,nibble,reach,fishY,catchHeight}=castAt(t);
  c.save();c.translate(fishingSpot.x,fishingSpot.y);
  const {box,oval}=tools(c);
  // A low tackle lantern stays behind the seat, clear of the boardwalk.
  c.save();
  c.translate(7,-6);
  oval(0,1,2.7,.9,'#14243b77');
  box(-2,-5,4,6,ink);box(-1,-4,2,4,night>.1?'#fff5b1':gold);
  box(-2.5,-5,5,1,ink);box(-1,-6,2,1,gold);
  lamp(c,0,-2,14,night*(.78+.04*Math.sin(t*5)));
  c.restore();
  reflection(c,7,16,t,night*.7);
  if(reach>.92){
    for(let j=0;j<3;j++){
      const f=(t*1.3+j/3)%1;
      c.beginPath();c.ellipse(x,water+1,2+f*8,1+f*3,0,0,Math.PI*2);
      c.strokeStyle='rgba(169,255,255,'+(.78*(1-f))+')';c.lineWidth=.65;c.stroke();
    }
    reflection(c,x,water+2,t,night);
    wet(c,'bubbles',x,water+2,t,.24,nibble);
  }
  if(catchHeight>0){
    c.save();c.translate(x,fishY);c.rotate(Math.sin(beat*14)*.42);
    c.globalAlpha*=Math.min(1,catchHeight*4);
    oval(0,0,3,5,ink);oval(0,0,2.4,4.4,'#39cec1');
    box(-1,-3,1.2,6,foam);box(0,-3,1,1,ink);
    box(-3,4,6,2,gold);box(-3,6,2,1,gold);box(1,6,2,1,gold);
    c.restore();
  }
  // Splash starts as the released fish reaches the surface.
  if(beat>=10.45 && beat<11.85){
    const f=(beat-10.45)/1.4;
    wet(c,'bubbles',-19,water+1,f*3.6,.32,Math.sin(f*Math.PI));
    c.save();c.globalAlpha=1-f;
    c.beginPath();c.ellipse(-19,water,2+9*f,1+4*f,0,0,Math.PI*2);
    c.lineWidth=.85;c.strokeStyle=foam;c.stroke();
    if(f<.5)for(let j=-2;j<=2;j++){
      box(-19+j*(1+5*f),water-(9-Math.abs(j)*2)*Math.sin(f*Math.PI*2),1,1.5,foam);
    }
    c.restore();
  }
  oval(0,1.2,5,1.8,'#251d385e');
  box(-2.2,-2.5,5.5,3.8,ink);box(-1,-2,3.4,2.4,'#236a74');
  box(-3,-3,7,1.4,gold);
  seatedResident(c,7,0,0,t,'left');
  c.beginPath();c.moveTo(-3,-4);c.quadraticCurveTo(-13,tipY+1,tipX,tipY);
  c.strokeStyle=ink;c.lineWidth=1.6;c.stroke();
  c.beginPath();c.moveTo(tipX,tipY);
  c.quadraticCurveTo(x-3,(tipY+y)/2+4*(1-reach),x,y);
  c.strokeStyle=foam;c.lineWidth=.45;c.stroke();
  // Keep the reel on the grip as the rod rotates above the hand.
  const reelY=-4+.18*(tipY+5)+.01*(tipY+4);
  oval(-5,reelY,1.55,1.55,ink);oval(-5,reelY,.9,.9,gold);
  lamp(c,x,y-2,6,night*(.48+.38*nibble),'rose');
  oval(x,y,1.9,2.3,ink);oval(x,y,1.5,1.9,'#ff553c');
  box(x-1.4,y,2.8,1,foam);box(x-.5,y-3,1,1.8,gold);
  if(nibble>.2)for(let i=0;i<5;i++)box(x+(i-2)*2,water-nibble*(i%2?4:2),1,1,foam);
  c.restore();
}

import {paintRoomActor} from './roomImpact';
import {tools} from '../../world/render/drawingTools';
import {silhouette} from '../../art/town/silhouette';
import {seatPose,type MarinaSeat} from './marinaResidents';
import {type clubPose} from './marinaTraffic';

type C=CanvasRenderingContext2D;
type Pose=ReturnType<typeof clubPose>;

// Top-down crew share the craft's local axis. The cap peak points to the bow.
export function deckhand(c:C,x:number,y:number,seat:MarinaSeat,vest:string,active?:ReadonlySet<string>){
  const {box,oval}=tools(c);
  const {id,appearance}=seat.person;
  const look=!active||active.has(id)?appearance:undefined;
  const skin=look?.skin??'#b87450';
  oval(x+.4,y+.7,2.7,3.3,'#11293f99');
  const draw=()=>{
    box(x-2.2,y-1.6,4.4,4.2,'#192a42');
    box(x-1.9,y-.8,3.8,2.8,vest);
    box(x-.35,y,.7,2,'#673c3d');
    box(x-1.6,y+.5,3.2,.6,'#fff2bb');
    oval(x,y-1.6,2,2.1,'#192a42');
    oval(x,y-1.9,1.7,1.6,skin);
    box(x-1.5,y-3.6,3,1,look?.hair??'#3295b8');
    oval(x,y-1.4,1.55,1.2,look?.top??'#dff6ff');
  };
  if(look)paintRoomActor(c,id,x,y,true,draw,8,true);
  else draw();
}

export function rentalPair(c:C,boat:Pose,seats:MarinaSeat[],t:number,active?:ReadonlySet<string>){
  const {box,oval}=tools(c);
  for(const seat of seats){
    const {side}=seat;
    const {x,y,yaw,phase,underway,lean}=seatPose(seat,boat,t);
    c.save();c.translate(x,y);c.rotate(yaw);
    const gold=side<0;
    oval(.6,1,3.6,16,'#10365466');
    silhouette(c,'M0 -16Q6 -4 0 16Q-6 -4 0 -16Z',gold?'#ffcd54':'#f97941','#563644',.85);
    oval(0,0,2.2,6,'#fff6ce');oval(0,0,1.9,5.5,'#22364e');
    box(-.5,-13,1,5,'#fff5ce');box(-.5,8,1,4,'#ffe4b2');
    for(const v of [-9,9])box(-1.35,v,2.7,.75,'#814641');
    const skin=!active||active.has(seat.person.id)?seat.person.appearance.skin:'#b87450';
    const swing=boat.tied?0:.48*Math.sin(phase);
    const dip=Math.cos(phase);
    const reach=5.1+underway*.7;
    const inside=2.6+underway*.65;
    const gripY=-4.5;
    const stroke=side*dip;
    if(!boat.tied&&stroke>.1){
      const px=side*reach*Math.cos(swing),py=gripY+side*reach*Math.sin(swing);
      oval(px,py,1+stroke,1,'#b4ffff99');
      box(px-1,py,1.7,.7,'#efffff');
    }
    deckhand(c,0,lean,seat,gold?'#ef5343':'#ffb727',active);
    for(const d of [-1,1]){
      const hx=d*2*Math.cos(swing),hy=gripY+d*2*Math.sin(swing);
      c.beginPath();c.moveTo(d*1.9,.45);c.lineTo(d*2.35,-1);c.lineTo(hx,hy);
      c.strokeStyle='#162f47';c.lineWidth=1.15;c.stroke();
      c.strokeStyle=skin;c.lineWidth=.62;c.stroke();
    }
    c.translate(0,gripY);
    c.rotate(swing);
    box(side<0?-reach:-inside,-.32,reach+inside,.64,'#162f47');
    for(const d of [-1,1]){
      box(d*2-.5,-.6,1,1.2,skin);
      oval(d*((d===side?reach:inside)-.6),0,.87,.58,d===side?'#fdfde2':'#70dbd3');
    }
    c.restore();
  }
}

export const rescueFlash=(time:number,j:number,side:number)=>{
  const phase=(time+j*.31+(side<0?0:.7))%1.4;
  return phase<.09 || (phase>.16&&phase<.26);
};

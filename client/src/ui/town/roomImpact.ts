import {paintCharacter} from '../../art';
import {paintHit,reaction} from '../../art/town/gesture';
import {contactTime} from '../../audio/spells';
import type {Sprite} from '../../art/api';

type Point={x:number;y:number};
type Target=Point & {id:string;w:number;h:number};
type Response={id:string;fromX:number;at:number;text:string;turn:number};
const stages=new WeakMap<HTMLCanvasElement,RoomContacts>();

type StreetHit={id:string;age:number;turn:number;fromX:number;targetX:number;
  camera?:DOMMatrix;contact?:(x:number,y:number,seated:boolean,overhead:boolean)=>void;still?:boolean};
const streetHits=new WeakMap<HTMLCanvasElement,StreetHit>();

// The map already resolves the target in world coordinates. Activity painters
// work in local units. Keep the camera transform to project their contact point.
export function streetContact(c:CanvasRenderingContext2D,hit?:StreetHit){
  if(hit)streetHits.set(c.canvas,hit);
  else streetHits.delete(c.canvas);
}

// Snapshot the artwork's actual transform before applying a recoil. The logical
// floor, guest itinerary, and the next click anchor stay independent of the tilt.
export class RoomContacts {
  private people=new Map<string,Target>();
  private reply?:Response;
  private turn=0;
  constructor(stage:HTMLCanvasElement,readonly reduced:{checked:boolean}){
    stages.set(stage,this);
  }
  begin(){this.people.clear();}
  cancel(){this.reply=undefined;}
  mark(target:Target){this.people.set(target.id,target);}
  strike(origin:Point,aim:Point,now:number,magic:boolean){
    let best:Target|undefined,distance=Infinity;
    for(const t of this.people.values()){
      const dx=aim.x-t.x,dy=t.y-aim.y;
      if(Math.abs(dx)>t.w+2 || dy< -2 || dy>t.h+2 || Math.hypot(t.x-origin.x,t.y-origin.y)>48)continue;
      const d=Math.hypot(dx,dy-t.h/2);
      if(d<=distance){distance=d;best=t;}
    }
    if(!best)return;
    const turn=this.turn++;
    this.reply={id:best.id,fromX:origin.x,turn,at:now+1000*(magic?contactTime:.18),text:reaction(undefined,turn).reply};
    return best;
  }
  position(id:string){return this.people.get(id);}
  current(now:number){
    const hit=this.reply;
    if(!hit||now<hit.at||now>=hit.at+2100)return;
    const point=this.people.get(hit.id);
    if(point)return {...hit,point};
  }
}

export function paintRoomActor(c:CanvasRenderingContext2D,id:string,x:number,y:number,seated:boolean,
  paint:()=>void,height=30,overhead=false){
  const stage=stages.get(c.canvas);
  if(c.globalAlpha<.5)return paint();
  if(!stage){
    const street=streetHits.get(c.canvas);
    if(street?.id!==id)return paint();
    // Only the recipient needs a matrix read. Undo the bike, boat or court
    // transform while painting the cast, then draw the rider over it.
    if(street.camera && street.contact){
      const m=c.getTransform(),view=street.camera;
      const px=(m.a*x+m.c*y+m.e-view.e)/view.a;
      const py=(m.b*x+m.d*y+m.f-view.f)/view.d;
      c.save();
      c.setTransform(view);
      street.contact(px,py,seated,overhead);
      c.restore();
    }
    if(street.still)return paint();
    return paintHit(c,x,y,x+street.fromX-street.targetX,street.age,street.turn,seated,paint);
  }
  const m=c.getTransform();
  const px=m.a*x+m.c*y+m.e,py=m.b*x+m.d*y+m.f;
  stage.mark({id,x:px,y:py,w:11*Math.hypot(m.a,m.b),h:height*Math.hypot(m.c,m.d)});
  const now=performance.now(),hit=stage.current(now);
  if(!hit||hit.id!==id||stage.reduced.checked)return paint();
  paintHit(c,x,y,x+hit.fromX-px,(now-hit.at)/1000,hit.turn,seated,paint);
}

export function roomSprite(c:CanvasRenderingContext2D,id:string,s:Sprite,x:number,y:number,seated=false){
  paintRoomActor(c,id,x,y,seated,()=>paintCharacter(c,s,x,y),seated?26:30);
}

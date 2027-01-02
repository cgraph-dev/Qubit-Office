import { cityAppearance as appearanceFromSeed } from './cityAppearance';
import { paintCharacter, characterSprite,type Dir } from '../../art';
import type { AgentInfo } from '../../../../shared/types';
import type { VenueStyle } from '../../world/layout/venue';
import { district } from '../../world/render/districtGround';
import { vehicleRoutes } from './geography';
import { roadVehicle,type StreetVehicle } from './vehicles';

type Walker={x:number;y:number;seed:number;dir:Dir;walk:boolean;inside:string;outside:string};
type Paint=NonNullable<VenueStyle['frontage']>;
export const streets=new WeakMap<object,Paint>();

// Find the nearest stretch of the actual traffic network, once per venue.
// A north/south street is viewed from its side, like an east/west street.
function nearest(x:number,y:number){
  const c=document.createElement('canvas').getContext('2d')!;
  const route=new Path2D(vehicleRoutes.join(' '));
  c.lineWidth=5;
  for(let n=0;n<250;n+=2){
    for(const [u,v,vertical] of [[x,y+n,0],[x+n,y,1],[x-n,y,1],[x,y-n,0]]){
      if(c.isPointInStroke(route,u,v) && c.isPointInStroke(route,u+(vertical?0:4),v+(vertical?4:0))){
        return {x:u*2,y:v*2,vertical};
      }
    }
  }
  return {x:x*2,y:y*2,vertical:0};
}

export function streetWindow(lot:(site:string)=>readonly number[]){
  let vehicles:StreetVehicle[]=[],people:{p:Walker;info?:AgentInfo}[]=[],time=0;
  const centers=new Map<string,ReturnType<typeof nearest>>();
  const paint:Paint=(c,place,mid,top,h)=>{
    const [x,y]=lot(place);
    const road=district(place).road;
    let center=centers.get(place);
    if(!center){
      center=road?nearest(x/2,y/2):{x,y,vertical:0};
      centers.set(place,center);
    }
    const {x:ox,y:oy,vertical}=center;
    function project(u:number,v:number){
      const cross=vertical?ox-u:v-oy;
      const along=vertical?v-oy:u-ox;
      return {x:mid+along*1.65,cross};
    }
    function walk(front:boolean){
      for(const {p,info} of people){
        if(p.inside||p.outside)continue;
        const pos=project(p.x,p.y);
        if(Math.abs(pos.cross)>65 || (pos.cross>=0)!==front)continue;
        const py=road?(front?top+h+22:top-4):top+(front?22:14);
        const dir=vertical?({up:'left',down:'right',left:'down',right:'up'} as const)[p.dir]:p.dir;
        const s=characterSprite({appearance:appearanceFromSeed(info?.seed??p.seed,{look:info?.look,parts:info?.parts,sub:info?.kind==='sub'}),
          pose:p.walk?'walk':'stand',dir,frame:Math.floor(time*(p.walk?18:2))});
        c.fillStyle='#13203855';c.beginPath();c.ellipse(pos.x,py,8,3,0,0,Math.PI*2);c.fill();
        paintCharacter(c,s,Math.round(pos.x),py);
      }
    }
    walk(false);
    if(road)for(const v of vehicles){
      const p=project(v.x,v.y);
      if(Math.abs(p.cross)>30)continue;
      const angle=v.angle-(vertical?Math.PI/2:0);
      if(Math.abs(Math.cos(angle))<.5)continue;
      c.save();
      c.globalAlpha*=Math.min(1,(30-Math.abs(p.cross))/10);
      c.translate(p.x,top+h*(Math.cos(angle)>0?.36:.86));
      c.scale(3.2,3.2);
      roadVehicle(c,v.model,Math.cos(angle)>0?0:Math.PI,(v.distance??v.index)/2,v.braking,true,v.signal,v.bus?.seats);
      c.restore();
    }
    walk(true);
  };
  return {paint,update(cars:StreetVehicle[],walkers:typeof people,clock:number){
    vehicles=cars;people=walkers;time=clock;
  }};
}

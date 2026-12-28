import { lakeRoad } from './expansion';
import { stadiumRing } from './stadiumPlan';
import { campusParking,exitBay,type CarPark } from './parkingPlan';
import { track } from './streetTrack';
import { turnSignal,type StreetVehicle } from './vehicles';

type Point={x:number;y:number};
type Sample=Point & {angle:number};
type Leg={points:Sample[];reverse:boolean;pause:number;speed:number};
function circuit(path:string,reverse:boolean){
  const line=track(path);
  if(reverse)line.reverse();
  return line.map(({x,y,angle:a})=>{
    const angle=reverse?a+Math.PI:a;
    return {x:x-6*Math.sin(angle),y:y+6*Math.cos(angle),angle};
  });
}
function trip(lots:CarPark[],lane?:Sample[]){
  const legs:Leg[]=[];
  for(const [i,start] of lots.entries()){
    const dest=lots[(i+1)%lots.length];
    const a=exitBay(start),b=exitBay(dest),s=dest.side;
    const entry=s>0?dest.right-10:dest.left+10;
    const aisle=dest.back-s*52, radius=dest.road===272?8:14, stop=aisle-radius*s;
    const from=start.back-25*start.side;
    let points=track('M'+a+' '+from+'V'+(lane?start.road+s*20:dest.road+s*12));
    if(lane){
      const road=start.road+s*6;
      const out=a+s*14,into=entry-s*14;
      points.push(...track('M'+a+' '+(road+s*14)+'Q'+a+' '+road+' '+out+' '+road));
      const nearest=(u:number)=>lane.findIndex(p=>Math.abs(p.y-road)<.01 && Math.abs(p.x-u)<=.51);
      const first=nearest(out),last=nearest(into);
      if(first<0||last<0)throw Error('Parking approach outside street tangent');
      const drive=first<last?lane.slice(first,last):lane.slice(first).concat(lane.slice(0,last));
      legs.push({points,reverse:false,pause:0,speed:18},
        {points:drive,reverse:false,pause:0,speed:52});
      points=track('M'+into+' '+road+'Q'+entry+' '+road+' '+entry+' '+(road+s*14));
    }
    const join=lane?20:12;
    points.push(...track('M'+entry+' '+(dest.road+s*join)+'V'+stop+
      'Q'+entry+' '+aisle+' '+(entry-s*radius)+' '+aisle+'H'+(b+s*radius)+
      'Q'+b+' '+aisle+' '+b+' '+stop));
    legs.push({points,reverse:false,pause:.9,speed:18},
      {points:track('M'+b+' '+stop+'V'+(dest.back-s*25)),reverse:true,pause:14+i*4,speed:10});
  }
  return legs;
}
export function parkingTraffic(){
  const ring=campusParking.filter(l=>l.road===-648);
  const lake=campusParking.filter(l=>l.road===272);
  const routes=[2712,3772].map(x=>trip(campusParking.filter(l=>l.left===x)));
  routes.push(trip(ring,circuit(stadiumRing,true)),trip(lake,circuit(lakeRoad+'V112',false)));
  const cars=routes.map((legs,id)=>({legs,id,index:0,d:0,waiting:id*2,speed:0,total:0}));
  let time=0;
  function advance(dt:number,walkers:readonly Point[]=[]){
    while(dt>0){
      const step=Math.min(.05,dt);
      dt-=step;time+=step;
      for(const car of cars){
        if(car.waiting>0){car.waiting-=step;continue;}
        const {points,speed,reverse,pause}=car.legs[car.index];
        const at=Math.floor(car.d),ahead=points[Math.min(at+17,points.length-1)];
        const blocked=walkers.some(p=>Math.abs(p.x/2-ahead.x)<11&&Math.abs(p.y/2-ahead.y)<11);
        const limit=pause?0:18;
        car.speed=blocked?0:Math.min(speed,car.speed+step*20,Math.sqrt(limit**2+48*(points.length-car.d)));
        const move=step*car.speed;
        car.d+=move;car.total+=reverse?-move:move;
        if(car.d>=points.length){
          car.d=0;car.index=(car.index+1)%car.legs.length;
          car.waiting=pause;if(pause)car.speed=0;
        }
      }
    }
  }
  function fleet():StreetVehicle[]{
    return cars.map(({legs,index,id,d,waiting,total,speed})=>{
      const {points,reverse,pause}=legs[index],i=Math.floor(d);
      const p=points[i],q=points[i+1]??p;
      const angle=p.angle+(reverse?Math.PI:0);
      return {x:2*(p.x+(q.x-p.x)*(d-i)),y:2*(p.y+(q.y-p.y)*(d-i)),
        angle,index:90000+id,distance:total,model:[2,1,4,0][id],
        braking:waiting<=0&&(speed===0||pause>0&&points.length-d<10),
        parked:waiting>0&&!reverse,signal:reverse?0:turnSignal(angle,points[Math.min(i+22,points.length-1)].angle,time)};
    });
  }
  return {advance,fleet};
}

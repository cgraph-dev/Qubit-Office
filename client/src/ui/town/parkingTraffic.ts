import { lakeRoad } from './expansion';
import { sideApproaches, stadiumRing } from './stadiumPlan';
import { parkingSection,venueCurb,venueStops,avenueBay,terminalBay,pickupStops,ridgeParking,campusParking,exitBay,type CarPark } from './parkingPlan';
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
    const aisle=dest.road+s*parkingSection(dest).centre;
    const radius=dest.road===272?11:14,stop=aisle-radius*s;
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
// Leave the bay nose first, pause beside the passenger walk, then pull
// beyond the original stall before reversing in along the same axis.
function pickupTrip(bay:Point,stop:Point,out:string,back:string,turn:number):Leg[]{
  const start='M'+bay.x+' '+bay.y;
  return [
    {points:track(start+out),reverse:false,pause:7,speed:14},
    {points:track('M'+stop.x+' '+stop.y+back),reverse:false,pause:1,speed:14},
    {points:track('M'+bay.x+' '+turn+'V'+bay.y),reverse:true,pause:26,speed:8},
  ];
}

// The shore lane runs north. Pull alongside the free lead space, then
// reverse the departure curve to dock against the curb without teleporting.
function venueCircuit():Leg[]{
  const [studio,club]=venueStops;
  const lane=venueCurb.road+8;
  const pull=(p:Point)=>track(`M${p.x} ${p.y}C${p.x} ${p.y-18} ${lane} ${p.y-26} ${lane} ${p.y-44}`);
  const dock=(p:Point)=>[...pull(p),{x:lane,y:p.y-44,angle:-Math.PI/2}]
    .reverse().slice(0,-1).map(q=>({...q,angle:q.angle+Math.PI}));
  // Use the outer sides of the distributor, avoiding the clockwise venue
  // circuit. Two short legs end at the give-way points on North Avenue.
  return [
    {points:pull(club),reverse:false,pause:0,speed:13},
    {points:track(`M${lane} ${club.y-44}V${studio.y-44}`),reverse:false,pause:1,speed:23},
    {points:dock(studio),reverse:true,pause:16,speed:9},
    {points:pull(studio),reverse:false,pause:0,speed:13},
    {points:track(`M${lane} ${studio.y-44}V205`),reverse:false,pause:0,speed:21},
    {points:track(`M${lane} 205V182Q${lane} 154 2264 154H2040`),reverse:false,pause:0,speed:24},
    {points:track(`M2040 154H2020Q1992 154 1992 182V572Q1992 608 2028 608H2218Q${lane} 608 ${lane} 534V${club.y-44}`),reverse:false,pause:1,speed:24},
    {points:dock(club),reverse:true,pause:18,speed:9},
  ];
}

export function parkingTraffic(ridgeBusy:()=>boolean=()=>false,avenueBusy:(x:number)=>boolean=()=>false){
  const ring=campusParking.filter(l=>l.road===-648);
  const lake=campusParking.filter(l=>l.road===272);
  const routes=sideApproaches.map(({left})=>trip(campusParking.filter(l=>l.left===left)));
  routes.push(trip(ring,circuit(stadiumRing,true)),trip(lake,circuit(lakeRoad+'V112',false)));
  const [terminal,avenue]=pickupStops;
  routes.push(
    pickupTrip(terminalBay,terminal,
      'V-696C2782 -684 2790 -679 2790 -660V-600Q2790 -584 2774 -584H2668Q2652 -584 2652 -600V-636',
      'V-669Q2652 -685 2668 -685H2766Q2782 -685 2782 -669V-657',-657),
    pickupTrip(avenueBay,avenue,
      'V90Q1338 104 1324 104H1304',
      'H1282Q1268 104 1268 90V81Q1268 67 1282 67H1324Q1338 67 1338 81V84',84),
  );
  // The ridge return uses the outer (westbound) lane of the hill road.
  const ridgeRun=trip([ridgeParking],track('M500 -486H302'));
  const shore=venueCircuit();
  routes.push(ridgeRun,shore);
  const cars=routes.map((legs,id)=>({legs,id,index:0,d:0,waiting:id*2,speed:0,total:0}));
  // Compile stop zones only when the city's closure transaction changes.
  // Parking maneuvers have no alternate aisle. Hold before the barrier,
  // looking back across leg boundaries including the reverse into a bay.
  let blockedSamples=new Set<Sample>();
  function planClosures(closed:readonly Point[]){
    const next=new Set<Sample>();
    if(closed.length){
      const obstructed=(p:Point)=>closed.some(q=>(q.x-p.x)**2+(q.y-p.y)**2<16**2);
      for(const car of cars){
        const p=pose(car);
        if(obstructed({x:p.x/2,y:p.y/2}))return;
        const loop=car.legs.flatMap(leg=>leg.points);
        let lead=0;
        for(let i=loop.length+15;i>=0;i--){
          const point=loop[i%loop.length];
          if(obstructed(point))lead=17;
          if(lead>0){next.add(point);lead--;}
        }
      }
    }
    return ()=>{blockedSamples=next;};
  }
  let time=0;
  function advance(dt:number,walkers:readonly Point[]=[]){
    while(dt>0){
      const step=Math.min(.05,dt);
      dt-=step;time+=step;
      for(const car of cars){
        if(car.waiting>0){car.waiting-=step;continue;}
        const {points,speed,reverse,pause}=car.legs[car.index];
        const at=Math.floor(car.d),ahead=points[Math.min(at+17,points.length-1)];
        const here=points[at];
        const merging=car.legs===ridgeRun && car.index===0 && here.y>=-530 && here.y< -525;
        const entering=car.legs===shore && at===0 && (car.index===5 || car.index===6);
        const blocked=blockedSamples.has(here) || (entering && avenueBusy(car.index===5?venueCurb.road:2000)) || (merging && ridgeBusy()) || walkers.some(p=>
          Math.abs(p.x/2-ahead.x)<11 && Math.abs(p.y/2-ahead.y)<11);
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
  function pose({legs,index,id,d,waiting,total,speed}:typeof cars[number]):StreetVehicle{
      const {points,reverse,pause}=legs[index],i=Math.floor(d);
      const p=points[i],q=points[i+1]??p;
      const angle=p.angle+(reverse?Math.PI:0);
      return {x:2*(p.x+(q.x-p.x)*(d-i)),y:2*(p.y+(q.y-p.y)*(d-i)),
        angle,index:90000+id,distance:total,model:[2,1,4,0,1,4,4,4][id],
        braking:waiting<=0&&(speed===0||pause>0&&points.length-d<10),
        parked:waiting>0&&!reverse&&legs[(index+legs.length-1)%legs.length].reverse,signal:legs===shore && reverse?1:reverse?0:turnSignal(angle,points[Math.min(i+22,points.length-1)].angle,time)};
  }
  function fleet(){return cars.map(pose);}
  // Publish the car to the existing following-distance and crossing checks.
  function shoreCar(){
    const car=pose(cars[cars.length-1]);
    return car.parked?undefined:car;
  }
  return {advance,fleet,shoreCar,planClosures};
}

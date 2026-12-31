import { expect, it } from 'vitest';
import { cycleRoute, cyclistAt, rideSegments } from './cycling';
import { cycleSections } from './cycleways';
import { walking, directions } from './harbor';

it('connects each painted segment in both directions via walking cells', () => {
  const sections=cycleSections();
  expect(sections).toHaveLength(27);
  const tour=cycleRoute(walking,directions);
  const rides=tour.filter(p=>p.ride);
  expect(rides).toHaveLength(sections.length+2);
  const duration=tour[tour.length-1].at;
  for(let i=1;i<tour.length;i++){
    const a=tour[i-1],b=tour[i];
    const t=(a.at+b.at)/2;
    const forward=cyclistAt(tour,t),back=cyclistAt(tour,2*duration-t);
    expect(forward.x).toBeCloseTo(back.x);
    expect(forward.y).toBeCloseTo(back.y);
    expect(forward.dir).toBe(-back.dir);
    if(b.ride) {
      expect(rideSegments()).toContainEqual({x:a.x/2,y:a.y/2,u:b.x/2,v:b.y/2});
    } else {
      expect(Math.hypot(b.x-a.x,b.y-a.y)).toBeLessThanOrEqual(17);
      if(!tour[i+1]?.ride) expect(walking.walkable(b.x/8,b.y/8)).toBe(true);
    }
  }
});

it('keeps the airport approach clear of the north expressway lane between zebras', () => {
  for (let x=1712;x<=2260;x+=4) {
    expect(walking.walkable(x/4,37), String(x)).toBe([1712,1872,2020,2260].includes(x));
    expect(walking.walkable(x/4,35)).toBe(true);
    expect(walking.walkable(x/4,34)).toBe(true);
  }
});

it('routes the visitor between selected doors, with walking transfers and an unchanged walking fallback', async () => {
  const { bikeNetwork, lots } = await import('./harbor');
  for(const [from,to] of [['tower','airport'],['airport','tower'],['tower','farm'],['tower','bank']]){
    let [x,y]=lots[from];
    const [u,v]=lots[to];
    const path=directions(x,y,u,v,true);
    let riding=0;
    for(let i=0;i<path.length;i+=2){
      const a=path[i],b=path[i+1];
      expect(Math.abs(a-x)+Math.abs(b-y)).toBe(8);
      expect(walking.walkable(a/8,b/8)).toBe(true);
      const lane=bikeNetwork.lane(x,y,a,b);
      if(lane!==undefined){
        if(a===x)expect(lane).toBe(x);
        else expect(cycleSections().some(s=>s.y*2===lane && Math.min(a,x)>=2*s.left && Math.max(a,x)<=2*s.right)).toBe(true);
        riding++;
      }
      x=a;y=b;
    }
    expect([x,y]).toEqual([u,v]);
    expect(riding>0).toBe(to!=='bank');
  }
});

it('rides north and south beside the farm but walks through the orchard junction',async()=>{
  const {bikeNetwork}=await import('./harbor');
  const {farmSections}=await import('./reservePlan');
  for(const {x,top,bottom} of farmSections){
    for(let y=top;y<bottom;y+=4){
      expect(bikeNetwork.lane(x*2,y*2,x*2,y*2+8)).toBe(x*2);
      expect(bikeNetwork.lane(x*2,y*2+8,x*2,y*2)).toBe(x*2);
      expect(bikeNetwork.lane(x*2,y*2+3,x*2,y*2+8)).toBe(x*2);
      expect(bikeNetwork.lane(1736,y*2,1736,y*2+8)).toBeUndefined();
    }
  }
  for(let y=1072;y<1104;y+=4){
    expect(walking.walkable(211,y/4)).toBe(true);
    expect(bikeNetwork.lane(1688,y*2,1688,y*2+8)).toBeUndefined();
  }
  const route=directions(1736,1672,1736,2336,true);
  expect(route.slice(-2)).toEqual([1736,2336]);
  expect(route.some((x,i)=>i%2===0&&x===1688&&route[i+1]===1912)).toBe(true);
});

it('projects both tire contacts and the tracked saddle on the same axis in four directions',async()=>{
  const {bikePose}=await import('./bicycleArt');
  const {cyclistFeet}=await import('./cycling');
  const {groundPitch}=await import('../../art/town/projection');
  for(const vertical of [false,true])for(const dir of [-1,1])for(const ride of [true,false]){
    const p={x:125,y:188,rider:2,vertical,dir,ride,pedal:1};
    const {front,rear,seat}=bikePose(p);
    expect(front.x-rear.x).toBeCloseTo(vertical?0:18*dir);
    expect((front.y-rear.y)/groundPitch).toBeCloseTo(vertical?18*dir:0);
    const target=cyclistFeet(p);
    expect(target.x-p.x).toBeCloseTo(seat.x);
    expect((target.y-p.y)*groundPitch).toBeCloseTo(seat.y);
    if(ride && vertical)expect(seat.x).toBeCloseTo(0);
    if(!ride)expect(seat.y).toBe(0);
  }
});

it('charges ride and walk time separately on either side of a dismount, including slow frames',async()=>{
  const {advanceBikeTrip,travelDistance}=await import('./yielding');
  const lane=(x:number,y:number,u:number)=>u<=16?0:undefined;
  for(const fps of [4,20,60,120]){
    const p={x:0,y:0,route:[8,0,16,0,24,0,32,0,40,0]};
    for(let i=0;i<fps/4;i++)advanceBikeTrip(p,1/fps,lane);
    expect(p.x).toBeCloseTo(30);
    expect(travelDistance(p)).toBeCloseTo(30);
    advanceBikeTrip(p,0,lane);
    expect(travelDistance(p)).toBeCloseTo(30);
  }
});

it('stops at a newly held edge without spending leftover riding time',async()=>{
  const {advanceBikeTrip,travelDistance}=await import('./yielding');
  const p={x:0,y:0,route:[0,8,0,16,0,24,0,32]};
  expect(advanceBikeTrip(p,.25,()=>0,q=>q.route[1]===16)).toBe('down');
  expect(p.y).toBe(8);
  expect(travelDistance(p)).toBe(8);
  expect(p.route).toEqual([0,16,0,24,0,32]);
});

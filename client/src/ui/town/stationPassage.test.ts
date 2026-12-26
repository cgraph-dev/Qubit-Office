import { expect, it } from 'vitest';
import { directions, streetFleet, walking } from './harbor';
import { advanceWalker, queueWalkers, stationPassingOffset, traffic } from './yielding';
import { trainAt, stationWarning } from './railSchedule';
import { serviceTraffic } from './dispatch';

it('reserves the entire T1 crossing before leaving either kerb',()=>{
  const lane=Array.from({length:400},(_,x)=>({x,y:328}));
  const signal=traffic([lane],[1],[]);
  const north={x:216,y:584,route:[216,592]};
  const south={x:216,y:688,route:[216,680]};
  const onDeck={x:216,y:616,route:[216,624]};
  signal.fleets[0][0].position=104;
  const waiting=signal.advance(0,[north,south,onDeck],[],undefined,false,false);
  expect([...waiting]).toEqual([north,south]);
  signal.fleets[0][0].position=24;
  const bus=(t:number)=>t>=2.75?[{x:216,y:656}]:[];
  expect(signal.advance(0,[north],[],bus,false,false).has(north)).toBe(true);
  expect(signal.advance(0,[north,south],[],undefined,false,false).size).toBe(0);
});

it.each([1/24,.25])('clears two opposing queues with traffic at dt %s',dt=>{
  const {vehicles}=streetFleet();
  const people=Array.from({length:16},(_,i)=>{
    const y=i%2?584:688;
    return {x:216,y,route:directions(216,y,216,1272-y)};
  });
  expect(people.every(p=>p.route.length===26)).toBe(true);
  for(let frame=1;frame<=72/dt;frame++){
    const t=frame*dt;
    const waiting=vehicles.advance(dt,people,[],undefined,false,stationWarning(t));
    const queued=queueWalkers(people);
    const hold=serviceTraffic(t,null);
    const train=trainAt(0,t);
    for(const p of people){
      if(!p.route.length)continue;
      const before=p.y;
      if(!waiting.has(p)&&!queued.has(p)&&!hold(p))advanceWalker(p,dt,false,hold);
      if(before>584 && before<688)expect(p.y).not.toBe(before);
      const lead=train.dir*(98-train.index);
      if(lead>=-57 && lead<=23)expect(Math.abs(p.y-616)).toBeGreaterThan(12);
    }
    if(people.every(p=>!p.route.length))break;
  }
  expect(people.map(p=>p.y)).toEqual(people.map((_,i)=>i%2?688:584));
});

it('links the station, terrace, florist and harbor without crossing café furniture',()=>{
  for(const [x,y] of [[64,400],[120,416],[236,400],[148,648]]){
    const path=directions(216,584,x*2,y*2);
    expect(path.slice(-2)).toEqual([x*2,y*2]);
    for(let i=0;i<path.length;i+=2){
      const u=path[i]/2,v=path[i+1]/2;
      expect(walking.walkable(u/4,v/4)).toBe(true);
      expect(v>=412 && v<=428 && (Math.abs(u-91)<18 || Math.abs(u-149)<18)).toBe(false);
    }
  }
});

it('separates opposing sprites on the deck and merges them at the kerbs',()=>{
  const offset=(y:number,step:number)=>stationPassingOffset({x:216,y,route:[216,y+step]});
  expect(offset(616,8)).toBe(-7);
  expect(offset(616,-8)).toBe(7);
  expect(offset(584,8)).toBe(0);
  expect(offset(688,-8)).toBe(0);
  expect(offset(591,8)).toBe(-3.5);
});

import { venueCurb } from './parkingPlan';
import { scheduledTraffic } from './transit';
import { reserveDeparture, journeyPhase, type Journey } from './journeys';
import { expect, it } from 'vitest';
import { directions, streetFleet, walking } from './harbor';
import { advanceWalker, queueWalkers, crossingDepth, crossingOffset, zebras, traffic } from './yielding';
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
  const offset=(y:number,step:number)=>crossingOffset({x:216,y,route:[216,y+step]});
  expect(offset(616,8)).toBe(-7);
  expect(offset(616,-8)).toBe(7);
  expect(offset(584,8)).toBe(0);
  expect(offset(688,-8)).toBe(0);
  expect(offset(591,8)).toBe(-3.5);
});

it('protects the crossing during scheduled station boarding and clears the queues',()=>{
  const rides=scheduledTraffic();
  for(let i=0;i<5;i++){
    const trip:Journey={line:0,from:0,to:1,service:'bus',destination:'depot'};
    reserveDeparture(trip,0,rides.passengers.values());
    rides.passengers.set(String(i),trip);
  }
  const first=rides.passengers.get('0')!;
  expect(rides.passengers.get('4')!.departure).toBeGreaterThan(first.departure!);
  const {vehicles}=streetFleet();
  const people=Array.from({length:16},(_,i)=>{
    const y=i%2?584:688;
    return {x:216,y,route:directions(216,y,216,1272-y)};
  });
  let boarding=false,full=false;
  for(let frame=-48;frame<24*72;frame++){
    const t=first.departure!+frame/24;
    const fleet=rides.fleet(t);
    boarding ||= journeyPhase(first,t)==='boarding';
    full ||= fleet[first.vehicle!].bus?.seats===15;
    const waiting=vehicles.advance(1/24,people,fleet,s=>rides.forecast(t+s),false,stationWarning(t));
    const queued=queueWalkers(people),hold=serviceTraffic(t,null);
    for(const p of people){
      if(!p.route.length)continue;
      if(!waiting.has(p)&&!queued.has(p)&&!hold(p))advanceWalker(p,1/24,false,hold);
      if(Math.abs(p.y-656)<22)
        expect(fleet.some(v=>Math.abs(v.y-656)<22 && Math.abs(v.x-p.x)<30)).toBe(false);
    }
    if(full && people.every(p=>!p.route.length))break;
  }
  expect(boarding && full).toBe(true);
  expect(people.every(p=>!p.route.length)).toBe(true);
});

it.each([1/24,.25])('clears the opposing lane during T1 door transfers at dt %s',dt=>{
  const {vehicles}=streetFleet(), rides=scheduledTraffic();
  let stops=0, passing=0, stopped=false;
  for(let frame=0;frame*dt<110;frame++){
    const t=frame*dt;
    const fleet=rides.fleet(t);
    vehicles.advance(dt,[],fleet,s=>rides.forecast(t+s));
    const dwell=fleet.some(v=>v.bus?.stop==='station' && Math.abs(v.x-320)<2 && v.braking);
    if(dwell&&!stopped)stops++;
    stopped=dwell;
    for(const car of vehicles.fleets[0]){
      const {x,y}=car.lane.points[Math.floor(car.position)];
      if(y<330 || y>342 || x<125 || x>193)continue;
      if(dwell)throw Error('opposing vehicle at '+x+','+y+' during T1 call at '+t);
      passing++;
    }
  }
  expect(stops).toBeGreaterThanOrEqual(4);
  expect(passing).toBeGreaterThan(0);
});

it('separates opposing eastern pedestrians and merges before the curb turns',()=>{
  const north = {x:4064,y:736,route:[4064,728,4064,720]};
  const south = {x:4064,y:736,route:[4064,744,4064,752]};
  expect(crossingOffset(north)-crossingOffset(south)).toBe(18);
  expect(queueWalkers([north,south]).size).toBe(0);
  expect(crossingOffset({...north,y:688})).toBe(0);
  expect(crossingOffset({...south,y:784})).toBe(0);
  expect(crossingOffset({...north,route:[4056,736]})).toBe(0);
  expect(crossingOffset({...north,route:[]})).toBe(0);
  expect([...queueWalkers([north,{...north}])]).toHaveLength(1);
});

it('keeps opposing feet on separate sides of every east-west crossing and merges at the curb', () => {
  const sites=zebras.filter(z=>z.verticalRoad);
  const city=sites.filter(z=>z.y>=0);
  expect(city).toHaveLength(27);
  expect(city.filter(z=>z.x===venueCurb.road&&z.y===venueCurb.north)).toHaveLength(1);
  expect(sites.filter(z=>z.y<0)).toHaveLength(8);
  for(const z of sites){
    const x=z.x*2,y=z.y*2;
    for(const dir of [-1,1]){
      const at=(d:number)=>({x:x+d,y,route:[x+d+dir*8,y]});
      expect(crossingDepth(at(0))).toBe(y+dir*10);
      expect(crossingOffset(at(0))).toBe(0);
      for(const side of [-1,1]){
        expect(crossingDepth(at(side*(2*z.reach+4)))).toBe(y+dir*5);
        expect(crossingDepth(at(side*(2*z.reach+12)))).toBe(y);
      }
    }
    expect(crossingDepth({x,y,route:[]})).toBe(y);
    expect(crossingDepth({x,y,route:[x,y+8]})).toBe(y);
  }
});

import { expect,it } from 'vitest';
import { changeClosure,streetRoute,reroute,roadAt } from './diversions';
import { streetFleet } from './harbor';
import { scheduledTraffic } from './transit';
import { cargoControl,serviceGate,servicePeriod,dispatchAt,fireControl } from './dispatch';
import { lines,timetable } from './journeys';

it.each([[534,578],[798,365],[2800,246],[3712,246],[1808,255],[2148,481]])('finds a road-only bypass for %i,%i',(x,y)=>{
  const path=streetRoute({x,y:y-26},{x,y:y+26},[{x,y}])!;
  expect(path.length).toBeGreaterThan(52);
  expect(path.every(p=>Math.hypot(p.x-x,p.y-y)>=18)).toBe(true);
  expect(path.every((p,i)=>!i||Math.hypot(p.x-path[i-1].x,p.y-path[i-1].y)<1.5)).toBe(true);
});

it('can close and reopen streets in different districts without changing original lanes',()=>{
  const {vehicles}=streetFleet(),rides=scheduledTraffic();
  const closed=[{x:3712,y:246},{x:2148,y:481}];
  const apply=vehicles.planClosures(closed)!,service=rides.planClosures(closed)!;
  apply();service();
  const original=timetable(lines.length-1).lane;
  const path=reroute(original,closed,timetable(lines.length-1).calls.map(c=>c.at))!;
  expect(path).not.toBe(original);
  expect(path.every(p=>Math.hypot(p.x-3712,p.y-246)>10)).toBe(true);
  for(const stop of timetable(lines.length-1).calls)expect(path[stop.at]).toBe(original[stop.at]);
  for(let t=0;t<270;t++){
    rides.divert(t,false);
    if(t>120)expect(rides.fleet(t).every(p=>Math.hypot(p.x/2-3712,p.y/2-246)>10)).toBe(true);
  }
  vehicles.planClosures([])!();rides.planClosures([])!();
  expect(reroute(original,[])).toBe(original);
  expect(roadAt({x:3200,y:1000})).toBeUndefined();
});

it('refuses to strand a boarding platform',()=>{
  const {lane,calls}=timetable(1);
  expect(scheduledTraffic().planClosures([lane[calls[0].at]])).toBeUndefined();
});

it('sends an engine to the hydrant around a closed waterfront block',()=>{
  const control=fireControl(()=>1);
  control.planClosures([{x:1120,y:605}])!();
  control.report('hydrant');
  const run=control.advance(0,[],[]);
  expect(run?.alternate).toBeDefined();
  const samples=Array.from({length:3000},(_,i)=>dispatchAt('fire',i/60,run));
  expect(samples.some(p=>p.x===1078&&p.y===605)).toBe(true);
  expect(samples.every(p=>Math.hypot(p.x-1120,p.y-605)>10)).toBe(true);
});

it('drains traffic through a west-side closure and rejoins the original lane without jumping',()=>{
  const {vehicles,paths}=streetFleet();
  const cars=vehicles.fleets[0];
  const pose=(car:typeof cars[number])=>car.lane.points[Math.floor(car.position)];
  let previous=cars.map(pose),jump=0,clearance=Infinity;
  vehicles.planClosures([{x:312,y:400}])!();
  for(let i=0;i<6400;i++){
    if(i===3400)vehicles.planClosures([])!();
    vehicles.advance(.05,[]);
    const next=cars.map(pose);
    next.forEach((p,j)=>{
      jump=Math.max(jump,Math.hypot(previous[j].x-p.x,previous[j].y-p.y));
      if(i>2400&&i<3400)clearance=Math.min(clearance,Math.hypot(p.x-312,p.y-400));
    });
    previous=next;
  }
  expect(jump).toBeLessThan(12);
  expect(clearance).toBeGreaterThan(10);
  expect(cars.every(car=>car.lane.points===paths[0])).toBe(true);
});

it('holds a cargo diversion until the truck parks, then clears the closed lane in both directions',()=>{
  const controller=cargoControl();
  controller.advance(0);
  expect(controller.toggle({x:241,y:636},3)).toBe(true);
  expect(controller.pending).toBe(true);
  expect(controller.advance(6)).toBe(false);
  const t=servicePeriod.depot;
  expect(controller.advance(t)).toBe(true);
  expect(controller.pending).toBe(false);
  let min=Infinity;
  for(let frame=0;frame<t*60;frame++){
    const now=t+frame/60;
    const p=dispatchAt('depot',now,null,controller.advance(now));
    min=Math.min(min,Math.hypot(p.x-241,p.y-636));
    if(p.progress===1)expect([p.x,p.y]).toEqual([275,654]);
    if(Math.hypot(p.x-275,p.y-643)<19)expect(serviceGate('depot',now,null,true).open).toBe(1);
  }
  expect(min).toBeGreaterThan(12);
  controller.toggle({x:241,y:636},2*t);
  expect(controller.advance(2*t)).toBe(false);
});

it.each([[1670,368],[910,618]])('keeps boarding open and places a nearby barrier at %i,%i',(x,y)=>{
  const plans=[scheduledTraffic().planClosures,fireControl().planClosures,streetFleet().vehicles.planClosures];
  const next=changeClosure([],{x,y},plans);
  expect(next.length).toBe(1);
  expect(Math.hypot(next[0].x-x,next[0].y-y)).toBeLessThanOrEqual(56);
  expect(changeClosure(next,next[0],plans)).toEqual([]);
});
it('keeps the cargo apron inside the atomic closure transaction',()=>{
  const cargo=cargoControl();
  expect(cargo.planClosures([{x:240,y:640}])).toBeUndefined();
  expect(cargo.planClosures([{x:420,y:640}])).toEqual(expect.any(Function));
});
it('does not publish a partial diversion if no legal fallback exists',()=>{
  let changed=false;
  const before=[{x:3712,y:246}];
  expect(changeClosure(before,{x:534,y:578},[()=>()=>{changed=true;},()=>undefined])).toBe(before);
  expect(changed).toBe(false);
});

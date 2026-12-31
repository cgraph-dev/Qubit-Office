import { parkedFleet } from './parkedFleet';
import { parkingRows } from './expansion';
import { parkingSection } from './parkingPlan';
import { fairAccess } from './hillPlan';
import { lightSites } from './nightNetwork';
import { expect,it } from 'vitest';
import { venueStops,carParks,nearParking,terminalBay,avenueBay,pickupStops,pickupWalks } from './parkingPlan';
import { directions,walking } from './harbor';

it('connects each parking walk to the fairground and keeps cars off the walk grid',()=>{
  expect(carParks).toHaveLength(10);
  for(const {left,right,road,side,back,route} of carParks){
    const end=route.slice(-2).map(p=>p*2);
    expect(directions(2*fairAccess[2],2*fairAccess[3],end[0],end[1]).slice(-2)).toEqual(end);
    for(let x=left+8;x<right;x+=20){
      expect(walking.walkable(x/4,back/4)).toBe(true);
      for(let d=12;d<=36;d+=4){
        const y=back-side*d;
        expect(walking.walkable(x/4,y/4),[x,y].join(',')).toBe(false);
        expect(nearParking(x,y,10,20)).toBe(true);
      }
    }
  }
});

it('keeps light poles and their lanterns clear of parking bays and entrances',()=>{
  const conflicts=lightSites().filter(({x,y,path})=>nearParking(x,y,8,path?11:17));
  expect(conflicts).toEqual([]);
});

import { terminalHead,terminalParkingWalk,avenueParkingWalk,terminalRows,avenueRows,exitBay } from './parkingPlan';
import { parkingTraffic } from './parkingTraffic';

it('connects both new courts to the main walking grid and keeps parked rows clear',()=>{
  for(const line of [terminalParkingWalk,avenueParkingWalk,...pickupWalks]){
    for(let i=0;i<line.length;i+=2){
      const x=line[i]*2,y=line[i+1]*2;
      expect(directions(2*fairAccess[2],2*fairAccess[3],x,y).slice(-2)).toEqual([x,y]);
    }
  }
  for(const {x,y,n,side} of [...terminalRows,...avenueRows]){
    for(let i=0;i<n;i++)
      expect(walking.walkable(Math.round((x+10+i*20)/4),Math.round((y+side*18)/4))).toBe(false);
  }
});

it('drives continuous parking circuits and docks at all fourteen assigned bays',()=>{
  const sim=parkingTraffic(),stops=new Set<string>();
  let previous=sim.fleet(),jump=0;
  for(let i=0;i<9000;i++){
    sim.advance(1/30);
    const fleet=sim.fleet();
    for(const [j,p] of fleet.entries()){
      jump=Math.max(jump,Math.hypot(p.x-previous[j].x,p.y-previous[j].y));
      if(p.parked)stops.add([p.x/2,p.y/2].join(','));
    }
    previous=fleet;
  }
  expect(jump).toBeLessThan(8);
  expect(stops).toEqual(new Set([
    ...carParks.map(l=>[exitBay(l),l.back-l.side*25].join(',')),
    ...[terminalBay,avenueBay,...venueStops].map(p=>[p.x,p.y].join(',')),
  ]));
});

it('waits for a pedestrian in the parking exit then resumes',()=>{
  const sim=parkingTraffic(),car=sim.fleet()[0];
  sim.advance(2,[{x:car.x,y:car.y+34}]);
  expect(sim.fleet()[0].y).toBe(car.y);
  sim.advance(1);
  expect(sim.fleet()[0].y).toBeGreaterThan(car.y);
});

it('keeps terminal bays inside both kerbs with room for a through aisle',()=>{
  const [x,,width]=terminalHead;
  const [north,south]=terminalRows;
  for(const row of [north,south]){
    expect(row.x).toBeGreaterThanOrEqual(x+4);
    expect(row.x+20*row.n).toBeLessThanOrEqual(x+width-4);
  }
  expect(south.y-north.y-2*33).toBeGreaterThanOrEqual(24);
});

it('holds at both pickup kerbs and returns to the same reserved space',()=>{
  const sim=parkingTraffic(),seconds=[0,0];
  const returned=new Set<number>();
  for(let frame=0;frame<75*30&&returned.size<2;frame++){
    sim.advance(1/30);
    const fleet=sim.fleet();
    pickupStops.forEach(({x,y},i)=>{
      const car=fleet[4+i];
      if(returned.has(i))return;
      if(seconds[i]>0 && car.parked){
        const bay=i===0?terminalBay:avenueBay;
        expect([car.x,car.y]).toEqual([2*bay.x,2*bay.y]);
        returned.add(i);
      }
      if(car.x===2*x&&car.y===2*y&&!car.parked)seconds[i]+=1/30;
    });
  }
  for(const time of seconds)expect(time).toBeCloseTo(7,0);
  expect(returned.size).toBe(2);
});

it('does not pull across the ridge walk until approaching traffic clears',()=>{
  let busy=true;
  const sim=parkingTraffic(()=>busy);
  sim.advance(24);
  const car=sim.fleet()[6];
  expect(car.y/2).toBeLessThan(-525);
  expect(car.braking).toBe(true);
  busy=false;
  sim.advance(6);
  expect(sim.fleet()[6].x).toBeLessThan(car.x-40);
});

it('links the venue lay-bys to both crossings without routing through parked vehicles',async()=>{
  const {venueCurb,venueParking}=await import('./parkingPlan');
  const {fleetDimensions}=await import('../../art/town/cityScale');
  const {walk,edge,outer,north,south,turn,returnWalk}=venueCurb;
  expect(venueParking.flatMap(l=>l.stalls)).toHaveLength(5);
  for(let y=turn;y<=south;y+=4){
    expect(walking.walkable(walk/4,y/4),String(y)).toBe(true);
    if(y<=north)expect(walking.walkable(returnWalk/4,y/4),String(y)).toBe(true);
  }
  for(const y of [north,south]){
    for(let x=2260;x<=walk;x+=4)expect(walking.walkable(x/4,y/4),[x,y].join(',')).toBe(true);
    const target=[walk*2,y*2] as const;
    expect(directions(4520,2*y,...target).slice(-2)).toEqual(target);
  }
  for(const {stalls} of venueParking)for(const {x,y,model} of stalls){
    const {length,width}=fleetDimensions(model<0?1:model);
    expect(length).toBeLessThan(32);
    expect(x-width/2).toBeGreaterThan(edge);
    expect(x+width/2).toBeLessThan(outer);
    for(let u=edge;u<=outer;u+=4)for(let v=y-16;v<=y+16;v+=4)
      expect(walking.walkable(u/4,v/4),[u,v].join(',')).toBe(false);
  }
});

it('waits for the studio zebra and avenue, then returns to the club',()=>{
  let busy=true;
  const sim=parkingTraffic(undefined,()=>busy);
  const car=()=>sim.fleet()[7];
  const [studio,club]=venueStops;
  expect(sim.shoreCar()).toBeUndefined();
  sim.advance(30,[{x:2292*2,y:336*2}]);
  expect(car().braking).toBe(true);
  expect(car().y/2).toBeGreaterThan(350);
  expect(car().y/2).toBeLessThan(370);
  sim.advance(13);
  expect([car().x,car().y,car().parked]).toEqual([studio.x*2,studio.y*2,true]);
  sim.advance(35);
  expect(car().braking).toBe(true);
  expect(car().y/2).toBe(205);
  busy=false;
  let docked=false;
  for(let i=0;i<75*30;i++){
    sim.advance(1/30);
    const p=car();
    if(p.parked && p.y===club.y*2){
      expect(p.x).toBe(club.x*2);
      docked=true;
      break;
    }
  }
  expect(docked).toBe(true);
});

it('holds the venue car for concurrent barriers, crosswalk users and avenue traffic',()=>{
  let busy=true;
  const sim=parkingTraffic(undefined,()=>busy);
  const car=()=>sim.fleet()[7];
  const north={x:2292,y:336},avenue={x:2180,y:165};
  const walker={x:north.x*2,y:north.y*2};
  expect(sim.planClosures([{x:car().x/2,y:car().y/2}])).toBeUndefined();
  sim.planClosures([north,avenue])!();
  sim.advance(45,[walker]);
  const stop=car().y;
  expect(stop/2).toBeGreaterThan(360);
  expect(car().braking).toBe(true);
  const reopen=sim.planClosures([avenue])!;
  sim.advance(5);
  expect(car().y).toBe(stop);
  reopen();
  sim.advance(4,[walker]);
  expect(car().y).toBeLessThan(stop);
  expect(car().y/2).toBeGreaterThan(350);
  sim.advance(45);
  expect(car().y/2).toBe(205);
  busy=false;
  sim.advance(20);
  expect(car().braking).toBe(true);
  expect(car().x/2).toBeGreaterThan(2200);
  expect(car().y/2).toBe(154);
  sim.planClosures([])!();
  sim.advance(61);
  expect(car().parked).toBe(true);
  expect(car().y).toBe(venueStops[1].y*2);
});

it('holds every parking circuit at concurrent closures and releases the fleet in stages',()=>{
  // Select barriers on actual driven paths, clear of the starting bays.
  const baseline=parkingTraffic(),starts=baseline.fleet();
  const barriers=new Map<number,{x:number;y:number}>();
  for(let frame=0;frame<900 && barriers.size<starts.length;frame++){
    baseline.advance(.05);
    for(const [i,p] of baseline.fleet().entries()){
      if(barriers.has(i) || starts.some(s=>Math.hypot(s.x-p.x,s.y-p.y)<110))continue;
      if([...barriers.values()].some(b=>Math.hypot(b.x-p.x/2,b.y-p.y/2)<40))continue;
      barriers.set(i,{x:p.x/2,y:p.y/2});
    }
  }
  expect(barriers.size).toBe(8);
  const sim=parkingTraffic();
  const blocks=starts.map((_,i)=>barriers.get(i)!);
  sim.planClosures(blocks)!();
  let clearance=Infinity;
  for(let frame=0;frame<1000;frame++){
    sim.advance(.05);
    for(const p of sim.fleet())for(const b of blocks)
      clearance=Math.min(clearance,Math.hypot(p.x/2-b.x,p.y/2-b.y));
  }
  expect(clearance).toBeGreaterThan(16);
  const held=sim.fleet();
  expect(held.every(p=>p.braking && !p.parked)).toBe(true);
  sim.planClosures(blocks.slice(4))!();
  sim.advance(1);
  for(const [i,p] of sim.fleet().entries()){
    const moved=Math.hypot(held[i].x-p.x,held[i].y-p.y);
    if(i<4)expect(moved).toBeGreaterThan(1);
    else expect(moved).toBe(0);
  }
  sim.planClosures([])!();
  sim.advance(1);
  for(const [i,p] of sim.fleet().entries())
    expect(Math.hypot(held[i].x-p.x,held[i].y-p.y)).toBeGreaterThan(1);
});

it('separates the lakeside driveway stripes from moving cars in the aisle',async()=>{
  const {parkingSection}=await import('./parkingPlan');
  const lots=carParks.filter(p=>p.road===272);
  expect(lots).toHaveLength(3);
  const seen=new Set<number>(),traffic=parkingTraffic();
  for(let i=0;i<9000;i++){
    traffic.advance(1/30);
    for(const {x,y} of traffic.fleet()){
      const lot=lots.find(p=>x/2>p.left+25 && x/2<p.right-25 && y/2>p.road+16 && y/2<p.road+40);
      if(!lot)continue;
      const {centre,lip,stalls}=parkingSection(lot);
      expect(lip-16).toBeGreaterThanOrEqual(7);
      expect(Math.min(centre-lip,stalls-centre)).toBeGreaterThanOrEqual(8);
      expect(y/2-lot.road).toBeCloseTo(centre);
      seen.add(lot.left);
    }
  }
  expect(seen.size).toBe(lots.length);
});

it('connects each terrace bench to both lake crossings with lamps off the aisle',async()=>{
  const {seaTerrace,lakeCrossings}=await import('./stadiumPlan');
  const {benches}=await import('./harbor');
  const sites=lightSites();
  for(const [x,y] of seaTerrace.seats){
    expect(benches).toContainEqual([x*2,y*2]);
    for(const gate of lakeCrossings)
      expect(directions(gate*2,704,x*2,y*2).slice(-2)).toEqual([x*2,y*2]);
  }
  for(const [x,y] of seaTerrace.lights){
    expect(sites.some(p=>p.x===x && p.y===y)).toBe(true);
    for(const [seat] of seaTerrace.seats)expect(Math.abs(x-seat)).toBeGreaterThan(30);
  }
  for(let x=seaTerrace.west;x<=seaTerrace.east;x+=4)
    expect(walking.walkable(x/4,seaTerrace.level/4)).toBe(true);
});

it('lights both verges without putting a pole on a lake crossing approach',async()=>{
  const {lakeCrossings}=await import('./stadiumPlan');
  const sites=lightSites();
  for(const gate of lakeCrossings){
    const nearby=sites.filter(p=>Math.abs(p.x-gate)<24 && p.y>=168 && p.y<=352);
    expect(nearby.every(p=>Math.abs(p.x-gate)>=18)).toBe(true);
    for(const y of [238,324])expect(nearby.some(p=>p.y===y),[gate,y].join()).toBe(true);
  }
});

it('links the terminal to both ring crossings across the four marked drives',()=>{
  for(let y=-748;y<=-668;y+=4)expect(walking.walkable(3288/4,y/4)).toBe(true);
  for(let x=3144;x<=3424;x+=4)expect(walking.walkable(x/4,-668/4)).toBe(true);
  for(const x of [3144,3424]){
    const path=directions(3284*2,-840*2,x*2,-608*2);
    expect(path.slice(-2)).toEqual([x*2,-608*2]);
  }
});

it('offers both seats in every arrivals bay from all three airport crossings',async()=>{
  const {arrivalSeats}=await import('./stadiumPlan');
  const {terminalCrossings}=await import('./terminalPlan');
  const {benches}=await import('./harbor');
  const {seatApproach}=await import('./map');
  expect(arrivalSeats).toHaveLength(4);
  for(const [x,y] of arrivalSeats){
    const bench=benches.find(([a,b])=>a===2*x&&b===2*y)!;
    expect(bench).toBeDefined();
    for(const side of [-1,1] as const){
      const target=seatApproach({bench,side},walking);
      expect(target).toEqual([x*2+8*side,y*2]);
      for(const gate of terminalCrossings)
        expect(directions(2*gate,-832*2,...target).slice(-2)).toEqual(target);
    }
  }
});

it('links all four side courts directly to the concourse on marked crossings',async()=>{
  const {sideCrossings,stadiumCentre}=await import('./stadiumPlan');
  const {campusZebras}=await import('./campusMarkings');
  const sites=lightSites();
  const courts=carParks.filter(p=>p.road===stadiumCentre.y);
  expect(courts).toHaveLength(4);
  for(const court of courts){
    const [,back,walk]=court.route;
    const crossing=sideCrossings.find(p=>p.link[0]===walk && Math.sign(p.y-court.road)===court.side)!;
    expect(campusZebras).toContainEqual(crossing);
    const {y,link:[,,inner]}=crossing;
    const path=directions(walk*2,back*2,inner*2,y*2);
    expect(path.slice(-2)).toEqual([inner*2,y*2]);
    for(let i=0;i<path.length;i+=2)expect(path[i]===walk*2||path[i+1]===y*2).toBe(true);
    for(let x=Math.min(walk,inner);x<=Math.max(walk,inner);x+=4)
      expect(walking.walkable(x/4,y/4)).toBe(true);
    expect(sites.filter(p=>p.x>=Math.min(walk,inner)-4 && p.x<=Math.max(walk,inner)+4 &&
      p.y>=y-7 && p.y-(p.path?11:17)<=y+7)).toEqual([]);
  }
});

it('stops ring traffic before each new zebra and restarts when pedestrians leave',async()=>{
  const {sideCrossings}=await import('./stadiumPlan');
  for(const {x,y} of sideCrossings){
    const sim=parkingTraffic();
    const walker={x:x*2,y:y*2};
    let stopped=false;
    for(let i=0;i<1800;i++){
      sim.advance(.1,[walker]);
      const car=sim.fleet()[2];
      if(!car.braking||Math.abs(car.x-walker.x)>20||Math.abs(car.y-walker.y)>60)continue;
      expect(Math.abs(car.y-walker.y)).toBeGreaterThan(32);
      sim.advance(1,[walker]);
      expect(sim.fleet()[2].y).toBe(car.y);
      sim.advance(1);
      expect(sim.fleet()[2].y).not.toBe(car.y);
      stopped=true;
      break;
    }
    expect(stopped,[x,y].join(',')).toBe(true);
  }
});

it('continues the bridge directly to the terrace and links the full parking frontage',async()=>{
  const {lakeAxis,lakeFrontage,lakeGate,seaTerrace,lakeZebras}=await import('./stadiumPlan');
  const {campusZebras}=await import('./campusMarkings');
  for(const x of lakeZebras)expect(campusZebras).toContainEqual({x,y:272,vertical:false});
  for(let y=seaTerrace.level;y<=lakeGate;y+=4)
    expect(walking.walkable(lakeAxis/4,y/4),String(y)).toBe(true);
  for(let x=lakeFrontage[0];x<=lakeFrontage[4];x+=4)
    expect(walking.walkable(x/4,292/4),String(x)).toBe(true);
  const path=directions(2*lakeAxis,1104,2*lakeAxis,2*seaTerrace.level);
  expect(path.slice(-2)).toEqual([lakeAxis*2,seaTerrace.level*2]);
  expect(path.every((v,i)=>i%2===1||v===2*lakeAxis)).toBe(true);
  expect(lightSites().filter(p=>Math.abs(p.x-lakeAxis)<18 && p.y>=168 && p.y<=352)).toEqual([]);
});

it('routes from all three parking courts to both sides of each shore bench',async()=>{
  const {shoreSeats}=await import('./stadiumPlan');
  const {benches}=await import('./harbor');
  const {seatApproach}=await import('./map');
  expect(shoreSeats).toHaveLength(2);
  for(const [x,y] of shoreSeats){
    const bench=benches.find(([a,b])=>a===2*x&&b===2*y)!;
    expect(bench).toBeDefined();
    for(const side of [-1,1] as const){
      const target=seatApproach({bench,side},walking);
      expect(target).toEqual([x*2+8*side,y*2]);
      for(const lot of carParks.filter(p=>p.road===272))
        expect(directions(lot.left*2,lot.back*2,...target).slice(-2)).toEqual(target);
    }
  }
});

it('holds the lake circuit before the central pedestrian crossing then resumes',()=>{
  const sim=parkingTraffic(),walker={x:10400,y:544};
  for(let i=0;i<1800;i++){
    sim.advance(.1,[walker]);
    const car=sim.fleet()[3];
    if(!car.braking||Math.abs(car.x-walker.x)>60||Math.abs(car.y-walker.y)>20)continue;
    expect(Math.abs(car.x-walker.x)).toBeGreaterThan(32);
    sim.advance(1,[walker]);
    expect(sim.fleet()[3].x).toBe(car.x);
    sim.advance(1);
    expect(sim.fleet()[3].x).not.toBe(car.x);
    return;
  }
  throw Error('Lake traffic did not stop');
});

it('lights each stationary car once and keeps the live arrival bays clear',()=>{
  const fleet=parkedFleet(parkingRows);
  const positions=new Set(fleet.map(v=>[v.x/2,v.y/2].join(',')));
  expect(positions.size).toBe(fleet.length);
  expect(new Set(fleet.map(v=>v.index)).size).toBe(fleet.length);
  for(const v of fleet){
    expect(v.parked).toBe(true);
    expect([0,1,2,3,4,7]).toContain(v.model);
  }
  for(const lot of carParks){
    const y=lot.road+lot.side*(parkingSection(lot).stalls+16);
    expect(positions.has([exitBay(lot),y].join(','))).toBe(false);
    expect(fleet.some(v=>v.y===2*y&&v.x>lot.left*2&&v.x<lot.right*2)).toBe(true);
  }
  for(const {x,y} of [terminalBay,avenueBay,...venueStops]){
    expect(positions.has([x,y].join(','))).toBe(false);
  }
  expect(positions.has('615,277')).toBe(true);
  expect(positions.has('688,277')).toBe(true);
});

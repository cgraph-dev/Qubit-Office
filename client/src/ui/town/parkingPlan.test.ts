import { lightSites } from './nightNetwork';
import { expect,it } from 'vitest';
import { carParks,nearParking } from './parkingPlan';
import { directions,walking } from './harbor';

it('connects each parking walk to the fairground and keeps cars off the walk grid',()=>{
  expect(carParks).toHaveLength(10);
  for(const {left,right,road,side,back,route} of carParks){
    const end=route.slice(-2).map(p=>p*2);
    expect(directions(520,-208,end[0],end[1]).slice(-2)).toEqual(end);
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

import { terminalHead,terminalParkingWalk,avenueParkingWalk,terminalRows,avenueRows,campusParking,exitBay } from './parkingPlan';
import { parkingTraffic } from './parkingTraffic';

it('connects both new courts to the main walking grid and keeps parked rows clear',()=>{
  for(const line of [terminalParkingWalk,avenueParkingWalk]){
    for(let i=0;i<line.length;i+=2){
      const x=line[i]*2,y=line[i+1]*2;
      expect(directions(520,-208,x,y).slice(-2)).toEqual([x,y]);
    }
  }
  for(const {x,y,n,side} of [...terminalRows,...avenueRows]){
    for(let i=0;i<n;i++)
      expect(walking.walkable(Math.round((x+10+i*20)/4),Math.round((y+side*18)/4))).toBe(false);
  }
});

it('drives continuous parking circuits and docks at all nine assigned bays',()=>{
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
  expect(stops).toEqual(new Set(campusParking.map(l=>[exitBay(l),l.back-l.side*25].join(','))));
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

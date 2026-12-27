import {it,expect} from 'vitest';
import {hillCrossings,hillHomes,hillWalks} from './hillPlan';
import {directions,walking,streetFleet} from './harbor';

it('connects each Hillside crossing and every trail landing to the old creek path',()=>{
  expect(hillHomes).toHaveLength(16);
  expect(hillCrossings).toHaveLength(17);
  for(const path of hillWalks){
    for(let i=0;i<path.length;i+=2){
      const x=path[i],y=path[i+1];
      expect(walking.walkable(x/4,y/4),[x,y].join(',')).toBe(true);
    }
  }
  for(const [x,y] of [[596,-192],[832,-148],[4,-504],[800,-504],[448,-288]]){
    expect(directions(520,-208,2*x,2*y).slice(-2)).toEqual([2*x,2*y]);
  }
});

it('reserves the ten perimeter crossings on the local circuit',()=>{
  const {vehicles}=streetFleet();
  const local=vehicles.fleets[vehicles.fleets.length-1];
  expect(local).toHaveLength(8);
  expect(new Set(local[0].lane.stops.map(stop=>stop.zebra)).size).toBe(10);
});

it('stops local traffic for a pedestrian on the north crossing and restarts',()=>{
  const {vehicles}=streetFleet();
  const car=vehicles.fleets[vehicles.fleets.length-1][0];
  const pedestrian={x:296,y:-960,route:[296,-952]};
  for(let i=0;i<180;i++)vehicles.advance(1/30,[pedestrian]);
  const stop=car.position;
  expect(stop).toBeGreaterThan(50);
  expect(stop).toBeLessThan(96);
  for(let i=0;i<90;i++)vehicles.advance(1/30,[]);
  expect(car.position).toBeGreaterThan(96);
});

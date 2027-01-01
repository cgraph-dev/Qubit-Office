import { expect, it } from 'vitest';
import { serviceBeacon, vehicleFootprint, vehicleBearing, streetTraffic, turnSignal } from './vehicles';

it('orders scheduled and ambient vehicles by depth in both directions without changing route positions', () => {
  const taxi = { x: 1900, y: 757, index: 88, angle: 0.5, model: 0, braking: false };
  const bus = { ...taxi, model: 5, y: 731, index: 215 };
  const van = { ...taxi, model: 3, y: 712 };
  const cars = [taxi, van];
  expect(streetTraffic(cars, [bus])).toEqual([van, bus, taxi]);
  expect(cars).toEqual([taxi, van]);
  const near = { ...bus, y: 780 };
  expect(streetTraffic(cars, [near])).toEqual([van, taxi, near]);
});

it('flashes for the correct side through a wrap in heading, including when stopped', () => {
  expect(turnSignal(3, -3, 0.1)).toBe(1);
  expect(turnSignal(3, -3, 0.6)).toBe(0);
  expect(turnSignal(-3, 3, 0.9)).toBe(-1);
  expect(turnSignal(0, 0.1, 0.1)).toBe(0);
});

it('culls distant vehicles without losing partial sprites or changing the running fleet', () => {
  const view = { left: 100, top: 100, right: 200, bottom: 200 };
  const vehicles = [[51,150], [249,150], [150,54], [150,272], [150,300], [400,150], [0,150], [150,0]]
    .map(([x,y],index) => ({x, y, index, angle: 0, braking: false, model: 8}));
  const cars = vehicles.slice(0,3), buses = vehicles.slice(3);
  expect(streetTraffic(cars,buses,view).map(v => v.index)).toEqual([2,0,1,3]);
  expect(streetTraffic(cars,buses)).toHaveLength(8);
  expect([...cars,...buses]).toEqual(vehicles);
});

it('retains the headlight cone and wet reflection when the body has left the viewport',()=>{
  const view={left:0,right:100,top:0,bottom:100};
  const bus={x:-80,y:50,index:1,angle:0,model:5,braking:false};
  const passing={...bus,x:50,y:-63};
  expect(streetTraffic([bus,passing],[],view)).toEqual([]);
  expect(streetTraffic([bus],[],{...view,lit:true})).toEqual([bus]);
  expect(streetTraffic([passing],[],{...view,wet:true})).toEqual([passing]);
});

it('keeps projected headlights on the cached vehicle axis through both mirrored turns',async()=>{
  const {vehicleBearing,fleetArt}=await import('./vehicles');
  for(let i=-720;i<=720;i++){
    const a=i*Math.PI/360;
    const b=vehicleBearing(a);
    expect(Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)))).toBeLessThanOrEqual(Math.PI/fleetArt.headings+1e-8);
    expect(Math.sin(b*fleetArt.headings)).toBeCloseTo(0);
  }
});

it('matches service bay dimensions and keeps both flashers on the turning roof bar', () => {
  expect(vehicleFootprint(2,false)).toEqual({length:19.5,width:8});
  for (const model of [6,10]) {
    expect(vehicleFootprint(model,false)).toEqual({length:24,width:8.5});
    for (let i=0;i<64;i++) {
      const angle=i*Math.PI/32, heading=vehicleBearing(angle);
      const left=serviceBeacon(model,angle,-1), right=serviceBeacon(model,angle,1);
      const along=(model===6 ? 21.5 : 19)/4;
      expect((left.x+right.x)/2).toBeCloseTo(along*Math.cos(heading));
      expect((left.y+right.y)/2).toBeCloseTo(along*Math.sin(heading)*.86-9*.68);
      expect(Math.hypot(left.x-right.x,(left.y-right.y)/.86)).toBeCloseTo(3);
    }
  }
});

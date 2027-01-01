import { it, expect } from 'vitest';
import { flight } from '../../art/town/flight';
import * as harbor from './harbor';
import * as classic from './streets';

for (const city of [harbor, classic]) {
  it(`touches down, slows and climbs from the ${city.width} map's actual runway`, () => {
    const airport = city.lots.airport;
    const [center, bottom, w, h] = airport;
    const pose = (t: number) => flight(t, airport, city.width);
    const middle = ((center - w / 2) / (w / 544) + 192) / 96;
    expect(pose(middle).x).toBeCloseTo(center);
    for (const phase of [-3, -1, 0, 1, 3]) {
      const current = pose(middle + phase);
      expect(current.height).toBeCloseTo(0);
      expect(current.angle).toBeCloseTo(0);
      expect(current.y).toBeCloseTo(bottom - h + (28 * h) / 132);
      expect(Math.abs(current.x - center)).toBeLessThan(w / 2 - 36 * current.scale);
    }
    expect(pose(middle - 5).height).toBeGreaterThan(0);
    expect(pose(middle + 5).height).toBeGreaterThan(0);
    const travel = (phase: number) => pose(middle + phase + 1).x - pose(middle + phase).x;
    expect(travel(0)).toBeGreaterThan(0);
    expect(travel(-3)).toBeGreaterThan(travel(0));
    expect(travel(2)).toBeGreaterThan(travel(0));
  });
}

for (const city of [harbor, classic]) {
  it('taxis to stand 02 and holds for one seven-second service on map ' + city.width, () => {
    const [cx, bottom, w, h] = city.lots.airport;
    const stops = [];
    let left = false;
    for (let i = 0; i < 180 * 30; i++) {
      const pose = flight(i / 30, city.lots.airport, city.width);
      if (pose.serviceTime >= 0) {
        stops.push(pose);
      } else if (stops.length) {
        left = true;
        expect(pose.x).toBeGreaterThan(stops[0].x);
        break;
      }
    }
    expect(left).toBe(true);
    expect(stops).toHaveLength(210);
    for (const p of stops) {
      expect(p.x).toBeCloseTo(cx - w / 2 + (311 * w) / 544);
      expect(p.y).toBeCloseTo(bottom - (82 * h) / 132);
      expect(p.angle).toBeCloseTo(0);
      expect(p.height).toBe(0);
    }
  });
}

it('keeps seven parked airframes inside their marked stands and clear of taxi lanes',async()=>{
  const {northStands}=await import('./eastCampus');
  const {taxiways}=await import('./terminalPlan');
  expect(northStands).toHaveLength(7);
  for(const [i,x] of northStands.entries()){
    if(i)expect(x-northStands[i-1]).toBeGreaterThan(2*23*1.36);
    for(const lane of taxiways)expect(Math.abs(x-lane)).toBeGreaterThan(17+23*1.36);
  }
});

it('projects light in world space with weather attenuation and no sun after dark',async()=>{
  const {surfaceLight}=await import('../../art/town/surfaceLight');
  expect(surfaceLight(8,'').x).toBeGreaterThan(0);
  expect(surfaceLight(16,'').x).toBeLessThan(0);
  expect(surfaceLight(22,'').power).toBe(0);
  expect(surfaceLight(12,'rain').wet).toBe(true);
  expect(surfaceLight(12,'rain').power).toBeLessThan(surfaceLight(12,'').power);
});

it('attaches both search cones to the mirrored nose during banked turns',async()=>{
  const {noseSocket}=await import('./airEffects');
  for(const x of [22,24])for(const a of [-.08,0,.08]){
    const left=noseSocket(-1,a,x),right=noseSocket(1,a,x);
    expect(left.x).toBe(-right.x);
    expect(left.y).toBe(right.y);
    expect(Math.hypot(left.x,left.y)).toBeCloseTo(Math.hypot(x,12.5));
  }
});

it('keeps the aircraft clear of the terminal crown and stand number at the stop',async()=>{
  const {standMarker}=await import('./eastLots');
  const airport=harbor.lots.airport;
  const [,,width,height]=airport;
  const p=Array.from({length:180},(_,i)=>flight(i,airport,harbor.width)).find(p=>p.serviceTime>=0)!;
  expect(50+23*p.scale/(height/132)).toBeLessThan(63);
  expect(311+35*p.scale/(width/544)).toBeLessThan(standMarker(1)-6);
});

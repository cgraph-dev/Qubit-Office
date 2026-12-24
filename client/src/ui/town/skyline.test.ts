import { expect, it } from 'vitest';
import { cityScale, elevationTarget } from '../../art/town/cityScale';
import { groundPitch } from '../../art/town/projection';
import { apronShuttle, terminalEntry, eastLots } from './eastLots';
import { docks, pierCenters } from './marinaPlan';
import { pierEntrances } from './landingLights';

it('keeps HQ above the hotel in the skyline and the airport door at pedestrian scale', () => {
  expect(elevationTarget('tower')).toBeGreaterThan(2 * elevationTarget('hotel')!);
  const {lot: [,,w,h], art: [width,height], door: [x,,half,rise]} = eastLots.airport;
  expect(x).toBe(width / 2);
  const doorHeight = rise * h / height * groundPitch * cityScale.plan;
  expect(doorHeight).toBeGreaterThan(cityScale.standingHeight);
  expect(doorHeight).toBeCloseTo(cityScale.doorHeight);
  expect(2 * half * w / width * cityScale.plan).toBeCloseTo(cityScale.doorWidth);
});

it('keeps the airport berths clear of the headwall, walking path and adjacent hulls', () => {
  expect(new Set(pierCenters).size).toBe(pierCenters.length);
  for (const {piers,end} of docks) {
    for (const [i,x] of piers.entries()) {
      expect(pierEntrances.filter(([u,v]) => u === x && v === 181)).toHaveLength(1);
      // The hull is 22 units forward of its anchor with one unit of heave.
      expect(end - 16 - 23).toBeGreaterThan(188);
      expect(end + 8).toBeLessThan(302);
      if (i) expect(x - piers[i-1] - 2 * (19 + 10)).toBeGreaterThan(30);
    }
  }
});

it('keeps the airport canopy and sidelights outside the moving door', () => {
  const [x,y,half,rise] = eastLots.airport.door;
  const { canopy, jambs, sidelight } = terminalEntry();
  expect(canopy + 3).toBeLessThan(y - rise);
  expect(sidelight).toBeGreaterThan(0);
  expect(jambs[0] + sidelight).toBeLessThan(x - half);
  expect(jambs[1]).toBeGreaterThan(x + half);
  expect(jambs[1] + sidelight).toBeLessThan(284);
});

it('keeps the shuttle between the western taxiway and tower throughout a cycle', () => {
  for (let i=0; i<=360; i++) {
    const x=apronShuttle(i*Math.PI/180/.55);
    expect(x-12).toBeGreaterThan(54);
    expect(x+12).toBeLessThan(119);
  }
});

it('projects the single caravan door and double gate at HQ scale',()=>{
  for(const id of ['base','trailers']){
    const {lot:[,,w,h],art:[width,height],door:[,,half,rise]}=eastLots[id];
    expect(2*half*w/width*cityScale.plan).toBeCloseTo(id==='base'?cityScale.doorWidth:cityScale.homeOpening);
    expect(rise*h/height*cityScale.plan*groundPitch).toBeCloseTo(cityScale.doorHeight);
  }
});

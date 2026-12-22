import { approach, approachTime } from './excursions';
import { setback } from '../../art/town/forecourt';
import { expect, it } from 'vitest';
import { lots } from './harbor';
import { facadeHeight, groundPitch, frontageWidth } from '../../art/town/projection';

it('keeps projected roofs clear of the steps immediately north of them', () => {
  const sites: typeof lots = {};
  for (const [id, [x, y, w, h]] of Object.entries(lots)) sites[id] = [x / 2, y / 2, w / 2, h / 2];
  for (const [id, north] of [
    ['castle', 'airport'],
    ['school', 'airport'],
    ['restaurant', 'bank'],
    ['tower', 'brokerage'],
  ]) {
    const h = facadeHeight(id, sites);
    const clearance = sites[id][1] - setback(id) - h / groundPitch - sites[north][1];
    expect(clearance, id).toBeGreaterThanOrEqual(10);
    expect(h, id).toBeGreaterThan(0.8 * sites[id][3]);
  }
  expect(facadeHeight('hospital', sites) * 0.85 + setback('hospital') * groundPitch).toBeCloseTo(
    sites.hospital[3] * 0.85,
  );
});

it('walks from each public gate to its painted door and back', () => {
  const fronts = Object.keys(lots).filter((id) => setback(id));
  expect(fronts.length).toBeGreaterThan(20);
  for (const id of fronts) {
    const duration = approachTime(id);
    expect(approach(id, duration), id).toMatchObject({ x: 0, y: -2 * setback(id) });
    expect(approach(id, duration, true), id).toMatchObject({ x: 0, y: 0 });
  }
});

it('fits expanded storefronts between neighbouring entrances', () => {
  for (const [left, right] of [
    ['cafe', 'bank'],
    ['exchange', 'brokerage'],
    ['tech', 'arcade'],
    ['studio', 'cinema'],
    ['cabaret', 'alley'],
    ['school', 'football'],
  ]) {
    const span = (id: string) => frontageWidth(id, lots[id][2] / 2);
    expect(span(left), left).toBeGreaterThan(lots[left][2] / 2);
    expect(lots[right][0] - lots[left][0] - span(left) - span(right), left).toBeGreaterThanOrEqual(2);
  }
});

it('keeps projected double doors at adult scale even on shallow lots',async()=>{
  const { entranceScale, cityScale, elevationTarget } = await import('../../art/town/cityScale');
  const sites: typeof lots = {};
  for(const [id,[x,y,w,h]] of Object.entries(lots))sites[id]=[x/2,y/2,w/2,h/2];
  for(const [id,lot] of Object.entries(sites)){
    if(!elevationTarget(id))continue;
    const h=facadeHeight(id,sites);
    expect(h,id).toBeGreaterThan(40);
    expect(entranceScale(frontageWidth(id,lot[2]),h).sy*h*.32,id).toBeCloseTo(cityScale.doorHeight);
  }
});

it('reserves the rear sidewalk and side curb at the entertainment blocks', () => {
  const sites: typeof lots = {};
  for (const [id,[x,y,w,h]] of Object.entries(lots)) sites[id]=[x/2,y/2,w/2,h/2];
  for (const id of ['studio','cinema','cabaret','alley']) {
    const [x,y,w]=sites[id];
    const roof=y-setback(id)-facadeHeight(id,sites)/groundPitch;
    expect(roof-(y<368?185:384),id).toBeGreaterThanOrEqual(12);
    const edge=Math.min(...[2000,2148,2284].map(u=>Math.abs(x-u)))-16;
    expect(edge-frontageWidth(id,w)/2,id).toBeGreaterThanOrEqual(3);
  }
});

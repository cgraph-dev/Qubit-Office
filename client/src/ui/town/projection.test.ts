import {studioMast,venueRows,districts} from './districtRoofs';
import { bays, residentialElevation, residentialLights, displayCases, serviceOpening, civicSignY, facadeSignY, entranceScale } from '../../art/town/cityScale';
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
    ['restaurant', 'arcade'],
    ['exchange', 'tower'], ['tower','hotel'],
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
    ['cafe', 'arcade'],
    ['tech', 'tower'],
    ['brokerage', 'bank'],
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

it('keeps projected street elevations clear of both traffic lanes and curb edges', async()=>{
  const {roads}=await import('./geography');
  const {track}=await import('./streetTrack');
  const streets=roads.map(path=>path.split(/(?=M)/).flatMap(track));
  const sites:typeof lots={};
  for(const [id,[x,y,w,h]] of Object.entries(lots)) sites[id]=[x/2,y/2,w/2,h/2];
  const checked=[];
  for(const [id,[x,y,w]] of Object.entries(sites)){
    if(!setback(id)&&!['depot','fire'].includes(id))continue;
    const bottom=y-setback(id), top=bottom-facadeHeight(id,sites)/groundPitch;
    const half=frontageWidth(id,w)/2;
    let nearest=Infinity;
    for(const [i,points] of streets.entries()){
      const radius=i===4?20:16;
      for(const p of points){
        const dx=Math.max(0,Math.abs(p.x-x)-half);
        const dy=Math.max(0,top-p.y,p.y-bottom);
        nearest=Math.min(nearest,Math.hypot(dx,dy)-radius);
      }
    }
    expect(nearest,id).toBeGreaterThanOrEqual(2);
    checked.push(id);
  }
  expect(checked.length).toBeGreaterThanOrEqual(24);
});

it('fits finance and retail glazing and signage above a pedestrian-scale entrance', () => {
  const sites: typeof lots = {};
  for (const [id, [x, y, w, h]] of Object.entries(lots)) sites[id] = [x/2,y/2,w/2,h/2];
  for (const id of ['bank','exchange','brokerage','cafe','market','restaurant']) {
    const w = frontageWidth(id, sites[id][2]);
    const h = facadeHeight(id, sites);
    const y = facadeSignY(w,h,id === 'restaurant' ? 44 : 49);
    // Ramen clerestory ends at 38, with a three-unit cornice above the sign.
    const sill = id === "restaurant" ? 38 + 3 : 43;
    expect(y,id).toBeGreaterThanOrEqual(sill);
    expect(y+16,id).toBeLessThanOrEqual(97-17*entranceScale(w,h).sy);
  }
});

it('keeps animated marquees above door leaves and roof crowns south of the cycle lane', () => {
  const sites: typeof lots = {};
  for (const [id,[x,y,w,h]] of Object.entries(lots)) sites[id]=[x/2,y/2,w/2,h/2];
  for (const id of ['studio','cinema','cabaret','alley']) {
    const [,base,width] = sites[id];
    const w=frontageWidth(id,width), h=facadeHeight(id,sites);
    const { sign: y, top, bottom, starts, width: span } = displayCases(w, h);
    expect(top, id).toBeGreaterThan(y + 16);
    expect(bottom - top, id).toBeGreaterThanOrEqual(13);
    expect(span, id).toBeGreaterThanOrEqual(14);
    expect(starts[0] + span + 1, id).toBeLessThan(50 - 16 * entranceScale(w, h).sx);
    expect(starts[1], id).toBe(100 - starts[0] - span);
    expect(y,id).toBeGreaterThanOrEqual(50);
    expect(y+16,id).toBeLessThanOrEqual(97-17*entranceScale(w,h).sy);
    if (id==='studio' || id==='cinema') {
      expect(base-setback(id)-1.03*h/groundPitch,id).toBeGreaterThan(194+4);
    }
  }
});

it('clears civic clocks, theatre gallery and entrance arches', () => {
  const sites: typeof lots = {};
  for (const [id,[x,y,w,h]] of Object.entries(lots)) sites[id]=[x/2,y/2,w/2,h/2];
  for (const id of ['hall','theatre','school']) {
    const w=frontageWidth(id,sites[id][2]), h=facadeHeight(id,sites);
    const y=civicSignY(id,w,h);
    expect(y,id).toBeGreaterThanOrEqual(id === 'hall' ? 33 : 44);
    const top=id === 'school' ? 61 : 97-29*entranceScale(w,h).sy;
    expect(y+15,id).toBeLessThanOrEqual(top);
  }
});

it('registers both projected service shutters with their driveway and upper glazing', () => {
  const sites: typeof lots = {};
  for (const [id,[x,y,w,h]] of Object.entries(lots)) sites[id]=[x/2,y/2,w/2,h/2];
  for (const id of ['fire','depot'] as const) {
    const w=frontageWidth(id,sites[id][2]), h=facadeHeight(id,sites);
    const opening=serviceOpening(id,w,h);
    expect(opening.offset*w/100).toBeCloseTo(bays[id].offset);
    expect((100-opening.top)*h/100).toBeCloseTo(bays[id].height+3);
    // The wing cap doubles as the transom head. Its back edge must
    // clear the upper window sill even on the short fire station.
    expect(opening.head-1.25*.625*w/h,id).toBeGreaterThan(40.65);
    expect(opening.sill-opening.head,id).toBeGreaterThan(4);
    expect(opening.sill+2,id).toBeLessThan(opening.top);
    if(id==='depot'){
      expect(opening.officeStart).toBeGreaterThan(50-opening.offset+opening.halfWidth+1.5);
      expect(opening.officeEnd-opening.officeStart).toBeGreaterThan(6);
      expect(opening.officeEnd).toBeLessThan(30);
    }
    expect(50-opening.offset-opening.halfWidth,id).toBeGreaterThanOrEqual(4);
  }
});

it('keeps residential glazing, porch and railings clear of the projected entrance', () => {
  const sites: typeof lots = {};
  for (const [id, [x, y, w, h]] of Object.entries(lots)) sites[id] = [x/2, y/2, w/2, h/2];
  for (const id of ['suburb', 'homes']) {
    const w = frontageWidth(id, sites[id][2]), h = facadeHeight(id, sites);
    const { sx, sy } = entranceScale(w, h);
    const { canopy, inner, span, wings } = residentialElevation(w, h);
    expect(canopy, id).toBeGreaterThanOrEqual(id === 'homes' ? 39 : 44);
    expect(canopy + 5, id).toBeLessThanOrEqual(97 - 20 * sy);
    expect(inner + 2, id).toBeLessThanOrEqual(50 - 16 * sx);
    expect(wings[0] + span, id).toBe(inner);
    expect(wings[1], id).toBe(100 - inner);
    const lights=residentialLights(w,h,span,18);
    for(const [i,light] of lights.entries()){
      const ratio=light.width*w/(18*h);
      expect(ratio,id).toBeGreaterThan(.45);
      expect(ratio,id).toBeLessThan(1.05);
      expect(light.left+light.width).toBeLessThanOrEqual(span-.99);
      if(i)expect(light.left-lights[i-1].left-light.width).toBeGreaterThan(1);
    }
  }
});

it('steps the western Cabaret wing below the two passing lanes', async () => {
  const { districts } = await import('./districtRoofs');
  const sites: typeof lots = {};
  for (const [id,[x,y,w,h]] of Object.entries(lots)) sites[id]=[x/2,y/2,w/2,h/2];
  const [x,y,w] = sites.cabaret;
  const span = frontageWidth('cabaret',w);
  const base = y-setback('cabaret');
  const height = facadeHeight('cabaret',sites);
  for(const [a,,rise] of districts.cabaret.wings){
    const west = x+(a-50)*span/100;
    const top = base-(height+rise)/groundPitch;
    // Allow room for the stripe, the passing pose and projecting trim.
    expect(west > 2032+10 || top > 368+13).toBe(true);
  }
});

it('keeps the broadcast mast on the upper deck and venue frames above balcony rails',()=>{
  const sites:typeof lots={};
  for(const [id,[x,y,w,h]] of Object.entries(lots))sites[id]=[x/2,y/2,w/2,h/2];
  for(const id of ['studio','alley']){
    const w=frontageWidth(id,sites[id][2]),h=facadeHeight(id,sites);
    const sign=displayCases(w,h,id).sign;
    const rows=venueRows(sign,id==='alley');
    for(const row of rows){
      expect(row.sill-row.head).toBeGreaterThanOrEqual(6);
      expect(row.bottom-row.sill).toBeGreaterThanOrEqual(id==='alley'?5:3);
    }
    expect(rows[1].bottom).toBeCloseTo(sign);
    if(id==='studio'){
      const mast=studioMast(w,h);
      const [left,right,height]=districts.studio.wings[1];
      expect(mast.x-3).toBeGreaterThan(w*(left+(right-left)*.5)/100);
      expect(mast.x+3).toBeLessThan(w*right/100);
      expect(mast.y).toBeLessThan(5-height);
      expect(mast.tip-1.5).toBeGreaterThan(-height-10);
    }
  }
});

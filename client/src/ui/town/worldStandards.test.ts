import { expect, it } from 'vitest';
import { grid, materials } from '../../art/town/worldStyle';
import { planBlocks } from '../../art/town/blocks';
import { terrainPairMask } from '../../art/town/terrainComposition';
import { officeTerraces } from '../../art/town/cityScale';
import { lots, network, walking } from './harbor';
import { passages } from './passages';
import { roadspec } from './roadProfiles';
import { crossingRadius, crossings, verticalCrossings, stripeOffset } from './geography';

it('fits all surveyed gates and separates circulation from landscaping',()=>{
  const blocks=planBlocks(Object.fromEntries(Object.entries(lots).map(([id,[x,y,w,h]])=>[id,[x/2,y/2,w/2,h/2]])));
  expect(blocks.length).toBe(49);
  for(const {zone,id,approach,footprint,pockets,facade,lot:[x,y]} of blocks){
    expect(zone,id).toBeTruthy();
    expect(facade.left).toBeGreaterThanOrEqual(footprint.left);
    expect(facade.right).toBeLessThanOrEqual(footprint.right);
    expect(pockets[0].x+pockets[0].width/2).toBe(approach.left);
    expect(pockets[1].x-pockets[1].width/2).toBe(approach.right);
    expect(walking.nearestWalkable(Math.round(x/4),Math.round(y/4),5),id).toBeTruthy();
  }
});

it('keeps new display walls outside every walk cell',()=>{
  for(const {site,x,y,w} of passages){
    for(let i=x-w/2-2;i<=x+w/2+2;i++)for(let j=y-5;j<=y+1;j++)
      expect(network.walkable(Math.round(i/4),Math.round(j/4)),site).toBe(false);
  }
});
it('keeps crown terraces within the projected office facade',()=>{
  for(const rise of [0,190]){
    const tiers=officeTerraces(110,rise);
    for(const [i,t] of tiers.entries()){
      expect(t.span).toBeLessThan(23);
      expect(t.v+t.pitch).toBeCloseTo(i?tiers[i-1].v:67);
    }
  }
});
it('uses one grid, reciprocal edge rules and seed-independent seam limits',()=>{
  expect(grid.tile).toBe(8);
  for(const a of Object.values(materials)){
    expect(a.scale).toBe(.5);
    expect(a.base).toMatch(/^#[0-9a-f]{6}$/);
    for(const b of Object.values(materials))
      expect(a.neighbors.some(n=>n===b.edge)).toEqual(b.neighbors.some(n=>n===a.edge));
  }
  for(const seed of [-3,0,981])for(let x=0;x<=256;x++){
    expect(terrainPairMask(x,0,256,256,'forest','rock',seed)).toBe(0);
    expect(terrainPairMask(256,x,256,256,'forest','rock',seed)).toBe(0);
  }
});
it('keeps crossing bars inside the carriageway and preserves a clear walk',()=>{
  for(const [x,y] of [...crossings,...verticalCrossings]){
    for(let i=-6;i<=6;i++)expect(Math.abs(stripeOffset(x,y,i))+.65).toBeLessThan(crossingRadius(y));
  }
  for(const road of [roadspec.local,roadspec.boulevard,roadspec.waterfront])
    expect(road.walkEnvelope-road.width-2*road.curb).toBeGreaterThanOrEqual(2*grid.tile);
});

import { groundMatrix } from '../../art/town/surfaces';
import { eastLots } from './eastLots';

it('maps every eastern facade and landscaped sheet to the same HQ grid and origin',()=>{
  const sheets=Object.values(eastLots).map(({lot,art})=>({lot,art}));
  for(const id of ['farm','park','garden']){
    const [x,y,w,h]=lots[id];
    sheets.push({lot:[x/2,y/2,w/2,h/2],art:[384,224]});
  }
  for(const {lot:[x,y,w,h],art:[width,height]} of sheets){
    const left=x-w/2,top=y-h;
    const m=groundMatrix([left,top,w,h],width,height);
    expect(m.a*16*w/width).toBeCloseTo(grid.tile);
    expect(m.d*16*h/height).toBeCloseTo(grid.tile);
    expect(left+m.e*w/width).toBeCloseTo(0);
    expect(top+m.f*h/height).toBeCloseTo(0);
  }
});

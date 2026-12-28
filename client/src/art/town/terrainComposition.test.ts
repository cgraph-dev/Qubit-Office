import { expect, it } from 'vitest';
import { terrainBlendMask, terrainPairMask, wrapTerrainFeature } from './terrainComposition';

it('keeps terrain transition masks deterministic and bounded', () => {
  const a = terrainBlendMask(12, 14, 128, 96, 7);
  expect(a).toBe(terrainBlendMask(12, 14, 128, 96, 7));
  expect(a).toBeGreaterThanOrEqual(0);
  expect(a).toBeLessThanOrEqual(1);
});

it('provides deterministic pairwise masks for every terrain transition', () => {
  const kinds = ['meadow', 'forest', 'sand', 'rock'] as const;
  for (const from of kinds) for (const to of kinds) {
    const a = terrainPairMask(22, 38, 128, 96, from, to, 11);
    expect(a).toBe(terrainPairMask(22, 38, 128, 96, from, to, 11));
    expect(a).toBeGreaterThanOrEqual(0);
    expect(a).toBeLessThanOrEqual(1);
  }
});

it('continues shading across corners without double painting interior features',()=>{
  const copies=(x:number,y:number,r:number)=>{
    const points:number[][]=[];
    wrapTerrainFeature(1024,x,y,r,(u,v)=>points.push([u,v]));
    return points;
  };
  expect(copies(3,1022,9)).toEqual([[3,1022],[1027,1022],[3,-2],[1027,-2]]);
  expect(copies(1010,350,100)).toEqual([[1010,350],[-14,350]]);
  expect(copies(512,512,144)).toEqual([[512,512]]);
});

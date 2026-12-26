import { expect, it } from 'vitest';
import { roofJoin } from './blockDepth';
import { districts } from './districtRoofs';

it('keeps roof and wall projection constant for narrow wings and wide blocks',()=>{
  for(const width of [12,25,60,130]){
    const {face,run,lift,exposed}=roofJoin(width,-40,15);
    expect(face+run).toBeCloseTo(width);
    expect(lift/run).toBeCloseTo(.625);
    expect(exposed).toBe(55);
  }
});

it('shows only wall above the adjoining roof and never cuts a slot between wings',()=>{
  for(const [here,next,visible] of [[-60,-40,20],[-40,-60,0],[-40,-40,0],[-40,20,50]]){
    const join=roofJoin(35,here,10,next);
    expect(join.exposed).toBe(visible);
    expect(join.face).toBe(35);
  }
});

it('uses a continuous clerestory over the bank, school and depot',()=>{
  for(const id of ['bank','school','depot']){
    expect(districts[id].wings).toHaveLength(1);
    const [left,right,,bays]=districts[id].wings[0];
    expect(right-left).toBeGreaterThanOrEqual(90);
    expect(bays).toBeGreaterThanOrEqual(6);
  }
});

it('matches every resort eave to its highest floor and keeps it inside the lot',async()=>{
  const {seafront,roofHalf}=await import('./resortLayout');
  for(const [i,site] of seafront.entries()){
    const top=site.floors.length ? site.floors[site.floors.length-1] : 52;
    expect(roofHalf(i)-top).toBe(2);
    expect(roofHalf(i)).toBeLessThan(site.half);
    if(i>0)expect(site.centre-roofHalf(i)).toBeGreaterThan(seafront[i-1].centre+roofHalf(i-1));
  }
});

it('carries each outside wall from the last roof to the footing without a second offset',async()=>{
  const {districtJoin}=await import('./districtRoofs');
  for(const [id,{wings}] of Object.entries(districts)){
    if(id==='station')continue;
    const [left,right,height]=wings[wings.length-1];
    for(const width of [76,108,170]){
      const wall=districtJoin(width,100,left,right,height);
      expect(width*left/100+wall.face,id).toBeCloseTo(width*.97);
      expect(width*left/100+wall.face+wall.run,id).toBeCloseTo(width);
      expect(wall.exposed+5-height,id).toBeCloseTo(96);
      expect(wall.lift/wall.run,id).toBeCloseTo(.625);
    }
  }
});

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

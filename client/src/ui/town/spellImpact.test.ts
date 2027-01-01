import {expect,it} from 'vitest';
import frames from '../../assets/spells/frames.json';
import {impactDebris,impacts} from './spellImpact';
import {castHand} from './gear';
import {contactTime,spellSeconds} from '../../audio/spells';

function record(){
  const calls:unknown[][]=[];
  const c=new Proxy({globalAlpha:1} as CanvasRenderingContext2D,{
    get(target,key){
      if(key in target)return Reflect.get(target,key);
      return (...args:unknown[])=>calls.push([key,...args]);
    },
  });
  return {c,calls};
}

it('assigns every baked spell a material and keeps cracks out of non-stone effects',()=>{
  expect(Object.keys(impacts).sort()).toEqual(frames.map(f=>f.name).sort());
  for(const [name,kind] of Object.entries(impacts)){
    const {c,calls}=record();
    impactDebris(c,name,'#62ecff',-.01,1);
    impactDebris(c,name,'#62ecff',.81,1);
    expect(calls).toHaveLength(0);
    impactDebris(c,name,'#62ecff',.1,1);
    expect(calls.some(([op])=>op==='fillRect')).toBe(true);
    expect(calls.some(([op,x,y])=>op==='moveTo'&&x===0&&y===0)).toBe(kind==='stone');
    expect(calls.at(-1)).toEqual(['restore']);
  }
});

it('anchors casts to the hand, mirrors aim and respects reduced motion and cooldown',()=>{
  const pose=(dx:number,age:number,still=false)=>{
    const {c,calls}=record();
    castHand(c,13,'#ace123',dx,-5,age,still);
    return calls;
  };
  expect(pose(-48,0)[1]).toEqual(['translate',-7,-17]);
  expect(pose(48,0)[1]).toEqual(['translate',7,-17]);
  expect(pose(48,0,true)).toEqual(pose(48,.95,true));
  expect(pose(48,contactTime)).not.toEqual(pose(48,0));
  expect(pose(48,spellSeconds)).toEqual([]);
});

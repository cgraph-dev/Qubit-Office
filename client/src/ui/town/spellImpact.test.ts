import {expect,it,vi} from 'vitest';
import frames from '../../assets/spells/frames.json';
import {impactDebris,impacts} from './spellImpact';
import {trackSpell} from "./streetReaction";
import {castHand,gearEffect} from './gear';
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

it('samples a moving recipient through the contact frame then fixes the landing',()=>{
  const aim={x:3,y:7};
  trackSpell(aim,4,8,false,contactTime-.05,false);
  expect(aim).toEqual({x:4,y:8,onBench:false,landed:false});
  trackSpell(aim,5,9,true,contactTime+.02,false);
  trackSpell(aim,11,15,false,contactTime+.10,false);
  expect(aim).toEqual({x:5,y:9,onBench:true,landed:true});
  const still={x:0,y:0};
  trackSpell(still,3,7,true,0,true);
  trackSpell(still,6,9,true,.1,true);
  expect(still).toEqual({x:3,y:7,onBench:true,landed:true});
});

it('lowers seated spell light without moving debris or the ground sheet',()=>{
  vi.stubGlobal('Image',class {complete=true; naturalWidth=800});
  try{
    function render(id:number,onBench:boolean){
      const {c,calls}=record();
      c.createRadialGradient=(...args)=>{
        calls.push(['light',...args]);
        return {addColorStop(){}} as CanvasGradient;
      };
      gearEffect(c,id,'#ffb234',{x:0,y:8},{x:32,y:18,onBench},.8,contactTime+.01,false);
      const light=calls.find(([op])=>op==='light')!;
      const sheet=calls.find(([op])=>op==='drawImage')!;
      const origin=calls.filter(([op])=>op==='translate')[1];
      return {y:Number(light[2]),sheetY:Number(sheet[7]),origin};
    }
    for(let id=1;id<=frames.length;id++){
      const a=render(id,false),b=render(id,true);
      expect(b.y-a.y).toBeCloseTo(4);
      expect(a.origin).toEqual(['translate',25,27]);
      expect(b.origin).toEqual(a.origin);
      const shift=id>=5&&id<=8 ? .88 : [1,13,15,18].includes(id)?4:0;
      expect(b.sheetY-a.sheetY,frames[id-1].name).toBeCloseTo(shift);
    }
  }finally{vi.unstubAllGlobals()}
});

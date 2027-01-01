import {strict as assert} from 'node:assert';
import {appearanceFromSeed,editorConflict,editorOptions} from '../client/src/art/character/appearance';
import {renderCharacter} from '../client/src/art/character/render';
import type {Appearance} from '../client/src/art/api';

const keys=['hairStyle','accessory','skinDetail','eyeStyle','facialHair','topStyle','bottomStyle','shoeStyle'] as const;
const base=appearanceFromSeed(42,{parts:{eyes:'#29557f'}});
const options=editorOptions(base);
const pairs=keys.flatMap((first,i)=>keys.slice(i+1).map(second=>({first,second,seen:new Set<string>()})));
let count=0,frames=0;
function inspect(appearance:Appearance){
  for(const {first,second,seen} of pairs)seen.add(appearance[first]+'|'+appearance[second]);
  const costume=([undefined,'santa','witch','pumpkin','vampire'] as const)[count%5];
  count++;
  for(const dir of ['down','left','right'] as const){
    // Seated talk keeps a constant anchor regardless of tall hair and hats.
    const {buf}=renderCharacter({appearance,pose:'talk',seated:true,dir,frame:0,costume});
    frames++;
    const check=(x:number,y:number,color:number)=>{
      const i=4*(y*buf.w+x);
      const actual=buf.data[i]*65536+buf.data[i+1]*256+buf.data[i+2];
      if(actual!==color)assert.fail(JSON.stringify({appearance,dir,costume,x,y,actual,color}));
    };
    for(const x of dir==='down'?[11,12]:dir==='left'?[7,8]:[15,16])check(x,20,0x7a2e35);
    if(appearance.accessory!=='sunglasses'){
      for(const x of dir==='down'?[9,14]:[dir==='left'?8:15])check(x,18,0x29557f);
    }
  }
}
// 59 is prime and exceeds the largest catalogue. Any two distinct slopes
// traverse the complete square before reducing to the individual list sizes.
const order=59;
for(const key of keys)assert(options[key].length<=order);
for(let i=0;i<order;i++)for(let j=0;j<order;j++){
  const outfit={...base};
  keys.forEach((key,k)=>{
    const list=options[key];
    Object.assign(outfit,{[key]:list[((i+k*j)%order)%list.length]});
  });
  if(editorConflict(outfit,'accessory',outfit.accessory)){
    inspect({...outfit,accessory:'none'});
    inspect({...outfit,hairStyle:'short'});
  }else inspect(outfit);
}
let covered=0;
for(const {first,second,seen} of pairs){
  for(const a of options[first])for(const b of options[second]){
    if(first==='hairStyle'&&second==='accessory'&&editorConflict({...base,hairStyle:a as Appearance['hairStyle']},second,b))continue;
    assert(seen.has(a+'|'+b),first+' '+a+' '+second+' '+b);
    covered++;
  }
}
console.log({covered,count,frames});

// Exercise every selectable hair / accessory pair in every pose. Rotate
// frames and hand props across pairs. Compare with the same bare actor.
import {strict as assert} from 'node:assert';
import {ACCESSORIES, HAIR_STYLES, FACIAL_HAIR, eyeStyles} from '../shared/appearance';
import {appearanceFromSeed,editorConflict} from '../client/src/art/character/appearance';
import {renderCharacter,POSE_FRAMES} from '../client/src/art/character/render';
import type {Pose,HeldItem,Appearance} from '../client/src/art/api';

const props:Partial<Record<Pose,HeldItem[]>>={
  walk:['box','laptop','papers','phone','book'],stand:['coffee','water','none'],
  wait:['none','popcorn'],drink:['coffee','water'],read:['book','papers'],
  groom:['comb','lipstick','none'],rps:['rock','paper','scissors','none'],
};
const base=appearanceFromSeed(42,{parts:{eyes:'#29557f'}});
const shard=Number(process.argv[2]??0),total=Number(process.argv[3]??1);
assert(Number.isInteger(total)&&Number.isInteger(shard)&&shard>=0&&shard<total);
let pairs=0,renders=0,checked=0;
const issues=new Map<string,number>();
const sampled=new Set<string>();
for(const hairStyle of HAIR_STYLES)for(const accessory of ACCESSORIES){
  const appearance={...base,hairStyle,accessory,eyeStyle:eyeStyles[pairs%eyeStyles.length],
    facialHair:FACIAL_HAIR[pairs%FACIAL_HAIR.length]};
  if(editorConflict(appearance,'accessory',accessory))continue;
  const n=pairs++;
  if(n%total!==shard)continue;
  checked++;
  for(const pose of Object.keys(POSE_FRAMES) as Pose[]){
    const frame=n%POSE_FRAMES[pose];
    const cycle=Math.floor(n/POSE_FRAMES[pose]);
    const choices=props[pose]??['none'];
    const held=choices[cycle%choices.length];
    const seated=Math.floor(cycle/choices.length)%2===1;
    sampled.add(pose+'/'+frame+'/'+held);
    for(const dir of ['down','left','right','up'] as const){
      const paint=(item:Appearance['accessory'])=>{
        renders++;
        return renderCharacter({appearance:{...appearance,accessory:item},pose,frame,dir,held,seated}).buf;
      };
      const bare=paint('none'),worn=paint(accessory);
      const note=(reason:string)=>{
        const id=[pose,dir,reason,accessory.split('_')[0]].join('/');
        issues.set(id,(issues.get(id)??0)+1);
      };
      if(dir!=='up'&&accessory!=='sunglasses'){
        // Match counts, not fixed rows. Novelty hats lower the crown.
        const irises=(buf:typeof bare)=>{
          let found=0;
          for(let i=0;i<buf.data.length;i+=4){
            if(buf.data[i]===41&&buf.data[i+1]===85&&buf.data[i+2]===127)found++;
          }
          return found;
        };
        if(irises(worn)!==irises(bare))note('iris');
      }
      for(let y=0;y<18;y++)for(const x of [0,worn.w-1]){
        if(worn.alpha(x,y)&&!bare.alpha(x,y-1)&&!bare.alpha(x,y)&&!bare.alpha(x,y+1)){
          // A one-pixel exterior outline is allowed, but never solid art.
          if(worn.alpha(x===0?1:x-1,y)===0)note('detached edge');
        }
      }
    }
  }
}
console.log({pairs,checked,renders,actions:sampled.size,issues:Object.fromEntries(issues)});
assert.equal(issues.size,0);

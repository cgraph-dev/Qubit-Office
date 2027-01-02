// Sweep legal hairstyle / headwear combinations at every point of the run.
// Inspect before outlines because the final rim can conceal a clipped crown.
import {strict as assert} from 'node:assert';
import {ACCESSORIES, HAIR_STYLES, FACIAL_HAIR, eyeStyles} from '../shared/appearance';
import {appearanceFromSeed,editorConflict} from '../client/src/art/character/appearance';
import {renderCharacter,POSE_FRAMES} from '../client/src/art/character/render';
import {PixelBuf} from '../client/src/art/core/pixbuf';

const base=appearanceFromSeed(42,{parts:{eyes:'#29557f'}});
const gear=ACCESSORIES.filter(id=>!id.startsWith('glasses')&&id!=='sunglasses');
const failures=new Map<string,number>();
let pairs=0,renders=0;
const original=PixelBuf.prototype.outline;
let label='';
function fail(reason:string){
  const key=label+' '+reason;
  failures.set(key,(failures.get(key)??0)+1);
}
try{
  PixelBuf.prototype.outline=function(only){
    for(let x=0;x<this.w;x++)if(this.alpha(x,0)){fail('crown');break;}
    for(let y=1;y<18;y++)if(this.alpha(0,y)||this.alpha(this.w-1,y)){fail('edge');break;}
    original.call(this,only);
  };
  for(const hairStyle of HAIR_STYLES)for(const accessory of gear){
    const appearance={...base,hairStyle,accessory,eyeStyle:eyeStyles[pairs%eyeStyles.length],
      facialHair:FACIAL_HAIR[pairs%FACIAL_HAIR.length]};
    if(editorConflict(appearance,'accessory',accessory))continue;
    pairs++;
    for(const dir of ['down','up','left','right'] as const){
      label=[hairStyle,accessory,dir].join('/');
      for(let frame=0;frame<POSE_FRAMES.run;frame++){
        const {buf}=renderCharacter({appearance,pose:'run',frame,dir});
        renders++;
        const columns=dir==='down'?[9,14]:dir==='up'?[]:[dir==='left'?7:16];
        for(const x of columns){
          const iris=[11,12,13,14].some(y=>{
            const i=(y*buf.w+x)*4;
            return buf.data[i]===41&&buf.data[i+1]===85&&buf.data[i+2]===127;
          });
          if(!iris)fail('iris');
        }
      }
    }
  }
}finally{PixelBuf.prototype.outline=original;}
console.log({pairs,renders,failures:failures.size});
for(const [key,count] of failures)console.log(key,count);
assert.equal(failures.size,0);

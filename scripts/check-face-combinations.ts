// Exercise every hairstyle × facial hair × optical frame independently
// of the roster. Cycle the other choices to avoid a single default face.
import {strict as assert} from 'node:assert';
import {ACCESSORIES, FACIAL_HAIR, HAIR_STYLES, eyeStyles, skinDetails} from '../shared/appearance';
import {appearanceFromSeed, editorOptions} from '../client/src/art/character/appearance';
import {POSE_FRAMES, renderCharacter} from '../client/src/art/character/render';
import type {Appearance} from '../client/src/art/api';

const base=appearanceFromSeed(42);
const options=editorOptions(base);
const frames=ACCESSORIES.filter(id=>id.startsWith('glasses')||id==='sunglasses');
const poses=['stand','walk','run','sit','type','talk'] as const;
const samples=new Set<string>();
let combinations=0,renders=0;
for(const hairStyle of HAIR_STYLES)for(const facialHair of FACIAL_HAIR){
  const n=combinations/frames.length;
  const pose=poses[n%poses.length];
  const frame=Math.floor(n/poses.length)%POSE_FRAMES[pose];
  const appearance:Appearance={...base,hairStyle,facialHair,eyes:'#29557f',
    skin:options.skin[n%options.skin.length],hair:options.hair[n%options.hair.length],
    skinDetail:skinDetails[n%skinDetails.length],eyeStyle:eyeStyles[n%eyeStyles.length],
    accessoryColor:['#282530','#ffffff','#bc3939','#317abb','#e2ab47'][n%5]};
  samples.add(pose+'/'+frame);
  for(const dir of ['down','left','right'] as const){
    const paint=(accessory:Appearance['accessory'],blink:boolean)=>{
      renders++;
      return renderCharacter({appearance:{...appearance,accessory},pose,frame,dir,blink}).buf;
    };
    const open=paint('none',false);
    const shut=paint('none',true);
    const label=[hairStyle,facialHair,pose,frame,dir].join('/');
    const half=pose==='sit'&&frame===2;
    // The fourth, outer eyelash column sits UNDER the hinge.
    // Probe the three-column aperture relative to the moving iris.
    const centers=dir==='down'?[9,14]:[dir==='left'?8-Number(pose==='run'):15+Number(pose==='run')];
    const lens:number[]=[];
    for(const x of centers){
      const y=Array.from({length:open.h},(_,y)=>y).find(y=>{
        const i=4*(y*open.w+x);
        return open.data[i]===41&&open.data[i+1]===85&&open.data[i+2]===127;
      });
      assert(y!==undefined,label);
      for(let row=y-2;row<=y;row++)for(let col=x-1;col<=x+1;col++)lens.push(4*(row*open.w+col));
    }
    assert.equal(lens.some(i=>open.data[i]!==shut.data[i]),!half,label);
    for(const accessory of frames){
      const a=paint(accessory,false);
      const b=paint(accessory,true);
      // The clear aperture must preserve every moving eyelid pixel.
      // Opaque shades must fully conceal the blink.
      if(accessory==='sunglasses'){
        assert(a.data.every((byte,i)=>byte===b.data[i]),label+' blinking through sunglasses');
        continue;
      }
      for(const i of lens){
        for(let c=i;c<i+3;c++){
          assert.equal(a.data[c],open.data[c],label+'/'+accessory+' open at '+i/4);
          assert.equal(b.data[c],shut.data[c],label+'/'+accessory+' closed at '+i/4);
        }
      }
    }
  }
  combinations+=frames.length;
}
assert.equal(samples.size,poses.reduce((s,p)=>s+POSE_FRAMES[p],0));
console.log({combinations,renders,poseFrames:samples.size});

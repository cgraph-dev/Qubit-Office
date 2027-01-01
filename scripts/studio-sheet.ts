import {writeFileSync} from 'node:fs';
import {appearanceFromSeed,editorOptions} from '../client/src/art/character/appearance';
import {studioSample,renderCharacter,POSE_FRAMES} from '../client/src/art/character/render';

const root=process.env.CITY_FRAMES??'.';
const base=appearanceFromSeed(42,{parts:{accessory:'none',hairStyle:'short',skin:'#de9664',hair:'#392639',top:'#175879',topAccent:'#ffc45c',facialHair:'none',bottom:'#574269'}});
const keys=['skinDetail','hairStyle','facialHair','eyeStyle','topStyle','bottomStyle','shoeStyle','accessory'] as const;
const cols=15,w=26*cols,h=36*keys.length*4;
const pixels=Buffer.alloc(w*h*3);
for(const [row,key] of keys.entries()){
  for(const [i,value] of editorOptions(base)[key].entries()){
    const b=studioSample({...base,[key]:value},key);
    for(let j=0;j<b.w*b.h;j++){
      const target=((row*144+Math.floor(i/cols)*36+Math.floor(j/b.w))*w+(i%cols)*26+j%b.w)*3;
      for(let k=0;k<3;k++)pixels[target+k]=b.data[j*4+3]?b.data[4*j+k]:[43,39,66][k];
    }
  }
}
writeFileSync(root+'/styles.ppm',Buffer.concat([Buffer.from('P6\n'+w+' '+h+'\n255\n'),pixels]));
const poses=['stand','walk','run','sit','sulk'] as const;
const motion=Buffer.alloc(24*8*34*poses.length*3);
for(const [row,pose] of poses.entries())for(let i=0;i<8;i++){
  const {buf:b}=renderCharacter({appearance:{...base,hairStyle:'wavy_3',topStyle:'hoodie_3',eyeStyle:'round_3',shoeStyle:'boot_2'},dir:pose==='run'?'right':'down',pose,frame:i%POSE_FRAMES[pose]});
  for(let j=0;j<b.w*b.h;j++){
    const target=((row*34+Math.floor(j/b.w))*192+i*24+j%b.w)*3;
    for(let k=0;k<3;k++)motion[target+k]=b.data[j*4+3]?b.data[4*j+k]:[43,39,66][k];
  }
}
writeFileSync(root+'/poses.ppm',Buffer.concat([Buffer.from('P6\n192 170\n255\n'),motion]));

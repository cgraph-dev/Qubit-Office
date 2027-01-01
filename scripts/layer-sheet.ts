import {writeFileSync} from 'node:fs';
import {appearanceFromSeed} from '../client/src/art/character/appearance';
import {renderCharacter} from '../client/src/art/character/render';

const outfits=[
  ['spiky','cap_4','santa'],['ponytail','cap_12','witch'],['wavy_4','beanie_6','pumpkin'],
  ['bun_4','headphones_6','witch'],['long_1','glasses_3','santa'],['pigtails_2','earrings_6','vampire'],
  ['curly','cap_2','witch'],['afro','bow','pumpkin'],
] as const;
const w=outfits.length*24,h=6*34,image=Buffer.alloc(w*h*3);
for(const [i,[hairStyle,accessory,costume]] of outfits.entries()){
  const appearance=appearanceFromSeed(42,{parts:{hairStyle,accessory,facialHair:'mustache_2',
    skin:'#c7865f',hair:'#483044',eyes:'#29557f',accessoryColor:'#168b9a',eyeStyle:'round_2',
    topStyle:'jacket_3',bottomStyle:'pants_3',shoeStyle:'boot_2'}});
  for(let j=0;j<6;j++){
    const {buf}=renderCharacter({appearance,dir:j===1||j===4?'left':j===2?'up':'down',
      pose:j>=4?'run':'stand',frame:j>=4?2:0,costume:j>=3?costume:undefined});
    for(let y=0;y<34;y++)for(let x=0;x<24;x++)for(let k=0;k<3;k++){
      const src=4*(y*24+x);
      image[3*((j*34+y)*w+i*24+x)+k]=buf.data[src+3]?buf.data[src+k]:[171,192,209][k]+(i%2)*18;
    }
  }
}
writeFileSync((process.env.CITY_FRAMES??'.')+'/layers.ppm',Buffer.concat([Buffer.from('P6\n'+w+' '+h+'\n255\n'),image]));

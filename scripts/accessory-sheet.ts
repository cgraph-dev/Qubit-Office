import {writeFileSync} from 'node:fs';
import {appearanceFromSeed} from '../client/src/art/character/appearance';
import {renderCharacter} from '../client/src/art/character/render';
import {ACCESSORIES,cut} from '../shared/appearance';

const groups=['glasses','headphones','earrings'];
const w=24*9,h=24*groups.length*3,image=Buffer.alloc(w*h*3);
for(const [group,name] of groups.entries()){
  const items=ACCESSORIES.filter(id=>cut(id)===name);
  for(const [i,accessory] of items.entries()){
    for(const [j,dir] of (['down','left','down'] as const).entries()){
      const appearance=appearanceFromSeed(42,{parts:{hairStyle:j===2?'long_1':'buzz',accessory,
        skin:j===2?'#724333':'#e6ab83',hair:'#483044',eyes:'#29557f',accessoryColor:'#168b9a',
        eyeStyle:'round_2',facialHair:'none',skinDetail:'none'}});
      const {buf}=renderCharacter({appearance,dir,pose:j===2?'walk':'stand',frame:j===2?2:0});
      for(let y=0;y<24;y++)for(let x=0;x<24;x++)for(let k=0;k<3;k++){
        const src=4*(y*24+x);
        image[3*(((group*3+j)*24+y)*w+i*24+x)+k]=buf.data[src+3]?buf.data[src+k]:[171,192,209][k];
      }
    }
  }
}
writeFileSync((process.env.CITY_FRAMES??'.')+'/accessories.ppm',Buffer.concat([Buffer.from('P6\n'+w+' '+h+'\n255\n'),image]));

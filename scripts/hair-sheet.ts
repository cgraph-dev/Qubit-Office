import {writeFileSync} from 'node:fs';
import {HAIR_STYLES} from '../shared/appearance';
import {appearanceFromSeed} from '../client/src/art/character/appearance';
import {renderCharacter} from '../client/src/art/character/render';

const cuts=HAIR_STYLES.slice(-40);
const poses=[
  ['down','stand',0,'none'],['left','stand',0,'none'],['up','stand',0,'none'],
  ['right','run',2,'none'],['down','stand',0,'cap'],['left','sit',1,'beanie'],
] as const;
const cols=4,w=cols*poses.length*24,h=Math.ceil(cuts.length/cols)*34;
const image=Buffer.alloc(w*h*3);
for(const [i,hairStyle] of cuts.entries())for(const [j,[dir,pose,frame,accessory]] of poses.entries()){
  const appearance=appearanceFromSeed(42,{parts:{hairStyle,accessory,hair:'#483044',skin:'#e6ab83',
    facialHair:'none',top:'#175879',accessoryColor:'#ad3755'}});
  const {buf}=renderCharacter({appearance,dir,pose,frame});
  const u=(i%cols*poses.length+j)*24,v=Math.floor(i/cols)*34;
  for(let y=0;y<34;y++)for(let x=0;x<24;x++)for(let k=0;k<3;k++){
    const src=4*(y*24+x);
    image[3*((v+y)*w+u+x)+k]=buf.data[src+3]?buf.data[src+k]:[171,192,209][k]+(i%2)*18;
  }
}
writeFileSync((process.env.CITY_FRAMES??'.')+'/hair.ppm',Buffer.concat([Buffer.from('P6\n'+w+' '+h+'\n255\n'),image]));

import {writeFileSync} from 'node:fs';
import {BOTTOM_STYLES,TOP_STYLES,shoeStyles} from '../shared/appearance';
import {appearanceFromSeed} from '../client/src/art/character/appearance';
import {renderCharacter,studioSample} from '../client/src/art/character/render';

const views=[['down','stand',0],['up','stand',0],['right','run',2],['left','walk',4],['down','sit',3]] as const;
const w=5*8*24,h=8*34;
const image=Buffer.alloc(w*h*3);
for(let i=0;i<40;i++){
  const appearance=appearanceFromSeed(42,{parts:{hairStyle:'buzz',accessory:'none',facialHair:'none',
    top:'#226788',topAccent:'#ffc45c',bottom:'#665479',shoes:'#453141',
    topStyle:TOP_STYLES.at(i-40),bottomStyle:BOTTOM_STYLES.at(i-40),shoeStyle:shoeStyles[i+1]}});
  const cells=[
    ...views.map(([dir,pose,frame])=>renderCharacter({appearance,dir,pose,frame}).buf),
    ...['topStyle','bottomStyle','shoeStyle'].map(key=>studioSample(appearance,key))
  ];
  cells.forEach((b,j)=>{
    const u=(i%5*8+j)*24,v=Math.floor(i/5)*34;
    for(let y=0;y<34;y++)for(let x=0;x<24;x++)for(let k=0;k<3;k++){
      const src=4*(y*24+x);
      image[3*((v+y)*w+u+x)+k]=b.data[src+3]?b.data[src+k]:[171,192,209][k]+(i%2)*18;
    }
  });
}
writeFileSync((process.env.CITY_FRAMES??'.')+'/outfits.ppm',Buffer.concat([Buffer.from('P6\n'+w+' '+h+'\n255\n'),image]));

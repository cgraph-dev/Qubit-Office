import {writeFileSync} from 'node:fs';
import {appearanceFromSeed} from '../client/src/art/character/appearance';
import {renderCharacter} from '../client/src/art/character/render';
import {skinDetails,eyeStyles,FACIAL_HAIR,ACCESSORIES} from '../shared/appearance';

const groups={skinDetail:skinDetails.slice(1),eyeStyle:eyeStyles.slice(1),
  facialHair:FACIAL_HAIR.slice(-40),accessory:ACCESSORIES.slice(-50)};
const cheeks=process.argv.includes('--cheeks');
const views=cheeks ? [['down','stand'],['left','talk'],['right','talk'],['down','run']] as const : process.argv.includes('--motion') ? [['down','walk'],['left','run'],['right','run']] as const : [['down','stand'],['left','talk'],['down','laugh']] as const;
for(const [key,items] of Object.entries(groups)){
  if(cheeks&&key!=='skinDetail')continue;
  const w=5*views.length*24,h=Math.ceil(items.length/5)*24;
  const image=Buffer.alloc(w*h*3);
  items.forEach((value,i)=>views.forEach(([dir,pose],j)=>{
    const appearance=appearanceFromSeed(42,{parts:{hairStyle:'buzz',accessory:'none',facialHair:'none',
      skin:'#d29874',hair:'#483044',eyes:'#29557f',accessoryColor:'#168b9a',
      ...(cheeks?{skin:['#5a3623','#d29874','#ffe2cc'][Math.floor(i/5)%3],
        hairStyle:'short' as const,...(j===3?{accessory:'glasses_1' as const,facialHair:'goatee_5' as const}:{})}:{}),
      [key]:value}});
    const {buf}=renderCharacter({appearance,dir,pose,frame:pose==='run'?j*2:0});
    const u=(i%5*views.length+j)*24,v=Math.floor(i/5)*24;
    for(let y=0;y<24;y++)for(let x=0;x<24;x++)for(let k=0;k<3;k++){
      const src=4*(y*24+x);
      image[3*((v+y)*w+u+x)+k]=buf.data[src+3]?buf.data[src+k]:[171,192,209][k]+(i%2)*18;
    }
  }));
  writeFileSync((process.env.CITY_FRAMES??'.')+'/'+key+'.ppm',Buffer.concat([Buffer.from('P6\n'+w+' '+h+'\n255\n'),image]));
}

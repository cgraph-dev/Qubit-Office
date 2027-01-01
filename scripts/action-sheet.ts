import {writeFileSync} from 'node:fs';
import {appearanceFromSeed} from '../client/src/art/character/appearance';
import {renderCharacter} from '../client/src/art/character/render';

const actions=process.argv.includes('--social') ? [
  ['groom','comb'],['groom','lipstick'],['game','controller'],['rps','none'],
  ['rps','rock'],['rps','scissors'],['rps','paper'],['laugh','none'],
  ['sulk','none'],['talk','none'],['wait','none'],['read','phone'],
] as const : [
  ['drink','coffee'],['drink','water'],['read','book'],['read','phone'],
  ['walk','box'],['run','laptop'],['use','phone'],['play','paddle'],
  ['wait','popcorn'],['cheer','none'],['walk','papers'],['walk','coffee'],
  ['stretch','none'],['raise_hand','none'],['type','none'],['sulk','none'],
] as const;
const w=8*24,h=actions.length*34,image=Buffer.alloc(w*h*3);
const appearance=appearanceFromSeed(42,{parts:{hairStyle:'wavy_4',accessory:'glasses_5',facialHair:'mustache_2',
  skin:'#c7865f',hair:'#483044',eyes:'#29557f',accessoryColor:'#168b9a',eyeStyle:'round_2',
  topStyle:'jacket_3',bottomStyle:'pants_3',shoeStyle:'boot_2',top:'#175879',topAccent:'#ffc45c'}});
for(const [i,[pose,held]] of actions.entries()){
  for(const [j,dir] of (['down','down','left','left','up','up','right','right'] as const).entries()){
    const {buf}=renderCharacter({appearance,dir,pose,held,frame:j%2,seated:j>=6});
    for(let y=0;y<34;y++)for(let x=0;x<24;x++)for(let k=0;k<3;k++){
      const src=4*(y*24+x);
      image[3*((i*34+y)*w+j*24+x)+k]=buf.data[src+3]?buf.data[src+k]:[171,192,209][k]+(i%2)*18;
    }
  }
}
writeFileSync((process.env.CITY_FRAMES??'.')+'/actions.ppm',Buffer.concat([Buffer.from('P6\n'+w+' '+h+'\n255\n'),image]));

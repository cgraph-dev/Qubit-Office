import {writeFileSync} from 'node:fs';
import {appearanceFromSeed} from '../client/src/art/character/appearance';
import {renderCharacter} from '../client/src/art/character/render';

const outfits=[
 {hairStyle:'short',accessory:'none',facialHair:'none',skin:'#784731'},
 {hairStyle:'bob_2',accessory:'glasses_5',facialHair:'goatee_4',skin:'#e6ab83',eyeStyle:'round_3',skinDetail:'scar_2'},
 {hairStyle:'curly_4',accessory:'earrings_2',facialHair:'none',skin:'#5a3623',eyeStyle:'bold_4',skinDetail:'star_8'},
 {hairStyle:'wavy',accessory:'headphones_3',facialHair:'beard_9',skin:'#ffe2cc',eyeStyle:'soft_5',skinDetail:'paint_1'},
 {hairStyle:'buzz',accessory:'glasses',facialHair:'stubble',skin:'#9a6444'},
 {hairStyle:'side_part_3',accessory:'none',facialHair:'mustache_8',skin:'#d69f78',eyeStyle:'sharp_1',skinDetail:'freckles_5'},
 {hairStyle:'long_2',accessory:'none',facialHair:'none',skin:'#ffe2cc',eyeStyle:'sleepy_2',skinDetail:'blush_3'},
 {hairStyle:'bald',accessory:'none',facialHair:'beard',skin:'#9a6444'},
] as const;
const expressions=process.argv.includes('--expressions');
const poses=expressions?(['talk','talk','laugh','laugh','sulk','sulk','talk','laugh','laugh','sulk','sulk'] as const):['stand','stand','talk','laugh','sulk','stand','talk','stand'] as const;
const w=24*poses.length,h=24*outfits.length;
const img=Buffer.alloc(w*h*3);
for(const [row,parts] of outfits.entries())for(const [i,pose] of poses.entries()){
 const appearance={...appearanceFromSeed(row+35),...parts,hair:'#423042',eyes:'#29557f',accessoryColor:'#598793'};
 const {buf:b}=renderCharacter({appearance,pose,frame:expressions?Number([1,3,5,8,10].includes(i)):0,
   dir:expressions?(i<6?'down':'left'):i<5?'down':i===7?'right':'left',blink:!expressions&&i===1});
 for(let y=0;y<24;y++)for(let x=0;x<24;x++)for(let k=0;k<3;k++){
   const j=4*(y*24+x);
   img[3*((row*24+y)*w+24*i+x)+k]=b.data[j+3]?b.data[j+k]:[55,52,84][k];
 }
}
writeFileSync((process.env.CITY_FRAMES??'.')+(expressions?'/expressions.ppm':'/faces.ppm'),Buffer.concat([Buffer.from('P6\n'+w+' '+h+'\n255\n'),img]));

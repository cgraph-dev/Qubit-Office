import {writeFileSync} from 'node:fs';
import {appearanceFromSeed} from '../client/src/art/character/appearance';
import {renderCharacter} from '../client/src/art/character/render';
import {BOTTOM_STYLES,shoeStyles} from '../shared/appearance';

// Same shoes and dyes across the gait, including the raised seated toe.
const views=[
  ['stand','down',0],['stand','up',0],['stand','left',0],
  ['sit','down',0],['sit','down',3],['sit','left',0],['sit','left',3],
  ['walk','left',1],['walk','left',3],['run','left',1],['run','left',5],['run','right',7],
] as const;
const bottoms=process.argv.includes('--bottoms');
const samples=bottoms
  ? [...BOTTOM_STYLES.slice(0,6),...BOTTOM_STYLES.slice(9,12),...BOTTOM_STYLES.slice(21,24),...BOTTOM_STYLES.slice(-4)]
      .map(bottomStyle=>({bottomStyle,shoeStyle:'sneaker_1' as const}))
  : [...shoeStyles.slice(0,6),...shoeStyles.slice(21,26)]
      .map(shoeStyle=>({bottomStyle:'pants_3' as const,shoeStyle}));
const w=24*views.length,h=14*samples.length;
const pixels=Buffer.alloc(w*h*3);
for(const [row,parts] of samples.entries()){
  const appearance=appearanceFromSeed(42,{parts:{...parts,bottom:'#435778',
    shoes:'#754434',top:'#167a90',topAccent:'#eda044'}});
  for(const [col,[pose,dir,frame]] of views.entries()){
    const {buf}=renderCharacter({appearance,pose,dir,frame});
    for(let y=0;y<14;y++)for(let x=0;x<24;x++){
      const index=4*((20+y)*24+x);
      const target=3*((row*14+y)*w+col*24+x);
      for(let k=0;k<3;k++)pixels[target+k]=buf.data[index+3]>128?buf.data[index+k]:[171,192,209][k]+(row%2)*18;
    }
  }
}
writeFileSync((process.env.CITY_FRAMES??'.')+(bottoms?'/bottoms.ppm':'/footwear.ppm'),
  Buffer.concat([Buffer.from('P6\n'+w+' '+h+'\n255\n'),pixels]));

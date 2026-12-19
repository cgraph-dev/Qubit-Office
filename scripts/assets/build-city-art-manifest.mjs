import {mkdir,writeFile} from 'node:fs/promises';
import {CITY_ART_MANIFEST,CITY_ART_MANIFEST_VERSION} from '../../shared/city-art-manifest.ts';

const required=['coast','grove','theatre','studio','crystal','transit','civic','hearth'];
for(const style of required){
  const pack=CITY_ART_MANIFEST[style];
  if(!pack||pack.palette.length!==4||pack.furniture.length<4||pack.materials.length<3||pack.particles.length<2||pack.sounds.length<2||pack.roomFx.length<2)
    throw Error('Incomplete City art pack '+style);
}
await mkdir('client/public/assets',{recursive:true});
await writeFile('client/public/assets/city-art-manifest.json',JSON.stringify({version:CITY_ART_MANIFEST_VERSION,styles:CITY_ART_MANIFEST},null,2)+'\n');
console.log('City art packs',required.length,'version',CITY_ART_MANIFEST_VERSION);

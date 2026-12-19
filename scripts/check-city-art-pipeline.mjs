import {readFile} from 'node:fs/promises';
const data=JSON.parse(await readFile('client/public/assets/city-art-manifest.json','utf8'));
const styles=Object.entries(data.styles);
if(data.version!=='2026.12.19.1'||styles.length!==8)throw Error('City art manifest incomplete');
for(const [name,pack] of styles){
  for(const key of ['furniture','materials','particles','sounds','roomFx'])if(!Array.isArray(pack[key])||pack[key].length<2)throw Error(name+' missing '+key);
}
console.log('City art pipeline valid ·',styles.length,'themes ·',data.version);

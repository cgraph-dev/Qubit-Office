import assert from 'node:assert/strict';
import {tsImport} from 'tsx/esm/api';
const {CITY_ART_MANIFEST, CITY_ART_MANIFEST_VERSION} = await tsImport('../shared/city-art-manifest.ts',import.meta.url);
import {readFile} from 'node:fs/promises';
const data=JSON.parse(await readFile('client/public/assets/city-art-manifest.json','utf8'));
const styles=Object.entries(data.styles);
assert.equal(styles.length,8);
assert.deepEqual(data,{version:CITY_ART_MANIFEST_VERSION,styles:CITY_ART_MANIFEST},
  'Stale City art pack. Run node --import tsx scripts/assets/build-city-art-manifest.mjs');
for(const [name,pack] of styles){
  for(const key of ['furniture','materials','particles','sounds','roomFx'])if(!Array.isArray(pack[key])||pack[key].length<2)throw Error(name+' missing '+key);
}
console.log('City art pipeline valid ·',styles.length,'themes ·',data.version);

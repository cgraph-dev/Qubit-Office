import { transformSync } from 'esbuild';
import { readFileSync } from 'node:fs';
import * as bay from '../client/src/ui/town/harbor';
import * as classic from '../client/src/ui/town/streets';
import { floorsFor } from '../client/src/ui/town/floors';
import { repertoire } from '../client/src/ui/town/repertoire';
import { catalog, auditTown } from '../client/src/world/town/catalog';

// Object literals erase a duplicate key before the route validator can see it.
for (const file of ['harbor','streets']) {
  const sourcefile = 'client/src/ui/town/' + file + '.ts';
  transformSync(readFileSync(sourcefile,'utf8'), {
    sourcefile, loader: 'ts', logOverride: { 'duplicate-object-key': 'error' },
  });
}

for (const [name, map] of [['harbor',bay],['classic',classic]] as const) {
  const places = catalog(map.lots, floorsFor, repertoire());
  const lanes = map === bay ? bay.laneCatalog : classic.roads.map(y => ({id:'road:'+y, path:'M0 '+y+' H'+classic.width}));
  const errors = auditTown(places, lanes, map.directions);
  const other = map === bay ? classic : bay;
  for (const {id} of places) if (!Object.hasOwn(other.lots,id)) errors.push('Missing on alternate map ' + id);
  if (errors.length) throw Error(name + '\n' + errors.join('\n'));
  console.log(name, places.length, 'places,', places.flatMap(p => p.floors).length, 'floors,',
    lanes.length, 'lanes,', places.flatMap(p => p.activities).length, 'activities');
}

import { expect, it } from 'vitest';
import { auditTown, catalog, type Lot } from './catalog';
import { floorsFor, ensureFloors } from '../../ui/town/floors';
import { restore } from '../../ui/town/desks';
import { repertoire } from '../../ui/town/repertoire';

const lots: Record<string, Lot> = {tower:[0,0,8,8], hotel:[8,8,8,8]};
const cues = repertoire().filter(c => c[0] === 'hotel');

it('preserves existing floor keys, desks and notes when migrating a partial hotel', () => {
  const saved = restore('[["hotel:1",{"place":"hotel","title":"Admin","notes":["Plan","",""],"desks":["sam","",""]}]]');
  ensureFloors(saved, 'hotel');
  const hotel = catalog(lots,floorsFor,cues)[1];
  expect(hotel.floors.map(f => f.key)).toEqual(['hotel:0','hotel:1','hotel:2','hotel:service:island']);
  expect(saved.size).toBe(4);
  expect(saved.get(hotel.floors[1].key)).toMatchObject({notes:['Plan','',''],desks:['sam','','']});
  expect(hotel.activities.length).toBeGreaterThan(0);
  expect(catalog({hotel:[32,64,16,16]},floorsFor,[...cues].reverse())[0].activities.reverse()).toEqual(hotel.activities);
});

it('reports a blocked return even if the outbound path works, a missing floor and a duplicated action', () => {
  const places = catalog(lots,floorsFor,[...cues,cues[0]]);
  places[1].floors.shift();
  const issues = auditTown(places,[],(x,_y,u,v) => x ? [] : [u,v]);
  expect(issues).toContain('Unreachable hotel:gate → tower:gate');
  expect(issues).toContain('Missing landing hotel:gate');
  expect(issues).toContain('Duplicate or empty ID ' + places[1].activities[0].id);
});

import {expect,it} from 'vitest';
import {crests,venueDye} from './venueCrests';
import {exhibits} from '../layout/venue';

it('provides a distinct 7×7 crest and furniture palette for every venue',()=>{
  const keys=Object.keys(exhibits);
  expect(new Set(keys.map(venueDye)).size).toBe(keys.length);
  expect(new Set(Object.values(crests).map(rows=>rows.join(','))).size).toBe(keys.length);
  for(const rows of Object.values(crests)){
    expect(rows.length).toBe(7);
    expect(rows.every(row=>Number.isInteger(row)&&row>=0&&row<=127)).toBe(true);
  }
  for(const key of keys)expect(venueDye(key)).toMatch(/^[a-f0-9]{6} [a-f0-9]{6}$/);
});

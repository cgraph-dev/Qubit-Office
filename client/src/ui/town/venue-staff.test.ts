import {it,expect} from 'vitest';
import {exhibits} from '../../world/layout/venue';
import {venueStaff} from './venue-staff';
it('restores distinctive staff portraits and duties when a host is reassigned',()=>{
  const uniforms=new Set<string>();
  for(const site of Object.keys(exhibits)){
    const cast=[0,1,2].map(slot=>venueStaff(site,slot));
    expect(new Set(cast.map(a=>a.role)).size).toBe(3);
    expect(new Set(cast.map(a=>JSON.stringify(a.parts))).size).toBe(3);
    uniforms.add(JSON.stringify(cast[0].parts));
    for(const [slot,a] of cast.entries()){
      expect(venueStaff(site,slot,a.name)).toEqual(a);
      expect(a.id).toBe('venue-host/'+site+'/'+slot);
    }
  }
  expect(uniforms.size).toBe(8);
});

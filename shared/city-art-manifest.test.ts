import {describe,expect,it} from 'vitest';
import {CITY_ART_MANIFEST,roomArtVariant} from './city-art-manifest';

describe('City art manifest',()=>{
  it('covers every room style with complete families',()=>{
    expect(Object.keys(CITY_ART_MANIFEST)).toHaveLength(8);
    for(const pack of Object.values(CITY_ART_MANIFEST)){
      expect(pack.furniture.length).toBeGreaterThanOrEqual(4);
      expect(pack.particles.length).toBeGreaterThanOrEqual(2);
      expect(pack.sounds.length).toBeGreaterThanOrEqual(2);
    }
  });
  it('gives stable room-specific variants',()=>{
    const a=roomArtVariant('exchange/floor/trading','studio');
    expect(roomArtVariant('exchange/floor/trading','studio')).toEqual(a);
    expect(roomArtVariant('exchange/floor/vault','studio')).not.toEqual(a);
  });
});

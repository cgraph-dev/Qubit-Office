import {describe,expect,it} from 'vitest';
import {cityUseCases} from './city-world-logic';
describe('City use cases',()=>it('defines real work rooms',()=>{
  for(const item of Object.values(cityUseCases)){expect(item.purpose.length).toBeGreaterThan(20);expect(item.roles.length).toBe(3);expect(item.outputs.length).toBeGreaterThan(0);}
}));

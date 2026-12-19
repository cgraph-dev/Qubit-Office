import {describe,expect,it} from 'vitest';
import {cityDepartments,cityPlaceLogic} from './city-world-logic';
describe('City world logic',()=>{
  it('gives every public place one department and purpose',()=>{
    const places=Object.values(cityDepartments).flat();
    expect(new Set(places).size).toBe(places.length);
    for(const place of places){const logic=cityPlaceLogic(place);expect(logic.purpose.length).toBeGreaterThan(20);expect(logic.interactions.length).toBeGreaterThanOrEqual(3);}
  });
});

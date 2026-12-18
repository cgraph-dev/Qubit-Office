import {describe,it,expect} from 'vitest';
import {staffOffice,type Member} from '../shared/city-team';
import {inspectOffice} from './city-worker';

const visitor:Member={name:'Lee',role:'Reviewer',id:'resident/Lee',skills:['omc/reviews']};
describe('city staffing',()=>{
  it('prefers the incumbent over an available visitor',()=>{
    const hire={...visitor,name:'Kim',id:'resident/Kim',office:'school'};
    expect(staffOffice([visitor,hire],'school','omc/reviews','Review')).toEqual(hire);
  });
  it('does not reassign another office or a live session',()=>{
    expect(staffOffice([{...visitor,office:'bank'},{...visitor,id:'codex'}],'school','omc/reviews','Review')).toBeUndefined();
  });
  it('adds a specialty without losing the previous one',()=>{
    expect(staffOffice([visitor],'school','star/flashcards','Flashcards')).toMatchObject({
      office:'school',skills:['star/flashcards','omc/reviews'],role:'Flashcards'
    });
    expect(visitor.skills).toEqual(['omc/reviews']);
  });
  it('rejects arbitrary inspection commands',async()=>{
    await expect(inspectOffice('status;touch marker' as never)).rejects.toThrow('Unknown inspection');
  });
});

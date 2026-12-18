import {it,expect} from 'vitest';
import {routineWindow,validWindow} from './routine-window';
import type {Routine,TeamJob} from './city-team';
const rule:Routine={enabled:true,office:'studio',skill:'omc/reviews',brief:'test',minutes:60,next:1,daily:1,zone:'Europe/Bucharest',quietStart:'22:00',quietEnd:'06:00'};
const at=Date.parse('2026-12-18T19:00Z');
it('enforces midnight-spanning quiet hours and local calendar days',()=>{
  const past={routine:'room/studio',at,state:'accepted'} as TeamJob;
  expect(routineWindow(rule,[past],at)).toBe('Daily limit reached');
  expect(routineWindow(rule,[],at+3600000)).toBe('Quiet hours');
  expect(routineWindow(rule,[past],at+9*3600000)).toBe('Due');
  expect(routineWindow(rule,[{...past,state:'ready'}],at+9*3600000)).toMatch(/review/);
  expect(validWindow({zone:'Invalid/Local'})).toBe(false);
  expect(validWindow({daily:0})).toBe(false);
  expect(validWindow({quietStart:'12:00'})).toBe(false);
});

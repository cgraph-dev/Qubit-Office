import {it,expect} from 'vitest';
import {exhibits} from './venue';
import {briefing,hostRole} from './briefings';
it('gives every destination its own incident, evidence and three distinct duties',()=>{
  const stories=new Set<string>();
  for(const id of Object.keys(exhibits)){
    const row=briefing(id)!;
    expect(row,id).toBeDefined();
    expect(row.clue.length).toBeGreaterThan(15);
    expect(row.options[row.safe]).toBeTruthy();
    expect(new Set([0,1,2].map(n=>hostRole(id,n))).size).toBe(3);
    stories.add(row.incident);
  }
  expect(stories.size).toBe(Object.keys(exhibits).length);
  expect(briefing('constructor')).toBeUndefined();
});

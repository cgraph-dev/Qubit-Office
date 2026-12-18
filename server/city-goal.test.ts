import {it,expect} from 'vitest';
import {contract,deliverable,formats} from '../shared/city-deliverables';
import {measure,parsePlan} from './city-goal';
import catalog from '../scripts/city-skills.lock.json';

it('routes every pinned skill through a local output contract',()=>{
  expect([...formats.keys()].sort()).toEqual(Object.keys(catalog).sort());
  expect(formats.size).toBe(122);
  for(const key of formats.keys()){
    expect(contract(key)).toBeTruthy();
    const file=deliverable(key,'2027-01-03T11:00Z','Question | Answer\n1 | 2',1,'local');
    expect(file.name).toContain(key.split('/')[1]);
    expect(file.text.trim().length).toBeGreaterThan(0);
  }
});
it('exports inert pages, spreadsheet cells, calendar reminders and unsent drafts',()=>{
  const output=(key:string,value:string)=>deliverable('star/'+key,'2027-01-03T11:00Z',value,0,'check').text;
  expect(output('publish-site','## Test\n<script>alert(1)</script>')).not.toContain('<script>');
  expect(output('flashcards','1 | =SUM(A1)')).toContain("'=SUM(A1)");
  expect(output('calendar-scheduling','Standup')).toContain('DTSTART:20270103T110000Z');
  expect(output('cold-email','Proposal\nDraft')).toContain('X-Unsent: 1');
});
it('calculates evidence from supplied data without fetching unknown links',()=>{
  expect(JSON.parse(measure('star/cost-audit','service,amount\nA,3.8\nB,1.2')).columns[1].total).toBe(5);
  expect(JSON.parse(measure('star/accessibility-audit','<img><img alt="">')).missingAlt).toBe(1);
  expect(JSON.parse(measure('star/feed-watch','https://a.com https://b.com','https://a.com')).newUrls).toEqual(['https://b.com']);
});
it('rejects invented skills and invalid plans',()=>{
  expect(()=>parsePlan('{"steps":[]}')).toThrow();
  expect(()=>parsePlan('{"steps":[{"skill":"star/unknown","task":"x"}]}')).toThrow();
  expect(parsePlan('{"steps":[{"skill":"star/flashcards","task":"x"}]}')[0].skill).toBe('star/flashcards');
});

it('resolves catalog names with or without a source prefix',()=>{
  expect(parsePlan(JSON.stringify({steps:[{skill:'flashcards',task:'Review'}]}))).toEqual([{skill:'star/flashcards',task:'Review'}]);
});

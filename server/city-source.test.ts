import {expect,it} from 'vitest';
import {createHash} from 'node:crypto';
import type {Team} from '../shared/city-team';
import {citySources} from './city-source';
const text='Approved source';
const sha256=createHash('sha256').update(text).digest('hex');
const ref='Source: city://job/abc/a.md\nSHA-256: '+sha256+'\nReceipt: proof';
function data():Team{
  return {version:1,members:[],jobs:[{id:'abc',at:1,brief:'Review',state:'accepted',channel:'dm/Lee',members:[],
    outputs:[{member:'Lee',model:'test',receipt:'proof',answer:text,file:{text,name:'a.md',sha256}}]}]};
}
it('pins source, workspace, DM recipient, receipt and file bytes',()=>{
  const team=data();
  const read=(query=ref)=>citySources(team,'owner','dm/Lee',query);
  expect(read()).toContain(text);
  expect(()=>citySources({...team,jobs:[]},'owner','dm/Lee',ref)).toThrow();
  expect(()=>citySources(team,'guest','dm/Lee',ref)).toThrow();
  expect(()=>citySources(team,'owner','room/school',ref)).toThrow();
  expect(()=>read(ref.replace('abc','../abc'))).toThrow();
  expect(()=>read(ref.replace('proof','other'))).toThrow();
  team.jobs[0].outputs[0].file!.text='changed';
  expect(()=>read()).toThrow();
});
it('withdrawal prevents reuse even for a draft created before withdrawal',()=>{
  const team=data();
  team.jobs[0].channel='room/school';
  expect(citySources(team,'owner','dm/Lee',ref)).toContain(text);
  team.jobs[0].withdrawnAt=12;
  expect(()=>citySources(team,'owner','dm/Lee',ref)).toThrow();
});

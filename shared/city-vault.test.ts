import {expect,it} from 'vitest';
import {previewNote,vaultFiles} from './city-vault';
import type {TeamJob} from './city-team';
async function sample(text='~~~\n![[private]]'):Promise<TeamJob>{
  return {id:'abc-123',at:1,brief:'Audit',channel:'room/test',members:[],state:'accepted',review:'Accepted',
    outputs:[{member:'x',answer:text,model:'local',receipt:'sha256:'+'b'.repeat(64),
      file:{text,name:'../unsafe',sha256:Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))),b=>b.toString(16).padStart(2,'0')).join('')}}]};
}
it('resolves both vault links and detects changes without importing them',async()=>{
  const files=await vaultFiles(await sample(),0);
  const [report,decision,canvas,base]=[...files.keys()];
  expect(report).not.toContain('/');
  expect(files.get(report)).toContain('~~~~text');
  expect(files.get(decision)).toContain('[['+report.slice(0,-3)+']]');
  expect(files.get(report)).toContain('[['+decision.slice(0,-3)+']]');
  expect(JSON.parse(files.get(canvas)!).nodes.map((n:{file:string})=>n.file)).toEqual([decision,report]);
  expect(files.get(base)).toContain(base.slice(0,-5));
  expect(previewNote(files,report,files.get(report)!)).toMatch(/Matches/);
  expect(previewNote(files,report,'different')).toMatch(/Conflict on line 1/);
  expect(previewNote(files,'../'+report,'')).toMatch(/Different source/);
});
it('refuses tampered files, unapproved work and sensitive notes',async()=>{
  const job=await sample();
  job.outputs[0].file!.text='changed';
  await expect(vaultFiles(job,0)).rejects.toThrow('Source changed');
  await expect(vaultFiles({...await sample(),state:'ready'},0)).rejects.toThrow('Unavailable');
  await expect(vaultFiles(await sample('passport: AB123456'),0)).rejects.toThrow('Sensitive');
});

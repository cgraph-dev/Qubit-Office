import {it,expect,vi} from 'vitest';
import {mkdtemp,rm,writeFile,readFile,appendFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import type {TeamJob} from '../shared/city-team';
import {persistCityMemory,revokeCityMemory,forkCityMemory} from './city-memory';

it('merges appended notes, splits competing edits and revokes only generated content',async()=>{
  const root=await mkdtemp(join(tmpdir(),'office-vault-'));
  vi.stubEnv('QUBIT_OFFICE_OBSIDIAN_VAULT',root);
  const save=(answer:string)=>persistCityMemory(root,{id:'abc',brief:'Plan',state:'accepted',outputs:[{answer}]} as TeamJob);
  const path=join(root,'Qubit-City','abc.md');
  const fork=join(root,'Qubit-City','abc-accepted.md');
  try{
    expect(await save('Version one')).toBe('created');
    await appendFile(path,'My notes');
    expect(await save('Version two')).toBe('merged');
    expect(await readFile(path,'utf8')).toContain('Version two\nMy notes');
    await writeFile(path,'Edited independently');
    expect(await save('Version three')).toBe('conflict');
    await forkCityMemory(root,'abc');
    expect(await readFile(fork,'utf8')).toContain('Version three');
    expect(await revokeCityMemory(root,'abc')).toBe('conflict');
    expect(await readFile(path,'utf8')).toBe('Edited independently');
    await expect(readFile(fork)).rejects.toMatchObject({code:'ENOENT'});
  }finally{vi.unstubAllEnvs();await rm(root,{recursive:true,force:true});}
});

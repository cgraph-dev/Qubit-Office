import {describe,it,expect} from 'vitest';
import {mkdtemp,rm,mkdir,symlink,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {randomUUID} from 'node:crypto';
import {mansion} from './mansion';

describe('Mansion owner boundary',()=>{
  it('refuses traversal, worker commands and linked tenants before invoking Qubit',async()=>{
    const root=await mkdtemp(join(tmpdir(),'office-scope-'));
    const id=randomUUID(),key=randomUUID();
    try{
      await expect(mansion(root,'../other',key,{kind:'read'})).rejects.toThrow('access');
      await expect(mansion(root,id,key,{kind:'drain'})).rejects.toThrow('command');
      await mkdir(join(root,'mansion'),{mode:0o700});
      await symlink(root,join(root,'mansion',id));
      await expect(mansion(root,id,key,{kind:'read'})).rejects.toThrow('unsafe');
      const other=randomUUID();
      await mkdir(join(root,'mansion',other),{mode:0o700});
      await writeFile(join(root,'mansion',other,'owner.sha256'),'revoked');
      await expect(mansion(root,other,key,{kind:'read'})).rejects.toThrow('owner');
    }finally{await rm(root,{recursive:true,force:true});}
  });
});

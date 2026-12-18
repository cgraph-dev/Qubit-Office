// Local administration only. The HTTP client never writes the project allowlist.
import { readFile, mkdir, rename, rm, writeFile, realpath, lstat } from 'node:fs/promises';
import { join, isAbsolute, dirname, relative, sep } from 'node:path';
import { randomUUID } from 'node:crypto';
import { companyId, departmentIds } from '../shared/companies';

export async function registerProject(file:string, args:string[]) {
  const [action,id,workspace,folder,...bindings]=args;
  if(!file || !isAbsolute(file) || !companyId.test(id) || !['link','unlink'].includes(action)) throw Error('Expected link or unlink, project map and company UUID');
  await mkdir(dirname(file),{recursive:true,mode:0o700});
  const lock=file+'.lock',temp=join(dirname(file),randomUUID()+'.tmp');
  await mkdir(lock,{mode:0o700});
  try {
    let map:Record<string,{workspace:string;root:string;folders:Record<string,string>} >={};
    try {
      const info=await lstat(file);
      if(!info.isFile() || info.size>262144) throw Error('Invalid map');
      map=JSON.parse(await readFile(file,'utf8'));
      if(!map || Array.isArray(map) || typeof map!=='object') throw Error('Invalid map');
    } catch(e) {if((e as NodeJS.ErrnoException).code!=='ENOENT') throw e;}
    if(action==='unlink'){
      if(args.length!==2 || !map[id]) throw Error('Unknown project');
      delete map[id];
    } else {
      if(!workspace?.trim() || !folder || !isAbsolute(folder) || !bindings.length) throw Error('Expected workspace, absolute root and seat=folder');
      const root=await realpath(folder);
      if(root===sep || !(await lstat(root)).isDirectory()) throw Error('Invalid root');
      const inside=(a:string,b:string)=>{const s=relative(a,b);return s!=='..' && !s.startsWith('..'+sep) && !isAbsolute(s);};
      for(const [key,value] of Object.entries(map)) {
        const path=await realpath(value.root);
        if(key===id && (path!==root || value.workspace!==workspace)) throw Error('Unlink the old project first');
        if(key!==id && (inside(root,path)||inside(path,root))) throw Error('Company roots overlap');
      }
      const folders:Record<string,string>={};
      for(const pair of bindings){
        const index=pair.indexOf('='),seat=pair.slice(0,index),part=pair.slice(index+1);
        if(index<1 || !['assistant',...departmentIds].includes(seat) || folders[seat] || !part ||
          isAbsolute(part) || part.split(/[\\/]/).includes('..')) throw Error('Invalid seat or path');
        const target=await realpath(join(root,part));
        if(!inside(root,target) || !(await lstat(target)).isDirectory()) throw Error('Folder escapes root');
        folders[seat]=relative(root,target)||'.';
      }
      map[id]={root,workspace,folders};
    }
    const data=JSON.stringify(map,null,2)+'\n';
    if(Buffer.byteLength(data)>262144) throw Error('Map too large');
    await writeFile(temp,data,{flag:'wx',mode:0o600,flush:true});
    await rename(temp,file);
  } finally {await rm(temp,{force:true});await rm(lock,{recursive:true,force:true});}
}

if(process.argv[1]?.endsWith('/island-factory.ts')) registerProject(process.env.QUBIT_OFFICE_ISLAND_PROJECTS??'',process.argv.slice(2))
  .then(()=>console.log('Factory mapping saved. Reopen HQ.'))
  .catch(e=>{console.error(e.message);process.exitCode=1;});

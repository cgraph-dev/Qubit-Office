import { constants } from 'node:fs';
import { open, realpath, readdir, stat } from 'node:fs/promises';
import { isAbsolute, join, relative, sep } from 'node:path';
import type { Company, IslandSeat } from '../shared/companies';
import { maskSecrets } from '../shared/activity';

const inside = (root:string, folder:string) => {
  const part = relative(root, folder);
  return part !== '..' && !part.startsWith('..'+sep) && !isAbsolute(part);
};

// The server owner supplies an allowlist. Company forms cannot name arbitrary paths.
export async function projectFolders(company:Company) {
  const path = process.env.QUBIT_OFFICE_ISLAND_PROJECTS;
  const folders: Partial<Record<IslandSeat,string>> = {};
  if (!path) return folders;
  if (!isAbsolute(path)) throw Error('project map');
  const map = await open(path, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
  try {
    const meta = await map.stat();
    if (!meta.isFile() || meta.size > 262144) throw Error('project map');
    const config = JSON.parse(await map.readFile('utf8'));
    const row = config[company.id];
    if (!row) return folders;
    if (!isAbsolute(row.root) || row.workspace !== company.workspace) throw Error('workspace');
    const root = await realpath(row.root);
    if (root === sep) throw Error('root');
    for (const [id, other] of Object.entries(config)) {
      if (id === company.id) continue;
      const path = (other as {root:string}).root;
      if (!isAbsolute(path)) throw Error('root');
      const outside = await realpath(path);
      if (inside(root,outside) || inside(outside,root)) throw Error('overlap');
    }
    for (const [key,part] of Object.entries(row.folders)) {
      if (key !== 'assistant' && !company.departments.some(d=>d.enabled && d.place===key)) continue;
      if (typeof part !== 'string' || isAbsolute(part) || part.split(/[\\/]/).includes('..')) throw Error('scope');
      const dir = await realpath(join(root,part));
      if (!inside(root,dir) || !(await stat(dir)).isDirectory()) throw Error('scope');
      folders[key as IslandSeat] = dir;
    }
    return folders;
  } finally { await map.close(); }
}

export async function projectSearch(company:Company, query:string) {
  const folders = await projectFolders(company);
  const hits: { file:string; line:number; text:string; modified:string }[] = [];
  if (query.trim()) for (const dir of new Set(Object.values(folders))) {
    for (const f of (await readdir(dir,{withFileTypes:true})).slice(0,200)) {
      if (!f.isFile() || f.name.startsWith('.') || !/\.md$/i.test(f.name)) continue;
      const file = await open(join(dir,f.name),constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
      try {
        const meta = await file.stat();
        if (!meta.isFile() || meta.nlink!==1 || meta.size>262144) continue;
        const lines = (await file.readFile('utf8')).split(/\r?\n/);
        const line = lines.findIndex(s=>s.toLowerCase().includes(query.trim().toLowerCase()));
        if (line>=0) hits.push({file:join(dir,f.name),line:line+1,text:maskSecrets(lines[line]).slice(0,360),modified:meta.mtime.toISOString()});
        if (hits.length>=12) return {folders,hits};
      } finally { await file.close(); }
    }
  }
  return {folders,hits};
}

// A writer must name an existing file in a pre-provisioned linked worktree.
// No branch, worktree or user file is created or removed by Office.
export async function writableTarget(folder:string, file:string) {
  if(!folder || !file || file.length>512 || isAbsolute(file) ||
    file.split(/[\\/]/).some(s=>!s || s.startsWith('.'))) return false;
  try {
    const marker=await open(join(folder,'.git'),constants.O_RDONLY|constants.O_NOFOLLOW|constants.O_NONBLOCK);
    try {
      const metadata=await marker.stat();
      if(!metadata.isFile() || metadata.size>4096) return false;
      const link=(await marker.readFile('utf8')).trim();
      if(!link.startsWith('gitdir: ')) return false;
      const path=link.slice(8);
      const admin=await realpath(isAbsolute(path)?path:join(folder,path));
      if(!admin.includes(sep+'worktrees'+sep)) return false;
      const backlink=await open(join(admin,'gitdir'),constants.O_RDONLY|constants.O_NOFOLLOW|constants.O_NONBLOCK);
      try {
        const info=await backlink.stat();
        if(!info.isFile() || info.size>4096 || (await backlink.readFile('utf8')).trim()!==join(folder,'.git')) return false;
      } finally {await backlink.close();}
    } finally {await marker.close();}
    const target=join(folder,file);
    const info=await stat(target);
    return info.isFile() && info.nlink===1 && target===await realpath(target);
  } catch {return false;}
}

import {mkdtemp, mkdir, writeFile, rm} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {chromium} from 'playwright-core';
import {build} from 'esbuild';
import assert from 'node:assert/strict';

const binary=process.env.OBSIDIAN_APPIMAGE;
assert(binary,'Set OBSIDIAN_APPIMAGE to a local Obsidian AppImage');
const {outputFiles}=await build({write:false,bundle:true,platform:'node',format:'esm',stdin:{
  resolveDir:process.cwd(),contents:`
    import {blankCompany} from './shared/companies';
    import {islandMemory} from './shared/island-memory';
    export default islandMemory({...blankCompany(),id:'sample',revision:1,goal:'Review sample'},'Test report');
  `}});
const {default:files}=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'));
const home=await mkdtemp(join(tmpdir(),'office-vault-'));
const profile=join(home,'.config','obsidian'), vault=join(home,'Island');
let child;
try {
  await mkdir(profile,{recursive:true});
  await mkdir(join(vault,'.obsidian'),{recursive:true});
  await writeFile(join(profile,'obsidian.json'),JSON.stringify({vaults:{abcdef0123456789:{path:vault,ts:Date.now(),open:true}}}));
  await writeFile(join(vault,'.obsidian','community-plugins.json'),'[]');
  for(const file of files) await writeFile(join(vault,file.name),file.content);
  child=spawn('xvfb-run',['-a',binary,'--appimage-extract-and-run','--disable-gpu','--disable-background-networking',
    '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost','--user-data-dir='+profile,'--remote-debugging-port=0'],
    {detached:true,env:{HOME:home,PATH:process.env.PATH,XDG_CONFIG_HOME:join(home,'.config'),LANG:'en_US.UTF-8'}});
  const endpoint=await new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(Error('Startup timeout')),60000);
    for(const pipe of [child.stderr,child.stdout]) pipe.on('data',buf=>{
      const match=String(buf).match(/DevTools listening on (ws:\/\/127\.0\.0\.1:\d+\/\S+)/);
      if(match){clearTimeout(timer);resolve(match[1]);}
      if(/fatal|sandbox/i.test(buf)) console.error(String(buf).slice(0,200));
    });
    child.on('exit',code=>{clearTimeout(timer);reject(Error('Desktop exit '+code));});
    child.on('error',reject);
  });
  const browser=await chromium.connectOverCDP(endpoint);
  const ctx=browser.contexts()[0];
  const page=ctx.pages()[0]??await ctx.waitForEvent('page');
  const [note,board]=files;
  try {
    await page.waitForFunction(path=>window.app?.metadataCache?.getCache(path)?.headings?.length,note.name,{timeout:15000});
    const nodes=JSON.parse(board.content).nodes;
    await page.evaluate(async ({nodes,board})=>{
      const {metadataCache,workspace,plugins}=window.app;
      if(plugins.enabledPlugins.size) throw Error('Community plugins active');
      for(const node of nodes){
        const dest=metadataCache.getFirstLinkpathDest(node.file,board);
        if(!dest || !metadataCache.getFileCache(dest).headings.some(h=>'#'+h.heading===node.subpath)) throw Error(node.subpath);
      }
      await workspace.openLinkText(board,nodes[0].file);
    },{nodes,board:board.name});
    await page.locator('.canvas-node').first().waitFor({timeout:8000});
    console.log('Obsidian opened Canvas, resolved headings:',nodes.length);
  } catch(e){console.error((await page.locator('body').innerText()).slice(0,250));throw e;}
  finally {await browser.close();}
} finally {
  if(child?.pid && child.exitCode===null) {try{process.kill(-child.pid,'SIGTERM');}catch{}}
  await rm(home,{recursive:true,force:true,maxRetries:4});
}

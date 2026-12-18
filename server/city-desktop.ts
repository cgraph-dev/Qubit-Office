import {homedir} from 'node:os';
import {join,resolve} from 'node:path';
import {readdir} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {spawn} from 'node:child_process';

// No browser-supplied executable, arguments, working directory or terminal input.
export async function openDesktop(target:unknown,draft:unknown){
  if(process.platform!=='linux'||!process.env.DISPLAY&&!process.env.WAYLAND_DISPLAY)return false;
  if(!['terminal','vscode','browser','qubit-cli','codex','opencode','claude-code'].includes(String(target)))return false;
  if(target==='vscode'&&(typeof draft!=='string'||!draft.trim()||draft.length>24000))return false;
  let browser='';
  const extension=resolve('browser/city-link');
  if(target==='browser'){
    const cache=join(homedir(),'.cache','ms-playwright');
    const builds=await readdir(cache).catch(()=>[] as string[]);
    const latest=builds.filter(s=>/^chromium-\d+$/.test(s)).sort((a,b)=>parseInt(b.slice(9))-parseInt(a.slice(9)))[0];
    if(!latest)return false;
    browser=join(cache,latest,'chrome-linux64','chrome');
  }
  const sandbox='/opt/google/chrome/chrome-sandbox';
  const env=existsSync(sandbox)?{...process.env,CHROME_DEVEL_SANDBOX:sandbox}:process.env;
  return new Promise<boolean>(resolve=>{
    const child=target==='browser'
      ?spawn(browser,['--user-data-dir='+join(homedir(),'.local','share','qubit-city-browser'),
        '--no-first-run','--no-default-browser-check','--load-extension='+extension,
        'http://127.0.0.1:4747/?city=1'],{env,detached:true,stdio:'ignore'})
      :target==='terminal'
      ?spawn('/usr/bin/x-terminal-emulator',[],{detached:true,stdio:'ignore'})
      :target==='vscode'
      ?spawn('code',['--reuse-window','-'],{detached:true,stdio:['pipe','ignore','ignore']})
      :spawn('/usr/bin/x-terminal-emulator',['-e',target==='qubit-cli'?'qubit':target==='claude-code'?'claude':String(target)],{detached:true,stdio:'ignore'});
    child.once('error',()=>resolve(false));
    child.stdin?.on('error',()=>resolve(false));
    child.once('spawn',()=>{
      child.unref();
      if(child.stdin)child.stdin.end(draft,()=>resolve(true));
      else resolve(true);
    });
  });
}

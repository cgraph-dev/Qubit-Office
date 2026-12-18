import {spawn} from 'node:child_process';

// No browser-supplied executable, arguments, working directory or terminal input.
export async function openDesktop(target:unknown,draft:unknown){
  if(process.platform!=='linux'||!process.env.DISPLAY&&!process.env.WAYLAND_DISPLAY)return false;
  if(target!=='terminal'&&target!=='vscode')return false;
  if(target==='vscode'&&(typeof draft!=='string'||!draft.trim()||draft.length>24000))return false;
  return new Promise<boolean>(resolve=>{
    const child=target==='terminal'
      ?spawn('/usr/bin/x-terminal-emulator',[],{detached:true,stdio:'ignore'})
      :spawn('code',['--reuse-window','-'],{detached:true,stdio:['pipe','ignore','ignore']});
    child.once('error',()=>resolve(false));
    child.stdin?.on('error',()=>resolve(false));
    child.once('spawn',()=>{
      child.unref();
      if(child.stdin)child.stdin.end(draft,()=>resolve(true));
      else resolve(true);
    });
  });
}

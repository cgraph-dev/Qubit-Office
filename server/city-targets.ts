import {access} from 'node:fs/promises';
import {constants} from 'node:fs';

const commands:Record<string,string>={
  'qubit-cli':'qubit',codex:'codex',opencode:'opencode','claude-code':'claude',vscode:'code',terminal:'/usr/bin/x-terminal-emulator'
};
export async function cityTargetAvailability(){
  const path=(process.env.PATH??'').split(':').filter(Boolean);
  const result:Record<string,boolean>={'qubit-chat':true,gemma:true,browser:true};
  for(const [target,command] of Object.entries(commands)){
    if(command.startsWith('/')){result[target]=await access(command,constants.X_OK).then(()=>true).catch(()=>false);continue;}
    result[target]=false;
    for(const dir of path){if(await access(dir+'/'+command,constants.X_OK).then(()=>true).catch(()=>false)){result[target]=true;break;}}
  }
  return result;
}

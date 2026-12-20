// Follow a joined City workspace from any terminal. Never execute message text.
import {randomUUID} from 'node:crypto';
import {createInterface} from 'node:readline/promises';
import {setTimeout as wait} from 'node:timers/promises';
import {pathToFileURL} from 'node:url';

const endpoint='http://127.0.0.1:4747/api/city-team';
async function request(key,action){
  const response=await fetch(endpoint,{
    method:action?'POST':'GET',redirect:'error',signal:AbortSignal.timeout(6000),
    headers:{'X-City-Workspace':key,'Content-Type':'application/json','X-City-Mode':'live'},
    body:action?JSON.stringify({action,version:0}):undefined,
  });
  if(!response.ok)throw Error('Office declined the connection ('+response.status+').');
  return response.json();
}

// A full snapshot replaces the last one. Withdrawn or deleted data disappears
// on the next read. Never include DMs, receipts, tool inputs or attachments.
export function shared(team){
  if(team.guest!==true)throw Error('Shared team access required.');
  return team.jobs.filter(j=>!j.channel.startsWith('dm/')&&!j.withdrawnAt).map(j=>({
    id:j.id,channel:j.channel,state:j.state,brief:j.brief,target:j.target,
    agents:j.members.map(m=>m.name),replies:j.outputs.map(o=>o.answer)
  }));
}
export async function* watch(code,read=request,delay=wait){
  const {token}=await read(randomUUID(),{kind:'join',code});
  if(!token)throw Error('Invitation expired.');
  let previous;
  for(;;){
    let frame;
    try{frame=JSON.stringify(shared(await read(token)));}
    catch(e){
      if(!(e instanceof TypeError)&&e.name!=='TimeoutError')throw e;
      frame=JSON.stringify({offline:true});
    }
    if(frame!==previous){yield frame;previous=frame;}
    await delay(3000);
  }
}

async function main(){
  const rl=createInterface({input:process.stdin,terminal:false});
  if(process.stdin.isTTY)console.error('Paste a single-use invitation from Buildings → Shared team and press Enter.');
  const code=await rl.question('');
  rl.close();
  if(!code.trim())throw Error('Missing invitation.');
  for await (const frame of watch(code.trim())){
    if(process.stdout.isTTY)process.stdout.write('\x1b[2J\x1b[H');
    const text=process.stdout.isTTY?JSON.stringify(JSON.parse(frame),null,2):frame;
    console.log(text.replace(/[\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,''));
    if(process.argv.includes('--once'))break;
  }
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
  main().catch(e=>{console.error(e.message);process.exitCode=1;});

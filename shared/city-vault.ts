import {maskSecrets} from './activity';
import {privateDetails} from './island-safety';
import type {TeamJob} from './city-team';

// Keep worker-supplied Markdown inert, including embeds, HTML and plugin directives.
function literal(text:string){
  const fence='~'.repeat(Math.max(3,...Array.from(text.matchAll(/~+/g),m=>m[0].length+1)));
  return fence+'text\n'+text+'\n'+fence;
}

export async function vaultFiles(job:TeamJob,index:number){
  const out=job.outputs[index],file=out?.file;
  if(job.state!=='accepted'||job.withdrawnAt||!file||!/^[-a-zA-Z0-9]{1,80}$/.test(job.id))throw Error('Unavailable source');
  const bytes=new TextEncoder().encode(file.text);
  const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
  if(digest!==file.sha256)throw Error('Source changed');
  const review=job.review||'Accepted';
  const content=[review,file.text,out.receipt].join('\n');
  if(privateDetails(content)||maskSecrets(content)!==content)throw Error('Sensitive content');
  const key='City-'+job.id+'-'+index+'-'+digest.slice(0,12);
  const report=key+'-report',decision=key+'-decision';
  const meta=['---','city_job: '+JSON.stringify(job.id),'city_revision: '+JSON.stringify(key),
    'sha256: '+JSON.stringify(digest),'source: "city://job/'+job.id+'"',
    ...(job.parent&&/^[-a-zA-Z0-9]{1,80}$/.test(job.parent)?['parent_job: '+JSON.stringify(job.parent)]:[]),'---'].join('\n');
  const nodes=[decision,report].map((name,i)=>({id:i?'report':'decision',type:'file',file:name+'.md',x:i*540,y:0,width:460,height:540}));
  const canvas={nodes,edges:[{id:'review',fromNode:'decision',fromSide:'right',toNode:'report',toSide:'left',label:'Accepts'}]};
  const base=['filters:','  and:','    - \'city_revision == "'+key+'"\'','views:','  - type: table','    name: Accepted work','    order:','      - file.name','      - city_job','      - sha256'].join('\n');
  return new Map([
    [report+'.md',[meta,'# Report','[['+decision+']]',literal(file.text)].join('\n\n')],
    [decision+'.md',[meta,'# Decision','Accepted [['+report+']]',literal(review),'## Receipt',literal(out.receipt)].join('\n\n')],
    [key+'.canvas',JSON.stringify(canvas,null,2)],
    [key+'.base',base]
  ]);
}

export function previewNote(files:Map<string,string>,name:string,text:string){
  if(!name.endsWith('.md')||!files.has(name))return 'Different source or revision. No changes applied.';
  if(files.get(name)===text)return 'Matches this accepted revision.';
  const lines=files.get(name)!.split('\n'),incoming=text.split('\n');
  const i=lines.findIndex((line,n)=>line!==incoming[n]);
  return 'Conflict on line '+((i<0?lines.length:i)+1)+'. Original preserved. No changes applied.';
}

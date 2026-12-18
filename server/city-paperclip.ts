import {createHash} from 'node:crypto';
import type {TeamJob} from '../shared/city-team';
import {maskSecrets} from '../shared/activity';

const origin='http://127.0.0.1:3149';
type Row={id:string;name?:string;title?:string;description?:string;status?:string;decisionNote?:string;
  identifier?:string;payload?:{cityJob?:string};budgetMonthlyCents?:number;spentMonthlyCents?:number};
async function api<T=Row>(path:string,body?:object,method=body?'POST':'GET'):Promise<T>{
  const response=await fetch(origin+'/api/'+path,{method,signal:AbortSignal.timeout(15000),redirect:'error',
    headers:{origin,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});
  if(!response.ok)throw Error('Paperclip '+method+' '+path.split('/').at(-1)+' '+response.status);
  return response.json() as Promise<T>;
}
const tag=(s:string)=>createHash('sha256').update(s).digest('hex').slice(0,12);
async function ensure(path:string,fields:{name?:string;title?:string;[key:string]:unknown}){
  const found=(await api<Row[]>(path)).find(row=>fields.name?row.name===fields.name:row.title===fields.title);
  return found??await api<Row>(path,fields);
}

// Explicit per-job sync. No credentials, worker execution or configurable destinations.
export async function syncBoard(workspace:string,job:TeamJob){
  const health=await api<{deploymentMode:string;deploymentExposure:string}>('health');
  if(health.deploymentMode!=='local_trusted'||health.deploymentExposure!=='private')throw Error('Local board required');
  const company=await ensure('companies',{name:'Qubit City '+tag(workspace)});
  const base='companies/'+company.id+'/';
  const room=job.channel.startsWith('room/')?job.channel.slice(5):job.members[0].office||'direct';
  const root=await ensure(base+'goals',{title:'Qubit City',level:'company',status:'active'});
  const goal=await ensure(base+'goals',{title:'Office · '+room,parentId:root.id,level:'team',status:'active'});
  const project=await ensure(base+'projects',{name:'Office · '+room,goalIds:[goal.id],status:'in_progress'});
  const agents=[];
  for(const person of job.members){
    const name=person.name+' · '+tag(person.id);
    const fields={title:person.role,capabilities:person.skills.join(', ')};
    const agent=await ensure(base+'agents',{name,...fields,adapterType:'process',adapterConfig:{command:'/usr/bin/false'},
      runtimeConfig:{heartbeat:{enabled:false,wakeOnAssignment:false,wakeOnDemand:false}}});
    if(agent.title!==person.role)await api<Row>('agents/'+agent.id,fields,'PATCH');
    agents.push(agent);
  }
  const title=job.brief.replace(/\s+/g,' ').slice(0,96)+' · '+job.id;
  const description=[job.brief,...job.outputs.map(o=>[job.members.find(m=>m.id===o.member)?.name,o.answer,o.receipt].join('\n'))].join('\n\n');
  const issue=job.board?await api<Row>('issues/'+job.board.issue):await ensure(base+'issues',{
    title,description,projectId:project.id,goalId:goal.id,assigneeAgentId:agents[0].id,status:'in_review'
  });
  const approvals=base+'approvals';
  let approval=job.board?await api<Row>('approvals/'+job.board.approval):
    (await api<Row[]>(approvals)).find(a=>a.payload?.cityJob===job.id)??
      await api<Row>(approvals,{type:'request_board_approval',issueIds:[issue.id],
        payload:{cityJob:job.id,title,description:job.brief,requestedAction:'Review the attached city result'}});
  if(approval.status==='pending'&&job.state!=='ready'){
    approval=await api<Row>('approvals/'+approval.id+(job.state==='accepted'?'/approve':'/reject'),{decisionNote:job.review});
  }
  const decision=approval.status==='approved'?'accepted':['rejected','revision_requested'].includes(approval.status??'')?'returned':undefined;
  if(decision && job.state!=='ready' && job.state!==decision)throw Error('Conflicting review');
  if(decision){
    const status=decision==='accepted'?'done':'blocked';
    if(issue.status!==status)await api<Row>('issues/'+issue.id,{status},'PATCH');
    job.state=decision;
    job.review=job.review||maskSecrets(approval.decisionNote?.slice(0,2000)||'Paperclip · '+approval.status);
  }
  job.board={issue:issue.id,approval:approval.id,label:issue.identifier||issue.id,
    status:approval.status??'pending',spent:company.spentMonthlyCents??0,budget:company.budgetMonthlyCents??0};
}

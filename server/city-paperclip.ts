import {createHash} from 'node:crypto';
import type {TeamJob,Member,Team} from '../shared/city-team';
import {maskSecrets} from '../shared/activity';

const origin='http://127.0.0.1:3149';
type Row={companyId?:string;id:string;projectId?:string;assigneeUserId?:string;assigneeAgentId?:string;capabilities?:string;name?:string;title?:string;description?:string;status?:string;decisionNote?:string;
  identifier?:string;payload?:{cityJob?:string};budgetMonthlyCents?:number;spentMonthlyCents?:number};
async function api<T=Row>(path:string,body?:object,method=body?'POST':'GET'):Promise<T>{
  const response=await fetch(origin+'/api/'+path,{method,signal:AbortSignal.timeout(15000),redirect:'error',
    headers:{origin,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});
  if([409,422].includes(response.status))throw new BoardConflict();
  if(!response.ok)throw Error('Paperclip '+method+' '+path.split('/').at(-1)+' '+response.status);
  return response.json() as Promise<T>;
}
const tag=(s:string)=>createHash('sha256').update(s).digest('hex').slice(0,12);
async function ensure(path:string,fields:{name?:string;title?:string;[key:string]:unknown}){
  const found=(await api<Row[]>(path)).find(row=>fields.name?row.name===fields.name:row.title===fields.title);
  return found??await api<Row>(path,fields);
}

async function localBoard(workspace:string){
  const health=await api<{deploymentMode:string;deploymentExposure:string}>('health');
  if(health.deploymentMode!=='local_trusted'||health.deploymentExposure!=='private')throw Error('Local board required');
  const company=await ensure('companies',{name:'Qubit City '+tag(workspace)});
  const base='companies/'+company.id+'/';
  return {company,base};
}
async function directory(base:string,people:Member[]){
  const live=await api<Row[]>(base+'agents');
  const agents=[];
  for(const person of people){
    const name=person.name+' · '+tag(person.id);
    const fields={title:person.role,capabilities:person.skills.join(', ')};
    const existing=live.find(a=>a.name===name);
    const agent=existing??await api<Row>(base+'agents',{name,...fields,adapterType:'process',adapterConfig:{command:'/usr/bin/false'},
      runtimeConfig:{heartbeat:{enabled:false,wakeOnAssignment:false,wakeOnDemand:false}}});
    if(existing&&(agent.title!==person.role||agent.capabilities!==fields.capabilities))await api<Row>('agents/'+agent.id,fields,'PATCH');
    agents.push(agent);
  }
  return agents;
}
// Only explicitly assigned to-do items in the linked local workspace are eligible.
export async function boardWork(workspace:string,t:Team){
  const {base}=await localBoard(workspace);
  const employees=t.members.filter(m=>m.office);
  const agents=await directory(base,employees);
  if(!t.intake||t.jobs.some(j=>j.state==='working'))return;
  const items=await api<Row[]>(base+'issues?status=todo');
  for(const issue of items){
    if(issue.status!=='todo'||!issue.title||t.jobs.some(j=>j.source===issue.id||j.board?.issue===issue.id))continue;
    const person=employees[agents.findIndex(a=>a.id===issue.assigneeAgentId)];
    if(!issue.assigneeAgentId&&!issue.assigneeUserId&&t.discovery){
      return {id:issue.id,brief:[issue.title,issue.description].filter(Boolean).join('\n').slice(0,6000)};
    }
    if(!person?.office)continue;
    return {id:issue.id,person,brief:[issue.title,issue.description].filter(Boolean).join('\n').slice(0,6000)};
  }
}
class BoardConflict extends Error {}
const fingerprint=(issue:Row)=>createHash('sha256').update(JSON.stringify([
  issue.title,issue.description,issue.projectId,issue.assigneeAgentId,issue.assigneeUserId
])).digest('hex');
export async function syncBoard(workspace:string,job:TeamJob){
  try{
    await reconcile(workspace,job);
    delete job.boardError;
  }catch(error){
    job.boardError=error instanceof BoardConflict?'conflict':'offline';
  }
}
async function reconcile(workspace:string,job:TeamJob){
  const {company,base}=await localBoard(workspace);
  const sourceId=job.board?.issue??job.source;
  const source=sourceId?await api<Row>('issues/'+sourceId):undefined;
  if(source&&(source.companyId!==company.id||source.id!==sourceId||
    (job.board?.fingerprint&&job.board.fingerprint!==fingerprint(source))))throw new BoardConflict();
  const room=job.channel.startsWith('room/')?job.channel.slice(5):job.members[0].office||'direct';
  const root=await ensure(base+'goals',{title:'Qubit City',level:'company',status:'active'});
  const goal=await ensure(base+'goals',{title:'Office · '+room,parentId:root.id,level:'team',status:'active'});
  const project=await ensure(base+'projects',{name:'Office · '+room,goalIds:[goal.id],status:'in_progress'});
  const agents=await directory(base,job.members);
  const title=job.brief.replace(/\s+/g,' ').slice(0,96)+' · '+job.id;
  const description=[job.brief,...job.outputs.map(o=>[job.members.find(m=>m.id===o.member)?.name,o.answer,o.receipt].join('\n'))].join('\n\n');
  const assignment=source&&!source.assigneeAgentId&&!source.assigneeUserId?{assigneeAgentId:agents[0].id}:{};
  const issue=job.board?source!:job.source?
    await api<Row>('issues/'+job.source,{...assignment,status:'in_review',comment:description},'PATCH'):await ensure(base+'issues',{
    title,description,projectId:project.id,goalId:goal.id,assigneeAgentId:agents[0].id,status:'in_review'
  });
  if(issue.companyId!==company.id||(!job.source&&!job.board&&issue.description!==description))throw new BoardConflict();
  const approvals=base+'approvals';
  let approval=job.board?await api<Row>('approvals/'+job.board.approval):
    (await api<Row[]>(approvals)).find(a=>a.payload?.cityJob===job.id)??
      await api<Row>(approvals,{type:'request_board_approval',issueIds:[issue.id],
        payload:{cityJob:job.id,title,description:job.brief,requestedAction:'Review the attached city result'}});
  if(approval.companyId!==company.id||approval.payload?.cityJob!==job.id)throw new BoardConflict();
  const expected=approval.status==='approved'?'done':['rejected','revision_requested'].includes(approval.status??'')?'backlog':undefined;
  if(issue.status!=='in_review'&&(!expected||issue.status!==expected))throw new BoardConflict();
  if(approval.status==='pending'&&job.state!=='ready'&&job.review){
    approval=await api<Row>('approvals/'+approval.id+(job.state==='accepted'?'/approve':'/reject'),{decisionNote:job.review});
  }
  const decision=approval.status==='approved'?'accepted':['rejected','revision_requested'].includes(approval.status??'')?'returned':undefined;
  if(decision && job.state!=='ready' && job.state!==decision)throw new BoardConflict();
  if(decision){
    // A returned draft has no outstanding dependency. Backlog keeps it out
    // of automatic todo intake without inventing a blocker.
    const status=decision==='accepted'?'done':'backlog';
    if(issue.status!==status){
      const current=await api<Row>('issues/'+issue.id);
      if(current.companyId!==company.id||fingerprint(current)!==fingerprint(issue)||current.status!==issue.status)throw new BoardConflict();
      await api<Row>('issues/'+issue.id,{status},'PATCH');
    }
    job.state=decision;
    job.review=job.review||maskSecrets(approval.decisionNote?.slice(0,2000)||'Paperclip · '+approval.status);
  }
  job.board={fingerprint:fingerprint(issue),issue:issue.id,approval:approval.id,label:issue.identifier||issue.id,
    status:approval.status??'pending',spent:company.spentMonthlyCents??0,budget:company.budgetMonthlyCents??0};
}

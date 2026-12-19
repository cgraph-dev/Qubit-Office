import type {TeamJob} from '../../../../shared/city-team';
import type {OfficeSnapshot} from '../../../../shared/types';

// Only project work shared with this building can affect the public floor.
// The server has already scoped jobs to the current workspace and reader.
export function projectJobs(snapshot:OfficeSnapshot,place:string,jobs:TeamJob[]){
  const occupied=new Set<string>();
  const people=new Map(snapshot.agents.map(a=>[a.id,a]));
  for(const job of jobs){
    if(job.channel!=='room/'+place||!['working','ready','returned'].includes(job.state))continue;
    const brief=(job.brief+' '+(job.goal?.steps.map(s=>s.task).join(' ')??'')).toLowerCase();
    const useCase=/brainstorm|ideate|options|creative/.test(brief)?['brainstorming','Idea studio']:
      /incident|urgent|safety|risk|break|outage/.test(brief)?['incident-response','Incident response']:
      /debug|fix|test|review|qa|repair/.test(brief)?['debug-lab','Debug lab']:undefined;
    const caseId=useCase?'venue/'+place+'/usecase/'+useCase[0]:undefined;
    if(useCase&&!snapshot.rooms.some(r=>r.id===caseId))snapshot.rooms.push({id:caseId!,name:useCase[1],path:useCase[1],seed:job.at%2147483647,slot:snapshot.rooms.length,createdAt:job.at});
    const participants=job.members.filter(m=>people.has(m.id)&&!occupied.has(m.id)&&
      (m.id.startsWith('resident/')||m.id.startsWith('venue-host/')));
    const turn=job.goal?.dispatch?.find(t=>!t.receipt);
    const step=job.goal?.steps[job.outputs.length];
    const current=turn?.member??step?.member??(job.goal?.dispatch?undefined:job.members[job.outputs.length]?.id??job.members[0]?.id);
    for(const [index,m] of participants.entries()){
      const a=people.get(m.id)!;
      const slot=Math.floor(index/3);
      const id=caseId??'venue/'+place+'/job/'+job.id+'/'+slot;
      const working=job.state==='working'&&current===m.id;
      const text=job.state==='ready'?'Review requested':job.state==='returned'?'Revision requested':working?'Working':'Awaiting handoff';
      if(index%3===0){
        let seed=0;
        for(const letter of id)seed=(Math.imul(seed,31)+letter.charCodeAt(0))>>>0;
        const name=job.goal?.dispatch?(m.role+' · '+job.id.slice(0,4)):(job.goal?'Project':job.members.length>1?'Council':'Work')+' · '+job.id.slice(0,6)+(slot?' / '+(slot+1):'');
        snapshot.rooms.push({id,name,path:name,seed,slot:snapshot.rooms.length,createdAt:job.at});
      }
      occupied.add(m.id);
      // Replace the local projection, never the source agent or the production session.
      people.set(m.id,{...a,roomId:id,status:working?'working':'idle',
        activity:{id:job.id+'/'+job.state+'/'+job.outputs.length,at:job.at,kind:working?'think':'respond',
          icon:working?'⚙':'✉',text:text+' · '+(working?turn?.role??step?.task??job.brief??m.role:m.role).slice(0,48)}});
    }
  }
  snapshot.agents=[...people.values()];
}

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
    const family = useCase ? 'usecase/' + useCase[0] : 'job';
    const participants=job.members.filter(m=>people.has(m.id)&&!occupied.has(m.id)&&
      (m.id.startsWith('resident/')||m.id.startsWith('venue-host/')));
    const turn=job.goal?.dispatch?.find(t=>!t.receipt);
    const step=job.goal?.steps[job.outputs.length];
    const current=turn?.member??step?.member??(job.goal?.dispatch?undefined:job.members[job.outputs.length]?.id??job.members[0]?.id);
    for(const [index,m] of participants.entries()){
      const a=people.get(m.id)!;
      const slot=Math.floor(index/3);
      const id='venue/'+place+'/'+family+'/'+job.id+'/'+slot;
      const working=job.state==='working'&&current===m.id;
      const delivered=job.outputs.find(o=>o.member===m.id);
      const text=job.state==='ready'?'Review requested':job.state==='returned'?'Revision requested':working?(job.tool?'Inspecting · '+job.tool:'Working · '+(job.target??'Qubit')):delivered?'Delivered · '+delivered.model:'Awaiting handoff';
      if(index%3===0 && !snapshot.rooms.some(room => room.id === id)){
        let seed=0;
        for(const letter of id)seed=(Math.imul(seed,31)+letter.charCodeAt(0))>>>0;
        const title=useCase?.[1]??(job.goal?.dispatch?m.role:job.goal?'Project':job.members.length>1?'Council':'Work');
        const name=title+' · '+job.id.slice(0,6)+(slot?' / '+(slot+1):'');
        snapshot.rooms.push({id,name,path:name,seed,slot:snapshot.rooms.length,createdAt:job.at});
      }
      occupied.add(m.id);
      // Replace the local projection, never the source agent or the production session.
      people.set(m.id,{...a,roomId:id,status:working?'working':'idle',
        activity:{id:job.id+'/'+job.state+'/'+job.outputs.length,at:job.at,kind:working?'think':'respond',
          icon:working?'⚙':'✉',text:text+' · '+(working?step?.task??job.brief??turn?.role??m.role:m.role).slice(0,48)}});
    }
  }
  snapshot.agents=[...people.values()];
}

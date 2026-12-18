import type {TeamJob} from './city-team';

export type DispatchTurn={
  key:string;role:string;office:string;member:string;skill:string;
  model?:string;answer?:string;receipt?:string;usage?:{session:string;calls:number;tokens:number;cost:number};
};
export function department(skill:string,task:string){
  const key=(skill+' '+task).toLowerCase();
  if(/software|developer|code|github|\bapi\b|website|debug|deploy|engineering|database|programming/.test(key))return 'tech';
  if(/forecast|financ|budget|audit|pricing|revenue|invoice|accounting/.test(key))return 'bank';
  if(/support|customer|client|complaint/.test(key))return 'hotel';
  if(/teach|course|training|lesson|flashcard|curriculum/.test(key))return 'school';
  if(/market|sales|product|campaign|launch|brand|shop/.test(key))return 'market';
  if(/video|design|image|writing|creative|content|copy|script/.test(key))return 'studio';
  return 'hall';
}
export function localAssignment(job:TeamJob,place:string){
  if(!job.channel.startsWith('room/'))return;
  if(!job.goal?.dispatch)return job.channel==='room/'+place?job:undefined;
  const members=job.members.filter(m=>m.office===place);
  return members.length?{...job,channel:'room/'+place,members}:undefined;
}

export function activeMember(job:TeamJob){
  if(job.state!=='working')return;
  const speaker=job.goal?.dispatch?.find(t=>!t.receipt);
  const step=job.goal?.steps[job.outputs.length];
  const id=speaker?.member??step?.member;
  if(id)return job.members.find(m=>m.id===id);
  if(job.goal?.dispatch?.length)return;
  return job.members[job.outputs.length]??job.members[0];
}

// First specialty for a site's duty lead. Assigned skills override the default.
export const professions:Record<string,string>={
  tech:'star/security-sweep',school:'star/teach-me',hospital:'omc/reviews',bank:'star/cost-audit',
  market:'omc/sales_management',studio:'star/short-form-script',cinema:'omc/product-review',
  island:'omc/strategy',hall:'omc/operations',prison:'omc/task_analysis',station:'omc/task_routing',
  restaurant:'star/meal-planning',court:'omc/reviews',hotel:'omc/people_management',
  police:'omc/task_analysis',base:'omc/task_routing',redstreet:'omc/client_relations',cabaret:'omc/project_management',
  port:'star/data-cleanup-and-analysis',airport:'star/itinerary-planning',farm:'omc/operations',
  cafe:'omc/people_management',depot:'omc/task_routing',exchange:'star/data-cleanup-and-analysis',
  brokerage:'star/cost-audit',arcade:'omc/tool_management',vice:'star/support-replies',
  theatre:'omc/project_management',alley:'omc/operations',square:'omc/project_management',
  fair:'star/sop-writing',football:'star/study-plan',pingpong:'star/teach-me',pool:'star/sop-writing',
  beach:'omc/operations',marina:'star/itinerary-planning',homes:'omc/contract_review',
  suburb:'omc/client_relations',trailers:'omc/operations',borough:'omc/multi-channel-comms',
  fire:'omc/task_routing',park:'star/maps',forest:'star/maps',garden:'star/sop-writing',
  zoo:'omc/operations',cemetery:'omc/client_relations',cave:'star/maps',dungeon:'omc/reviews',castle:'star/itinerary-planning'
};

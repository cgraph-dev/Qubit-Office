import type { Company, IslandSeat } from './companies';
import type { Work, Task } from './island-work';
import { money, totals } from './island-operations';

export type Step = { seat:IslandSeat; token:string; request:string; check:string; cents:number };
export type Plan = {id:string; at:number; meeting:string; goal:string; lead:string; revision:number; steps:Step[]};
export type PlanAction = {kind:'plan';meeting:string;steps:Step[]};
export function planSteps(company:Company,work:Work,action:PlanAction,id:string): Work|undefined {
  const meeting=work.meetings?.find(m=>m.id===action.meeting);
  const steps=action.steps;
  if(!meeting?.decision || work.plans?.some(p=>p.meeting===meeting.id) ||
     !Array.isArray(steps) || steps.length<2 || steps.length>10) return;
  for(const s of steps) {
    if(!s || !Object.hasOwn(company.assignments??{},s.seat) || !s.token ||
       company.assignments?.[s.seat]!==s.token || !money(s.cents) ||
       s.cents>(work.policies?.[s.seat]?.cents??Infinity) ||
       ![s.request,s.check].every(v=>typeof v==='string' && v.trim() && v.length<=2000)) return;
  }
  const {spent,reserved,unknown}=totals(work.tasks);
  if(work.budget!==undefined && (unknown || spent+reserved+steps.reduce((n,s)=>n+s.cents,0)>work.budget)) return;
  const plan={id,at:Date.now(),meeting:meeting.id,goal:meeting.goal,lead:meeting.members[0],revision:company.revision,
    steps:steps.map(({seat,token,request,check,cents})=>({seat,token,request,check,cents}))};
  return {...work,version:work.version+1,plans:[plan,...work.plans??[]]};
}

export function checkpoint(work:Work,plan:Plan) {
  let prior:Task|undefined;
  for(const [index,step] of plan.steps.entries()) {
    const task=work.tasks.find(t=>t.plan===plan.id && t.step===index);
    if(task?.state!=='accepted') return {index,step,task,dependency:prior?.id??''};
    prior=task;
  }
}

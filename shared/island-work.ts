import {privateDetails,needsConfirmation} from './island-safety';
import {checkpoint, planSteps, type Plan, type PlanAction} from './island-plan';
import { money, totals, operate, type Operation, type Operations } from './island-operations';
import { parseAssignments, type Company, type IslandSeat } from './companies';

export type WorkState = 'pending' | 'queued' | 'failed' | 'accepted' | 'returned' | 'cancelled';
export type Brief = {
  seat: IslandSeat;
  token: string;
  recipient: string;
  goal: string;
  message: string;
  dependency: string;
  correction: string;
  cap?: number;
  scope?: string;
  file?: string;
  deadline?: string;
  issue?: string;
  plan?: string;
  step?: number;
};
export type Review = {
  reviewer: string; verdict: 'pass'|'reject'|'missing'; evidence: string; at: number;
};
export type RunEvidence = {
  at: number; status: string; runId: string; result: string; receiptStatus: string;
};
export type Task = Brief & {
  thread?: string;
  revision?: number;
  reviews?: Review[];
  runs?: RunEvidence[];
  decidedBy?: string;
  lesson?: {at:number;check:string;answer:string;passed:boolean};
  moment?: {at:number;name:string;offset:string};
  id: string;
  at: number;
  state: WorkState;
  reviewers: string[];
  receipt?: string;
  cost?: { at:number; cents:number; evidence:string };
  taskId?: number;
  scheduled?: boolean;
  events: { at: number; state: WorkState; note: string }[];
};
export type LocalDraft = {
  id:string; at:number; text:string; state:'running'|'failed'|'ready'|'accepted'|'returned';
  result?:{model:string;receipt:string;answer:string};
  review?:{owner:string;at:number;note:string};
};
export type Work = Operations & {
  version: number; paused: boolean; tasks: Task[];
  plans?: Plan[];
  localDrafts?:LocalDraft[];
  notes?: { task:string; at:number; text:string }[];
};

export function nextReviewer(task:Task) {
  const reviews=task.reviews ?? [];
  if (reviews.some(r=>r.verdict==='missing') || new Set(reviews.map(r=>r.verdict)).size>1) return;
  return task.reviewers[reviews.length];
}

export function linkRun(task:Task, items:unknown, at:number): RunEvidence|undefined {
  if(!task.receipt || !task.taskId || !Array.isArray(items)) return;
  const matches=items.filter(t=>t?.id===task.taskId);
  if(matches.length!==1) return;
  const row=matches[0];
  if(!valid(row.run_id,256) || !valid(row.status,128)) return;
  return {at,runId:row.run_id,status:row.status,
    result:valid(row.run_result,256)?row.run_result:'',
    receiptStatus:valid(row.receipt_status,128)?row.receipt_status:''};
}
export const emptyWork = (): Work => ({ version: 0, paused: false, tasks: [] });
export type Action = Operation | PlanAction
  | {kind:'strata';text:string;confirmed:true}
  | {kind:'strataReview';id:string;note:string;accepted:boolean}
  | {kind:'lesson';id:string;check:string;answer:string;passed:boolean}
  | {kind:'moment';id:string;name:string;offset:string}
  | { kind: 'approveNext'; seat:IslandSeat; token:string; revision:number; text:string; scope:string }
  | { kind: 'withdraw' }
  | { kind: 'threadNote'; id:string; text:string }
  | { kind: 'review'; id:string; reviewer:string; verdict:Review['verdict']; evidence:string }
  | { kind: 'pause' | 'resume' }
  | { kind: 'reserve'; brief: Brief; revision: number; confirmed?:boolean }
  | { kind: 'queued' | 'failed' | 'accepted' | 'returned' | 'cancelled'; id: string; note: string; taskId?: number };

export function duplicate(work: Work, b: Brief, scheduled=false) {
  return work.tasks.some(t => t.state !== 'failed' && t.state !== 'cancelled' &&
    !(scheduled && t.scheduled && t.state==='accepted') && t.token === b.token && t.message === b.message && t.correction === b.correction);
}

function valid(s: unknown, limit: number, optional = false): s is string {
  return typeof s === 'string' && (optional || !!s.trim()) && !s.includes('\0') && s.length <= limit;
}

// Called inside the same serialized writer as company edits. Nothing here runs an agent.
export function transition(company: Company, work: Work, action: Action, id: string, scheduled=false): Work | undefined {
  const next = { ...work, version: work.version + 1 };
  const at = Date.now();
  if (!action || typeof action !== 'object') return;
  switch (action.kind) {
    case 'strata': {
      const drafts=work.localDrafts??[];
      if(work.paused || action.confirmed!==true || !valid(action.text,6000) || privateDetails(action.text) ||
        drafts.some(d=>d.state==='running' && at-d.at<150000)) return;
      return {...next,localDrafts:[{id,at,text:action.text,state:'running'},
        ...drafts.map(d=>d.state==='running'?{...d,state:'failed' as const}:d)]};
    }
    case 'strataReview': {
      const draft=work.localDrafts?.find(d=>d.id===action.id);
      if(draft?.state!=='ready' || !valid(action.note,2000) || typeof action.accepted!=='boolean') return;
      const review={owner:company.owner,at,note:action.note};
      return {...next,localDrafts:work.localDrafts!.map(d=>d===draft?
        {...d,state:action.accepted?'accepted':'returned',review}:d)};
    }
    case 'plan': return planSteps(company,work,action,id);
    case 'moment': case 'lesson': {
      const t=work.tasks.find(t=>t.id===action.id);
      if(!t || t.state!=='returned') return;
      const updated={...t};
      if(action.kind==='moment') {
        if(!valid(action.name,160) || !/^[^/\\]+\.arec$/i.test(action.name) ||
          !/^\d{2,4}:[0-5]\d:[0-5]\d\.\d{3}$/.test(action.offset)) return;
        updated.moment={at,name:action.name,offset:action.offset};
      } else {
        if(!valid(action.check,2000) || !valid(action.answer,4000) || typeof action.passed!=='boolean') return;
        updated.lesson={at,check:action.check,answer:action.answer,passed:action.passed};
      }
      return {...next,tasks:work.tasks.map(task=>task===t?updated:task)};
    }
    case 'threadNote': {
      if(!valid(action.text,4000) || !work.tasks.some(t=>t.id===action.id)) return;
      return {...next,notes:[...work.notes ?? [],{task:action.id,at,text:action.text.trim()}]};
    }
    case 'review': {
      const t=work.tasks.find(t=>t.id===action.id);
      if(!t || t.state!=='queued' || !valid(action.reviewer,4096) || nextReviewer(t)!==action.reviewer ||
        JSON.parse(t.token)[2]===JSON.parse(action.reviewer)[2] || !valid(action.evidence,4000) ||
        !['pass','reject','missing'].includes(action.verdict)) return;
      const review={at,reviewer:action.reviewer,verdict:action.verdict,evidence:action.evidence.trim()};
      return {...next,tasks:work.tasks.map(task=>task===t?{...task,reviews:[...task.reviews ?? [],review]}:task)};
    }
    case 'approveNext': {
      const s=work.schedule;
      if(!s || work.dispatch || work.paused || company.revision!==action.revision ||
          !valid(action.text,6000) || !valid(action.scope,4096,true) || !valid(action.token,4096) ||
          company.assignments?.[action.seat]!==action.token || company.assignments?.[s.reviewer]!==s.token ||
          JSON.parse(action.token)[2]===JSON.parse(s.token)[2]) return;
      const brief:Brief={seat:action.seat,token:action.token,recipient:JSON.parse(action.token)[2],
        message:action.text,goal:s.goal,scope:action.scope,cap:s.cents,dependency:'',correction:''};
      const reserved=transition(company,work,{kind:'reserve',brief,revision:action.revision},id,true);
      if(!reserved) return;
      reserved.tasks[0].scheduled=true;
      reserved.tasks[0].reviewers=[s.token];
      return {...reserved,dispatch:{task:id,revision:action.revision,phase:'approved',attempts:0,lease:0}};
    }
    case 'withdraw': {
      const job=work.dispatch;
      if(!job || job.phase==='confirming') return;
      return {...next,dispatch:undefined,incident:{task:job.task,at,reason:'withdrawn'},
        tasks:work.tasks.map(t=>t.id===job.task?{...t,state:'failed'}:t)};
    }
    case 'pause': case 'resume':
      return { ...next, paused: action.kind === 'pause' };
    case 'reserve': {
      const b = action.brief;
      if (!b || work.paused || company.revision !== action.revision ||
          !valid(b.seat, 40) || !valid(b.recipient, 1024) || !valid(b.goal, 12000) ||
          !valid(b.message, 48000) || !valid(b.dependency, 64, true) || !valid(b.correction, 64, true) ||
          !parseAssignments({ [b.seat]: b.token }, company) || duplicate(work, b, scheduled)) return;
      if (privateDetails(b.message) || privateDetails(b.goal) ||
          ((needsConfirmation(b.message) || needsConfirmation(b.goal)) && (scheduled || action.confirmed!==true))) return;
      if ((b.file !== undefined && !valid(b.file,512,true)) || (b.cap !== undefined && !money(b.cap)) || (b.scope !== undefined && !valid(b.scope,4096,true)) ||
          (b.deadline !== undefined && !valid(b.deadline,512,true))) return;
      if(b.issue!==undefined && (!valid(b.issue,64) || b.cap===undefined ||
         work.tasks.some(t=>t.issue===b.issue && t.state!=='failed' && t.state!=='cancelled' &&
          !(b.correction && t.state==='returned')))) return;
      if(b.plan!==undefined || b.step!==undefined) {
        const plan=work.plans?.find(p=>p.id===b.plan);
        const point=plan && checkpoint(work,plan);
        if(!point || b.step!==point.index || b.goal!==plan!.goal || b.token!==point.step.token ||
          b.seat!==point.step.seat || b.cap!==point.step.cents || b.dependency!==point.dependency ||
          !b.message.includes(point.step.check) || !b.message.includes(point.step.request) ||
          (point.task && !['failed','cancelled'].includes(point.task.state) && point.task.id!==b.correction)) return;
      }
      const policy = work.policies?.[b.seat];
      if (policy && (b.cap === undefined || b.cap > policy.cents)) return;
      const {spent,reserved,unknown} = totals(work.tasks);
      if (work.budget !== undefined && (unknown || b.cap === undefined || spent + reserved + b.cap > work.budget)) return;
      if (b.dependency && !work.tasks.some(t => t.id === b.dependency && t.state === 'accepted')) return;
      if (b.correction) {
        const original = work.tasks.find(t => t.id === b.correction);
        if (!original || original.state !== 'returned' || original.token !== b.token ||
            original.goal !== b.goal || original.issue!==b.issue || original.plan!==b.plan || original.step!==b.step || original.seat !== b.seat || original.message === b.message ||
            work.tasks.some(t => t.correction === original.id && !['failed','cancelled'].includes(t.state))) return;
      }
      const { seat, token, recipient, goal, message, dependency, correction } = b;
      const chain = [];
      if (seat !== 'assistant') {
        let parent = company.supervisors?.[seat];
        while (parent) {
          chain.push(company.assignments?.[parent]);
          parent = company.supervisors?.[parent];
        }
      }
      const reviewers = [...new Set([...chain, company.assignments?.[seat], company.assignments?.assistant]
        .filter((s): s is string => !!s && JSON.parse(s)[2] !== JSON.parse(token)[2]))];
      const previous=work.tasks.find(t=>t.goal===goal);
      const original=correction && work.tasks.find(t=>t.id===correction);
      const task: Task = { id, at, seat, token, recipient, goal, message, dependency, correction,
        issue:b.issue,plan:b.plan,step:b.step,revision:company.revision,thread:previous?.thread ?? previous?.id ?? id,
        cap:b.cap, scope:b.scope, file:b.file, deadline:b.deadline, reviewers:original ? original.reviewers : reviewers, state: 'pending', events: [] };
      return { ...next, tasks: [task, ...work.tasks] };
    }
    case 'queued': case 'failed': case 'accepted': case 'returned': case 'cancelled': {
      const task = work.tasks.find(t => t.id === action.id);
      if (work.dispatch?.task===action.id || !task || !valid(action.note, 4000)) return;
      const state = action.kind;
      if (state === 'queued' || state === 'failed') {
        if (task.state !== 'pending') return;
        if (state === 'queued' && work.tasks.some(t => t.receipt === action.note.trim())) return;
      } else if (task.state !== 'queued') return;
      const note = action.note.trim();
      const updated: Task = { ...task, state, events: [...task.events, { at, state, note }] };
      if (['accepted','returned','cancelled'].includes(state)) updated.decidedBy=company.owner;
      if (state === 'queued') {
        if(action.taskId && work.tasks.some(t=>t.taskId===action.taskId && t.token===task.token)) return;
        updated.receipt = note;
        if (Number.isSafeInteger(action.taskId) && action.taskId! > 0) updated.taskId = action.taskId;
      }
      return { ...next, tasks: work.tasks.map(t => t === task ? updated : t) };
    }
    default: return operate(company,work,action,id);
  }
}

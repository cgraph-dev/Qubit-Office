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
};
export type Task = Brief & {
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
export type Work = Operations & { version: number; paused: boolean; tasks: Task[] };
export const emptyWork = (): Work => ({ version: 0, paused: false, tasks: [] });
export type Action = Operation
  | { kind: 'approveNext'; seat:IslandSeat; token:string; revision:number; text:string; scope:string }
  | { kind: 'withdraw' }
  | { kind: 'pause' | 'resume' }
  | { kind: 'reserve'; brief: Brief; revision: number }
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
      if ((b.file !== undefined && !valid(b.file,512,true)) || (b.cap !== undefined && !money(b.cap)) || (b.scope !== undefined && !valid(b.scope,4096,true)) ||
          (b.deadline !== undefined && !valid(b.deadline,512,true))) return;
      const policy = work.policies?.[b.seat];
      if (policy && (b.cap === undefined || b.cap > policy.cents)) return;
      const {spent,reserved,unknown} = totals(work.tasks);
      if (work.budget !== undefined && (unknown || b.cap === undefined || spent + reserved + b.cap > work.budget)) return;
      if (b.dependency && !work.tasks.some(t => t.id === b.dependency && t.state === 'accepted')) return;
      if (b.correction) {
        const original = work.tasks.find(t => t.id === b.correction);
        if (!original || original.state !== 'returned' || original.token !== b.token ||
            original.goal !== b.goal || original.seat !== b.seat || original.message === b.message ||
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
      const task: Task = { id, at, seat, token, recipient, goal, message, dependency, correction,
        cap:b.cap, scope:b.scope, file:b.file, deadline:b.deadline, reviewers, state: 'pending', events: [] };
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
      if (state === 'queued') {
        updated.receipt = note;
        if (Number.isSafeInteger(action.taskId) && action.taskId! > 0) updated.taskId = action.taskId;
      }
      return { ...next, tasks: work.tasks.map(t => t === task ? updated : t) };
    }
    default: return operate(company,work,action,id);
  }
}

import { parseAssignments, type Company, type IslandSeat } from './companies';
import type { Task, Work } from './island-work';

export type Schedule = {
  cadence: 'daily' | 'weekly' | 'event';
  zone: string; hour: number; weekday: number; quietFrom: number; quietTo: number;
  reviewer: IslandSeat; goal: string; cents: number; concurrency?: number;
};
export type Checkpoint = { id: string; task?: string; at: number; goal: string; reviewer: string; cents: number; done?: number };
export type Opinion = { token: string; option: string; risk: string; cents: number };
export type Meeting = { id: string; at: number; goal: string; members: string[]; opinions: Opinion[]; decision?: string };
export type Policy = { role: string; model: string; tools: string; alternate: string; cents: number };
export type Dispatch = {
  task: string; revision: number; phase: 'approved'|'ready'|'staging'|'confirming';
  attempts: number; lease: number; attempt?: string;
};
export type Operations = {
  dispatch?: Dispatch;
  incident?: { at:number; task:string; reason:'stale'|'retry'|'uncertain'|'withdrawn' };
  schedule?: Schedule & { next: number; token: string };
  checks?: Checkpoint[];
  events?: string[];
  decisions?: { at: number; text: string; source: string }[];
  meetings?: Meeting[];
  budget?: number;
  policies?: Partial<Record<IslandSeat, Policy>>;
};
export type Operation =
  | { kind: 'schedule'; schedule: Schedule }
  | { kind: 'disableSchedule' }
  | { kind: 'finishCheck'; id: string }
  | { kind: 'decision'; text: string; source: string }
  | { kind: 'meeting'; goal: string; members: string[] }
  | { kind: 'opinion'; id: string; entry: Opinion }
  | { kind: 'recommend'; id: string; decision: string }
  | { kind: 'budget'; cents: number }
  | { kind: 'policy'; seat: IslandSeat; policy: Policy }
  | { kind: 'cost'; id: string; cents: number; evidence: string };

export const money = (v: unknown): v is number => Number.isSafeInteger(v) && Number(v) >= 0 && Number(v) <= 100_000_000;
const text = (v: unknown, optional = false): v is string =>
  typeof v === 'string' && v.length <= 12000 && !v.includes('\0') && (optional || !!v.trim());
export function totals(tasks: Task[]) {
  let spent = 0, reserved = 0, unknown = 0;
  for (const t of tasks) {
    if (t.cost) spent += t.cost.cents;
    else if (t.state !== 'failed') {
      if (t.cap !== undefined) reserved += t.cap;
      else unknown++;
    }
  }
  return { spent, reserved, unknown };
}

function localTime(zone: string) {
  const format = new Intl.DateTimeFormat('en-US', { timeZone:zone, weekday:'short', hour:'2-digit',
    minute:'2-digit', hourCycle:'h23' });
  return (at: number) => {
    const parts = Object.fromEntries(format.formatToParts(at).map(p => [p.type,p.value]));
    return { day: ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(parts.weekday),
      hour:Number(parts.hour), minute:Number(parts.minute) };
  };
}
function quiet(s: Schedule, hour: number) {
  return s.quietFrom <= s.quietTo ? hour >= s.quietFrom && hour < s.quietTo :
    hour >= s.quietFrom || hour < s.quietTo;
}
// Walk real instants so daylight-saving gaps and half-hour offsets stay local.
export function nextRun(s: Schedule, now: number): number | undefined {
  if (!s || ![1,2,3,4].includes(s.concurrency ?? 1) || !text(s.zone) || s.zone.length > 80 || !text(s.goal) || !money(s.cents) ||
      !['event','daily','weekly'].includes(s.cadence) || !Number.isInteger(s.weekday) ||
      s.weekday < 0 || s.weekday > 6 || ![s.hour,s.quietFrom,s.quietTo].every(h => Number.isInteger(h) && h>=0 && h<24)) return;
  try {
    const local = localTime(s.zone);
    if (s.cadence === 'event') return 0;
    if (quiet(s,s.hour)) return;
    let at = Math.floor(now/60000)*60000 + 60000;
    for (let i=0; i<15*24*4; i++) {
      const t = local(at);
      if (t.minute === 0 && t.hour === s.hour && (s.cadence === 'daily' || t.day === s.weekday)) return at;
      at += (15 - t.minute % 15)*60000;
    }
  } catch { return; }
}

export function quietNow(s:Schedule,now:number) {
  return quiet(s,localTime(s.zone)(now).hour);
}

export function due(company: Company, w: Work, now: number, event = ''): Work | undefined {
  const s = w.schedule;
  if (!s || w.paused || company.assignments?.[s.reviewer] !== s.token ||
      (w.checks ?? []).filter(c=>!c.done).length >= (s.concurrency ?? 1) || quietNow(s,now)) return;
  if (s.cadence==='event') event=event || w.events?.[0] || '';
  if (s.cadence === 'event' ? !event : !s.next || s.next > now) return;
  const id = event || String(s.next);
  if (w.checks?.some(c => c.id === id)) return;
  const dispatch=w.dispatch?.phase==='approved' ? {...w.dispatch,phase:'ready' as const} : w.dispatch;
  const check = { id, task:w.dispatch?.phase==='approved' ? w.dispatch.task : undefined, at:now, goal:s.goal, reviewer:s.token, cents:s.cents };
  return { ...w, dispatch, version:w.version+1, events:w.events?.filter(e=>e!==id), schedule:{...s,next:nextRun(s,now) ?? 0}, checks:[check,...w.checks ?? []] };
}

export function operate(company: Company, w: Work, a: Operation, id: string): Work | undefined {
  const at = Date.now();
  const next = { ...w, version:w.version+1 };
  const eligible = (token: string) => !!parseAssignments({assistant:token},company);
  switch (a.kind) {
    case 'budget':
      if (!money(a.cents)) return;
      return {...next,budget:a.cents};
    case 'policy': {
      const p = a.policy;
      if (!p || !Object.hasOwn(company.assignments ?? {},a.seat) || !text(p.role) ||
          !text(p.model,true) || !text(p.tools,true) || !money(p.cents) ||
          !text(p.alternate,true) || (p.alternate && (!eligible(p.alternate) || p.alternate === company.assignments?.[a.seat]))) return;
      return {...next,policies:{...w.policies,[a.seat]:p}};
    }
    case 'cost': {
      const task = w.tasks.find(t => t.id === a.id);
      if (!task?.receipt || task.cost || !money(a.cents) || !text(a.evidence)) return;
      return {...next,tasks:w.tasks.map(t => t === task ? {...t,cost:{at,cents:a.cents,evidence:a.evidence}} : t)};
    }
    case 'decision':
      if (!text(a.text) || !text(a.source)) return;
      return {...next, decisions:[{at,text:a.text,source:a.source},...w.decisions ?? []]};
    case 'meeting': {
      if (!text(a.goal) || !Array.isArray(a.members) || a.members.length !== 4 ||
          !a.members.every(eligible) || new Set(a.members.map(t=>JSON.parse(t)[2])).size !== 4) return;
      const meeting = {id,at,goal:a.goal,members:a.members,opinions:[]};
      return {...next,meetings:[meeting,...w.meetings ?? []]};
    }
    case 'opinion': case 'recommend': {
      const m = w.meetings?.find(m => m.id === a.id);
      if (!m || m.decision) return;
      let changed: Meeting;
      if (a.kind === 'opinion') {
        const e = a.entry;
        if (!e || !m.members.includes(e.token) || m.opinions.some(o=>o.token===e.token) ||
            !text(e.option) || !text(e.risk) || !money(e.cents)) return;
        changed = {...m,opinions:[...m.opinions,e]};
      } else {
        if (m.opinions.length !== 4 || !text(a.decision)) return;
        changed = {...m,decision:a.decision};
      }
      return {...next,meetings:w.meetings!.map(x=>x===m?changed:x)};
    }
    case 'schedule': {
      if(w.dispatch) return;
      const s = a.schedule;
      const time = nextRun(s,at);
      if (time === undefined || !Object.hasOwn(company.assignments ?? {},s.reviewer)) return;
      const token = company.assignments?.[s.reviewer];
      if (!token) return;
      return {...next,events:[],schedule:{...s,token,next:time}};
    }
    case 'disableSchedule':
      if(w.dispatch) return;
      return {...next,schedule:undefined,events:[]};
    case 'finishCheck':
      if (!w.checks) return;
      const check=w.checks.find(c=>c.id===a.id && !c.done);
      if (!check || (check.task && w.tasks.some(t=>t.id===check.task && ['pending','queued'].includes(t.state)))) return;
      return {...next,checks:w.checks.map(c=>c.id===a.id?{...c,done:at}:c)};
  }
}

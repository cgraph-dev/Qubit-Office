import type {DispatchTurn} from './city-dispatch';
export type Member={id:string;name:string;role:string;skills:string[];office?:string};
export type WorkTarget='qubit-chat'|'qubit-cli'|'terminal'|'vscode'|'opencode'|'codex'|'claude-code'|'gemma';
export type GoalStep={skill:string;task:string;member?:string};
export type TeamJob={
  lessonOf?:string;
  reviewUntil?:number;
  withdrawnAt?:number;
  vault?:'conflict'|'unavailable'|'separate'|'preserved';
  boardError?:'conflict'|'offline';
  goal?:{steps:GoalStep[];reviewer?:'gemma';dispatch?:DispatchTurn[];receipt?:string;stop?:boolean;direct?:boolean;error?:string};
  id:string;at:number;members:Member[];channel:string;brief:string;parent?:string;tool?:CityTool;target?:WorkTarget;worker?:boolean|'codex'|'gemma';
  state:'working'|'ready'|'accepted'|'returned'|'failed';
  outputs:{member:string;answer:string;model:string;receipt:string;file?:{name:string;text:string;sha256:string};evidence?:string;
    check?:{passed:boolean;reason:string;receipt:string;attempt:number};usage?:{session:string;calls:number;tokens:number;cost:number}}[];
  review?:string;reader?:string;routine?:string;source?:string;
  board?:{fingerprint?:string;issue:string;approval:string;label:string;status:string;spent:number;budget:number};
};
export type Routine={daily?:number;zone?:string;quietStart?:string;quietEnd?:string;office:string;brief:string;skill:string;minutes:number;next:number;enabled:boolean};
export type Team={guest?:boolean;routine?:Routine;routines?:Routine[];syncRooms?:boolean;intake?:boolean;discovery?:boolean;version:number;members:Member[];jobs:TeamJob[]};
export const reviewWindow=24*60*60*1000;
export const reviewExpired=(job:TeamJob)=>job.state==='ready'&&Date.now()>=(job.reviewUntil??job.at+reviewWindow);
export type TeamAction=
  | {kind:'renew-review';id:string}
  | {kind:'withdraw';id:string}
  | {kind:'resolve-vault';id:string;copy:boolean}
  | {kind:'lesson';id:string;approved:true}
  | {kind:'goal';reviewer?:'gemma';target?:WorkTarget;executive?:boolean;office:string;brief:string;approved:true}
  | {kind:'resume';id:string}
  | {kind:'stop';id:string}
  | {kind:'discovery';enabled:boolean}
  | ({kind:'routine'} & Omit<Routine,'next'|'enabled'>)
  | {kind:'pause';office?:string;paused:boolean}
  | {kind:'intake';enabled:boolean}
  | {kind:'mirror';enabled:boolean}
  | {kind:'sync';id:string}
  | {kind:'save';members:Member[]}
  | {kind:'run';members:Member[];channel:string;brief:string;parent?:string;tool?:CityTool;target?:WorkTarget;worker?:boolean|'codex'|'gemma';approved:true}
  | {kind:'review';id:string;review:string;accepted:boolean};

export type CityTool='all'|'git'|'files'|'changes';
export function staffOffice(roster:Member[],office:string,skill:string,specialty:string){
  const local=roster.filter(m=>m.id.startsWith('resident/')&&(!m.office||m.office===office));
  const match=local.find(m=>m.office===office&&m.skills.includes(skill))??
    local.find(m=>!m.office&&m.skills.includes(skill));
  if(match)return {...match,office};
  const trainee=local.find(m=>!m.office&&m.skills.length<4);
  if(!trainee)return;
  return {...trainee,role:specialty,office,skills:[skill,...trainee.skills]};
}

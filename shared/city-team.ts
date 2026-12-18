export type Member={id:string;name:string;role:string;skills:string[];office?:string};
export type GoalStep={skill:string;task:string;member?:string};
export type TeamJob={
  lessonOf?:string;
  goal?:{steps:GoalStep[];receipt?:string;stop?:boolean;direct?:boolean;error?:string};
  id:string;at:number;members:Member[];channel:string;brief:string;parent?:string;tool?:CityTool;worker?:boolean|'codex';
  state:'working'|'ready'|'accepted'|'returned'|'failed';
  outputs:{member:string;answer:string;model:string;receipt:string;file?:{name:string;text:string;sha256:string};evidence?:string;
    check?:{passed:boolean;reason:string;receipt:string;attempt:number};usage?:{session:string;calls:number;tokens:number;cost:number}}[];
  review?:string;reader?:string;routine?:string;source?:string;
  board?:{issue:string;approval:string;label:string;status:string;spent:number;budget:number};
};
export type Routine={daily?:number;zone?:string;quietStart?:string;quietEnd?:string;office:string;brief:string;skill:string;minutes:number;next:number;enabled:boolean};
export type Team={guest?:boolean;routine?:Routine;routines?:Routine[];syncRooms?:boolean;intake?:boolean;discovery?:boolean;version:number;members:Member[];jobs:TeamJob[]};
export type TeamAction=
  | {kind:'lesson';id:string;approved:true}
  | {kind:'goal';office:string;brief:string;approved:true}
  | {kind:'resume';id:string}
  | {kind:'stop';id:string}
  | {kind:'discovery';enabled:boolean}
  | ({kind:'routine'} & Omit<Routine,'next'|'enabled'>)
  | {kind:'pause';office?:string;paused:boolean}
  | {kind:'intake';enabled:boolean}
  | {kind:'mirror';enabled:boolean}
  | {kind:'sync';id:string}
  | {kind:'save';members:Member[]}
  | {kind:'run';members:Member[];channel:string;brief:string;parent?:string;tool?:CityTool;worker?:boolean|'codex';approved:true}
  | {kind:'review';id:string;review:string;accepted:boolean};

export type CityTool='git'|'files'|'changes';
export function staffOffice(roster:Member[],office:string,skill:string,specialty:string){
  const local=roster.filter(m=>m.id.startsWith('resident/')&&(!m.office||m.office===office));
  const match=local.find(m=>m.office===office&&m.skills.includes(skill))??
    local.find(m=>!m.office&&m.skills.includes(skill));
  if(match)return {...match,office};
  const trainee=local.find(m=>!m.office&&m.skills.length<4);
  if(!trainee)return;
  return {...trainee,role:specialty,office,skills:[skill,...trainee.skills]};
}

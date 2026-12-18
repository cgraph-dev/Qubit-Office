export type Member={id:string;name:string;role:string;skills:string[];office?:string};
export type TeamJob={
  id:string;at:number;members:Member[];channel:string;brief:string;parent?:string;
  state:'working'|'ready'|'accepted'|'returned'|'failed';
  outputs:{member:string;answer:string;model:string;receipt:string}[];
  review?:string;
};
export type Team={version:number;members:Member[];jobs:TeamJob[]};
export type TeamAction=
  | {kind:'save';members:Member[]}
  | {kind:'run';members:Member[];channel:string;brief:string;parent?:string;approved:true}
  | {kind:'review';id:string;review:string;accepted:boolean};

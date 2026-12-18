/** Profile-level inventory only. A seat still needs runner admission and tool consent. */
export interface CityRuntime {
  profile:string;
  caps?:Record<string,number>;
  seats:{provider?:string;model?:string;room?:string;autonomy?:string;turnLimit?:number;turnsUsed?:number;id:number;slug:string;seat_type:string;supervisor_id:number|null;status:string;open:number}[];
  skills:string[];
  mcp:{name:string;invocable:boolean;enabled:boolean}[];
  plugins:string[];
  external:string;
  stopped:boolean;
  autowork:boolean;
  dispatch:boolean;
  interval:number;
  unsettled:number;
  unassigned:number;
}

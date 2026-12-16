import { tr } from '../../../shared/i18n';

declare const __DEMO_PHRASES__: string[][];
const direct = new Map<string,string>();
const patterns: {key:string; parts:string[]; slots:number[]}[]=[];
function init(){
  if(direct.size || typeof __DEMO_PHRASES__==='undefined')return;
  for(const [key,...variants] of __DEMO_PHRASES__){
    for(const text of new Set([key,...variants])){
      const slots=Array.from(text.matchAll(/\{(\d+)\}/g),m=>Number(m[1]));
      if(!slots.length)direct.set(text,key);
      else patterns.push({key,slots,parts:text.split(/\{\d+\}/)});
    }
  }
  patterns.sort((a,b)=>b.parts.join('').length-a.parts.join('').length);
}
function phrase(value:string,depth=0):string{
  const exact=direct.get(value);
  if(exact)return tr(exact);
  if(depth>2||value.length>512)return value;
  outer:for(const {key,parts,slots} of patterns){
    if(!value.startsWith(parts[0])||!value.endsWith(parts[slots.length]))continue;
    let pos=parts[0].length;
    const args:string[]=[];
    for(let i=0;i<slots.length;i++){
      const end=i===slots.length-1 ? value.length-parts[i+1].length : value.indexOf(parts[i+1],pos);
      if(end<=pos)continue outer;
      args[slots[i]]=value.slice(pos,end);
      pos=end+parts[i+1].length;
    }
    return tr(key,args.map(arg=>phrase(arg,depth+1)));
  }
  return value;
}
const fields=new Set(['title','text','detail','role','label','recap','ask','description','subject','content','waitingFor']);
export function translateDemo(item:object){
  init();
  for(const [field,value] of Object.entries(item)){
    if(value && typeof value==='object') translateDemo(value);
    else if(typeof value==='string' && fields.has(field))Reflect.set(item,field,phrase(value));
  }
}

import type {Routine,TeamJob} from './city-team';

type Schedule=Pick<Routine,'zone'|'daily'|'quietStart'|'quietEnd'>;
export function validWindow(r:Schedule){
  if(r.daily!==undefined&&(!Number.isInteger(r.daily)||r.daily<1||r.daily>24))return false;
  if(r.zone!==undefined){
    if(typeof r.zone!=='string'||r.zone.length>80)return false;
    try{new Intl.DateTimeFormat('en',{timeZone:r.zone});}catch{return false;}
  }
  if(r.quietStart===undefined&&r.quietEnd===undefined)return true;
  return [r.quietStart,r.quietEnd].every(v=>typeof v==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(v));
}
export function routineWindow(rule:Routine,jobs:TeamJob[],now:number){
  if(!rule.enabled)return 'Paused';
  if(!validWindow(rule))return 'Check schedule';
  const fmt=new Intl.DateTimeFormat('en-GB',{timeZone:rule.zone??'UTC',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  const date=fmt.format(now),time=date.slice(-5),start=rule.quietStart,end=rule.quietEnd;
  const previous=jobs.filter(j=>j.routine==='room/'+rule.office);
  if(previous.some(j=>j.state==='ready'||j.state==='working'))return 'Awaiting completion or review';
  if(previous[0]?.state==='returned'){
    const chain=new Set([previous[0].id]);
    let resolved=false;
    for(let i=jobs.length-1;i>=0;i--){
      const job=jobs[i];
      if(job.parent&&chain.has(job.parent)&&job.channel==='room/'+rule.office){
        chain.add(job.id);
        if(job.state==='accepted')resolved=true;
      }
    }
    if(!resolved)return 'Revision required';
  }
  if(previous.filter(j=>fmt.format(j.at).slice(0,10)===date.slice(0,10)).length>=(rule.daily??4))return 'Daily limit reached';
  if(start&&end&&(start<end?time>=start&&time<end: start>end&&(time>=start||time<end)))return 'Quiet hours';
  return now>=rule.next?'Due':'Scheduled';
}

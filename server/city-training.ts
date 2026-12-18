import type {Team,TeamJob} from '../shared/city-team';
import {privateDetails} from '../shared/island-safety';
import {formats} from '../shared/city-deliverables';

export function courseFor(t:Team,id:string){
  const job=t.jobs.find(item=>item.id===id);
  if(!job||job.state!=='returned'||job.lessonOf||!/^room\/[a-z0-9_-]+$/.test(job.channel))return;
  if(t.jobs.some(j=>j.lessonOf===id))return;
  const last=job.outputs.at(-1);
  const review=job.review||last?.check?.reason;
  const skill=job.goal?.steps[Math.max(0,job.outputs.length-1)]?.skill??job.members[0]?.skills[0];
  if(!review?.trim()||!skill||!formats.has(skill))return;
  const brief=['Training only. Do not execute or publish the original request.',
    'Original assignment: '+job.brief.slice(0,1800),'Feedback: '+review.slice(0,1200),
    'Example under review: '+(last?.answer??'').slice(0,1600)].join('\n');
  if(privateDetails(brief))return;
  const goal:NonNullable<TeamJob['goal']>={steps:[
    {skill:'star/teach-me',task:'Explain the specific review failure. Set one short practical exercise that corrects it, including an observable pass criterion. Leave the answer to the learner.'},
    {skill,task:'Complete the exercise in the previous lesson. Give the corrected work and demonstrate how it meets the lesson criterion and addresses the original feedback.'}
  ]};
  return {brief,goal,channel:job.channel,lessonOf:id};
}

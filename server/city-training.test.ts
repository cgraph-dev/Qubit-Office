import {it,expect} from 'vitest';
import {courseFor} from './city-training';
import type {Team,TeamJob} from '../shared/city-team';
const job:TeamJob={id:'a',at:10,brief:'Draft a plan',state:'returned',channel:'room/hall',review:'Add one metric',members:[{name:'R',id:'resident/R',role:'Reviewer',skills:['omc/reviews']}],outputs:[]};
const team=(...jobs:TeamJob[]):Team=>({jobs,members:[],version:1});
it('binds training to a shared rejection and rejects duplicate or private sources',()=>{
  const plan=courseFor(team(job),'a')!;
  expect(plan.goal.steps.map(s=>s.skill)).toEqual(['star/teach-me','omc/reviews']);
  expect(plan.brief).toContain(job.review);
  expect(courseFor(team({...job,channel:'dm/agent'}),'a')).toBeUndefined();
  expect(courseFor(team({...job,state:'accepted'}),'a')).toBeUndefined();
  expect(courseFor(team(job,{...job,id:'b',lessonOf:'a'}),'a')).toBeUndefined();
});

import {expect,it} from 'vitest';
import type {OfficeSnapshot} from '../../../../shared/types';
import type {TeamJob} from '../../../../shared/city-team';
import {projectJobs} from './job-rooms';
import {localProfile} from './localVisits';
it('creates stable shared rooms with overflow without projecting private or remote work',()=>{
  const agents=['A','B','C','D','E'].map(localProfile);
  const job={id:'shared',channel:'room/bank',state:'working',at:10,outputs:[],members:agents.slice(0,4)} as unknown as TeamJob;
  const project=(jobs:TeamJob[])=>{
    const snap={rooms:[],agents} as unknown as OfficeSnapshot;
    projectJobs(snap,'bank',jobs);return snap;
  };
  const s=project([{...job,id:'private',channel:'dm/resident/A'},job]);
  expect(s.rooms.map(r=>r.id)).toEqual(['venue/bank/job/shared/0','venue/bank/job/shared/1']);
  expect(s.agents.filter(a=>a.status==='working')).toHaveLength(1);
  expect(s.agents[4].roomId).toBe('');
  expect(project([{...job,state:'accepted'}]).rooms).toHaveLength(0);
  expect(agents[0].status).toBe('idle');
});

it.each(['brainstorm options','debug crash','urgent outage'])('keeps %s rooms unique by job and overflow', brief => {
  const agents=['A','B','C','D','E'].map(localProfile);
  const snapshot={ rooms:[], agents } as unknown as OfficeSnapshot;
  const job={id:'one',brief,channel:'room/bank',state:'working',at:10,outputs:[],members:agents.slice(0,4)} as unknown as TeamJob;
  projectJobs(snapshot,'bank',[job,{...job,id:'two',members:agents.slice(4).map(a=>({id:a.id,name:a.name,role:'reviewer',skills:[]}))}]);
  const ids=snapshot.rooms.map(r=>r.id);
  expect(ids).toHaveLength(3);
  expect(new Set(ids).size).toBe(3);
  expect(ids.every(id=>id.startsWith('venue/bank/usecase/'))).toBe(true);
  expect(ids.map(id=>snapshot.agents.filter(a=>a.roomId===id).length)).toEqual([3,1,1]);
});

import {projectScene} from './venueSnapshot';
it('creates separate activity rooms without moving active workers or changing fixed wings',()=>{
  const home='venue/bank';
  const people=['A','B'].map(localProfile).map(a=>({...a,roomId:home}));
  people[1].status='working';
  function project(activity?:string){
    const s={meta:{startedAt:1},rooms:[{id:home,name:'Bank'}],agents:people} as unknown as OfficeSnapshot;
    projectScene(s,'bank',activity,'Studio',people.map(a=>a.id));
    return s;
  }
  expect(project().rooms).toHaveLength(1);
  expect(project('tour').agents.map(a=>a.roomId)).toEqual([home+'/scene/tour',home]);
  expect(project('review').rooms.map(r=>r.id)).toEqual([home,home+'/scene/review']);
  expect(people[0].roomId).toBe(home);
});

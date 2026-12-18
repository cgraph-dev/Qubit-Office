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

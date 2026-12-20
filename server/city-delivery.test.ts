import {it,expect,vi} from 'vitest';
import type {TeamJob} from '../shared/city-team';
import {deliver} from './city-delivery';
import {applicationReply} from './city-applications';
import {strataDraft} from './island-strata';
vi.mock('./city-applications',async original=>({...await original<typeof import('./city-applications')>(),applicationReply:vi.fn()}));
vi.mock('./island-strata',()=>({strataDraft:vi.fn()}));

it.each(['terminal','vscode','opencode','claude-code'])('routes %s failures without substituting a local answer',async target=>{
  vi.mocked(applicationReply).mockRejectedValueOnce(Error('No reply'));
  await expect(deliver({target,worker:false} as TeamJob,'test')).rejects.toThrow('No reply');
  expect(applicationReply).toHaveBeenCalledWith(target,'test');
  expect(strataDraft).not.toHaveBeenCalled();
});

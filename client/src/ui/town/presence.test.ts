import { expect, it } from 'vitest';
import type { AgentInfo } from '../../../../shared/types';
import { visitors } from './presence';

it('never fills an empty room with an idle agent from elsewhere', () => {
  const agent = { id: 'outside', status: 'idle' } as AgentInfo;
  expect(visitors([agent], new Set(), new Set())).toEqual([]);
});

it('drops dismissed, busy and background visitors from local activities', () => {
  const agents = ['here', 'dismissed', 'busy', 'other'].map((id) =>
    ({ id, background: id === 'other', status: id === 'busy' ? 'working' : 'idle' }) as AgentInfo);
  expect(visitors(agents, new Set(agents.map((a) => a.id)), new Set(['dismissed']))).toEqual([agents[0]]);
});

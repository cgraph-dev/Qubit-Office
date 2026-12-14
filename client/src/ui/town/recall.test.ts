import { expect, it } from 'vitest';
import type { AgentInfo } from '../../../../shared/types';
import { recallKind } from './recall';

it('distinguishes approval requests, new work and inactive sessions', () => {
  const kind = (status: AgentInfo['status'], background = false) =>
    recallKind({status, background} as AgentInfo);
  expect(kind('waiting')).toBe('waiting');
  expect(kind('working')).toBe('work');
  expect(kind('shell')).toBe('work');
  expect(kind('waiting', true)).toBeUndefined();
  expect(kind('offline')).toBeUndefined();
  expect(kind('done')).toBeUndefined();
  expect(kind('idle')).toBeUndefined();
  expect(recallKind(undefined)).toBeUndefined();
});

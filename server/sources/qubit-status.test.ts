import { expect, it } from 'vitest';
import { officeStatus } from './qubit';

it('keeps a busy seat out of the street throughout a provider turn', () => {
  for (const state of ['working', 'walking', 'carrying', 'meeting', 'glow', 'settling'])
    expect(officeStatus(state)).toBe('working');
  for (const state of ['paused', 'blocked', 'walking_to_manager', 'stopped'])
    expect(officeStatus(state)).toBe('waiting');
  for (const state of ['idle', 'shell', 'waiting', 'done', 'offline'])
    expect(officeStatus(state)).toBe(state);
  expect(officeStatus()).toBe('idle');
  expect(officeStatus('unknown')).toBe('idle');
});

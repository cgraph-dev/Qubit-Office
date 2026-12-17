import { it, expect } from 'vitest';
import { plans } from '../layout/departments';
import { exhibits } from '../layout/venue';
import { visitActions } from './visitActions';

it('gives every public display and department a routine within one reservation', () => {
  const all = [...Object.values(plans).flat(), ...Object.values(exhibits).flatMap(row => row.slice(1))];
  for (const key of new Set(all)) {
    if (['library','books','pavilion','pitch','hoops','net'].includes(key)) continue;
    const steps = visitActions(key, 12000, true);
    expect(steps.length, key).toBeGreaterThan(1);
    expect(steps.every(s => s.t === 'act' && s.seated), key).toBe(true);
    expect(steps.reduce((n,s) => n + (s.t === 'act' ? s.ms : 0), 0)).toBe(12000);
  }
});

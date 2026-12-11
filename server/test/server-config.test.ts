import { describe, expect, it } from 'vitest';
import { loadConfig } from '../config';

const env = (values: Record<string, string>): NodeJS.ProcessEnv => ({ HOME: '/tmp', ...values });

describe('Qubit Office server config', () => {
  it('reads QUBIT_OFFICE_PORT and QUBIT_OFFICE_HOST', () => {
    const c = loadConfig(env({
      QUBIT_OFFICE_PORT: '5010',
      QUBIT_OFFICE_HOST: '127.0.0.1',
    }), []);
    expect(c.port).toBe(5010);
    expect(c.host).toBe('127.0.0.1');
  });

  it('defaults to 4747 on loopback', () => {
    const c = loadConfig(env({}), []);
    expect(c.port).toBe(4747);
    expect(c.host).toBe('127.0.0.1');
  });

  it('falls back to 4747 for an invalid port', () => {
    expect(loadConfig(env({ QUBIT_OFFICE_PORT: 'not-a-port' }), []).port).toBe(4747);
    expect(loadConfig(env({ QUBIT_OFFICE_PORT: '0' }), []).port).toBe(4747);
    expect(loadConfig(env({ QUBIT_OFFICE_PORT: '70000' }), []).port).toBe(4747);
  });
});

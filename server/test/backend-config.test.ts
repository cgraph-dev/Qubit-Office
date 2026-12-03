import { describe, expect, it } from 'vitest';
import { loadConfig } from '../config';

const env = (values: Record<string, string>): NodeJS.ProcessEnv => ({ HOME: '/tmp', ...values });

describe('Qubit Office backend config', () => {
  it('reads QUBIT_OFFICE_PORT, HOST and BACKEND', () => {
    const c = loadConfig(env({
      QUBIT_OFFICE_PORT: '5010',
      QUBIT_OFFICE_HOST: '127.0.0.1',
      QUBIT_OFFICE_BACKEND: 'qubit',
    }), []);
    expect(c.port).toBe(5010);
    expect(c.host).toBe('127.0.0.1');
    expect(c.backend).toBe('qubit');
  });

  it('falls back to HABBLAUD_PORT and keeps auto by default', () => {
    const c = loadConfig(env({ HABBLAUD_PORT: '4848' }), []);
    expect(c.port).toBe(4848);
    expect(c.backend).toBe('auto');
  });

  it('lets QUBIT_OFFICE_PORT win and falls back to HABBLAUD_PORT when it is invalid', () => {
    expect(loadConfig(env({ QUBIT_OFFICE_PORT: '5000', HABBLAUD_PORT: '4848' }), []).port).toBe(5000);
    expect(loadConfig(env({ QUBIT_OFFICE_PORT: 'not-a-port', HABBLAUD_PORT: '4848' }), []).port).toBe(4848);
  });

  it('falls back to auto with a warning for an unknown backend', () => {
    const c = loadConfig(env({ QUBIT_OFFICE_BACKEND: 'wat' }), []);
    expect(c.backend).toBe('auto');
    expect(c.backendWarning).toContain('unknown QUBIT_OFFICE_BACKEND');
  });
});

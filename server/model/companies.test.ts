import { expect, it } from 'vitest';
import { writeFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { blankCompany, backupCompany, restoreCompany, parseCompany } from '../../shared/companies';
import { tempDir } from '../test/fixtures';
import { CompanyStore } from './companies';

function example(name: string) {
  const d = blankCompany();
  d.name = name;
  d.owner = 'Sam';
  d.workspace = 'Shared label';
  d.goal = 'Review draft';
  d.departments[1].enabled = true;
  d.departments[1].plan = 'Private ' + name;
  return d;
}
it('keeps independent records for the same building and workspace after restart', async () => {
  const tmp = tempDir();
  try {
    const store = new CompanyStore(tmp.dir);
    const a = await store.save(example('North')),
      b = await store.save(example('South'));
    if (typeof a === 'string' || typeof b === 'string') throw Error('save');
    expect(a.id).not.toBe(b.id);
    const copy = new CompanyStore(tmp.dir);
    expect(await copy.get(a.id)).toEqual(a);
    expect(JSON.stringify(await copy.list())).not.toContain('Private');
    const attempts = await Promise.all([copy.save(example('Revised'), a), copy.save(example('Stale'), a)]);
    expect(attempts[1]).toBe('conflict');
    expect((await copy.get(a.id))?.revision).toBe(2);
    expect(await copy.get(b.id)).toEqual(b);
    const backup = backupCompany(a);
    expect(backup).not.toContain(a.id);
    const restored = await copy.save(restoreCompany(backup)!);
    expect(restored).toMatchObject(example('North'));
    expect(await copy.list()).toHaveLength(3);
  } finally {
    tmp.cleanup();
  }
});
it('does not overwrite damaged records', async () => {
  const tmp = tempDir();
  try {
    const store = new CompanyStore(tmp.dir);
    const a = await store.save(example('Original'));
    if (typeof a === 'string') throw Error('save');
    const path = join(tmp.dir, a.id + '.json');
    writeFileSync(path, '{');
    await expect(store.save(example('New'), a)).rejects.toThrow();
    expect(readFileSync(path, 'utf8')).toBe('{');
  } finally {
    tmp.cleanup();
  }
});
it('validates required fields, department identities and backup versions', () => {
  const a = example('North');
  expect(parseCompany({ ...a, name: ' ' })).toBeUndefined();
  expect(parseCompany({ ...a, goal: 'x'.repeat(1001) })).toBeUndefined();
  expect(
    parseCompany({ ...a, departments: a.departments.map((d) => ({ ...d, enabled: false })) }),
  ).toBeUndefined();
  expect(restoreCompany(backupCompany(a).replace('.v1', '.v0'))).toBeUndefined();
  expect(parseCompany({ ...a, fees: 1, id: 'other' })).toEqual(a);
  a.departments[3] = a.departments[1];
  expect(parseCompany(a)).toBeUndefined();
});

it('keeps session preferences scoped, revision checked and out of backups', async () => {
  const tmp = tempDir();
  try {
    const store = new CompanyStore(tmp.dir);
    const draft = example('Pier');
    const original = await store.save(draft);
    if (typeof original === 'string') throw Error('save');
    const assistant = JSON.stringify(['qubit', 'local', 'qubit:test:0', 'a']);
    const cinema = JSON.stringify(['qubit', 'local', 'qubit:test:1', 'b']);
    const assignments = { assistant, cinema };
    for (const invalid of [{ studio: cinema }, { assistant: 'demo:1' }, { cinema: '[]' }]) {
      expect(await store.save(draft, { ...original, assignments: invalid })).toBe('invalid');
    }
    const saved = await store.save(draft, { ...original, assignments });
    if (typeof saved === 'string') throw Error('save');
    expect(await store.save(draft, original)).toBe('conflict');
    expect((await new CompanyStore(tmp.dir).get(saved.id))?.assignments).toEqual(assignments);
    expect(backupCompany(saved)).not.toContain('qubit:test');
    expect(JSON.stringify(await store.list())).not.toContain('qubit:test');
    expect(await store.save(restoreCompany(backupCompany(saved))!)).not.toHaveProperty('assignments');
    draft.departments[0].enabled = true;
    expect(await store.save(draft, { ...saved, assignments: { cinema, alley: cinema } })).toBe('invalid');
    draft.departments[1].enabled = false;
    expect(await store.save(draft, { id: saved.id, revision: saved.revision })).toMatchObject({ assignments: { assistant } });
    expect((await store.get(saved.id))?.assignments).toEqual({ assistant });
  } finally {
    tmp.cleanup();
  }
});

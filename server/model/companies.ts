import { randomUUID } from 'node:crypto';
import { mkdir, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import {
  companyId,
  parseCompany,
  type Company,
  type CompanyDraft,
  type CompanySummary,
} from '../../shared/companies';

export class CompanyStore {
  // Serialize writes in the Office server. A reader sees the previous or
  // next complete revision even if the server stops during a save.
  private pending: Promise<void> = Promise.resolve();
  constructor(private readonly dir: string) {}
  async get(id: string): Promise<Company | undefined> {
    if (!companyId.test(id)) return;
    let raw: string;
    try {
      raw = await readFile(join(this.dir, id + '.json'), 'utf8');
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === 'ENOENT') return;
      throw e;
    }
    const stored = JSON.parse(raw);
    const draft = parseCompany(stored);
    if (!draft || stored.id !== id || !Number.isSafeInteger(stored.revision) || stored.revision < 1)
      throw Error('Invalid Office business record');
    return { ...draft, id, revision: stored.revision };
  }
  async list(): Promise<CompanySummary[]> {
    let files: string[];
    try {
      files = await readdir(this.dir);
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === 'ENOENT') return [];
      throw e;
    }
    const result: CompanySummary[] = [];
    for (const file of files.sort()) {
      if (!file.endsWith('.json')) continue;
      const item = await this.get(file.slice(0, -5));
      if (item) {
        const { id, revision, name, workspace } = item;
        result.push({ id, revision, name, workspace });
      }
    }
    return result;
  }
  save(draft: CompanyDraft, target?: { id: string; revision: number }) {
    const write = this.pending.then(async () => {
      const id = target?.id ?? randomUUID();
      const old = await this.get(id);
      if (target && !old) return 'missing' as const;
      if (old && old.revision !== target?.revision) return 'conflict' as const;
      const next: Company = { ...draft, id, revision: (old?.revision ?? 0) + 1 };
      await mkdir(this.dir, { recursive: true, mode: 0o700 });
      const tmp = join(this.dir, randomUUID() + '.tmp');
      try {
        await writeFile(tmp, JSON.stringify(next), { flag: 'wx', mode: 0o600, flush: true });
        await rename(tmp, join(this.dir, id + '.json'));
      } finally {
        await rm(tmp, { force: true });
      }
      return next;
    });
    this.pending = write.then(
      () => {},
      () => {},
    );
    return write;
  }
}

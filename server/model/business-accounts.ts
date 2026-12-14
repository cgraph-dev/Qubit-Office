import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { link, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { companyId } from '../../shared/companies';
import { hashPassword, parsePasswordHash, verifyPassword } from '../remote/password';
import { CompanyStore } from './companies';

type Session = { until: number; store: CompanyStore };
const lifetime = 8 * 60 * 60 * 1000;

// Private plans belong to a server-issued account ID. The editable contact,
// project, and workspace labels never determine access to a store.
export class BusinessAccounts {
  private stores = new Map<string, CompanyStore>();
  private sessions = new Map<string, Session>();
  private attempts: number[] = [];
  private active = 0;
  constructor(
    private readonly root: string,
    private readonly now = Date.now,
  ) {}

  private expire() {
    const time = this.now();
    for (const [token, session] of this.sessions) {
      if (session.until <= time) this.sessions.delete(token);
    }
  }

  resolve(header?: string) {
    this.expire();
    return header && header.startsWith('Bearer ') ? this.sessions.get(header.slice(7))?.store : undefined;
  }

  close(header?: string) {
    if (header?.startsWith('Bearer ')) this.sessions.delete(header.slice(7));
  }

  async open(input: unknown, register: boolean) {
    const { user, password } = (input ?? {}) as { user?: unknown; password?: unknown };
    if (
      typeof user !== 'string' ||
      !/^[a-zA-Z0-9._-]{3,48}$/.test(user) ||
      typeof password !== 'string' ||
      password.trim().length < 12 ||
      password.length > 256
    )
      return { status: 400, code: 'invalid' };
    const time = this.now();
    this.expire();
    this.attempts = this.attempts.filter((t) => t > time - 60000);
    if (this.active >= 2 || this.attempts.length >= 20 || this.sessions.size >= 128)
      return { status: 429, code: 'busy' };
    this.attempts.push(time);
    this.active++;
    try {
      const account = user.toLowerCase();
      const dir = join(this.root, 'accounts');
      const path = join(dir, createHash('sha256').update(account).digest('hex') + '.json');
      let id: string;
      if (register) {
        id = randomUUID();
        const hash = await hashPassword(password);
        await mkdir(dir, { recursive: true, mode: 0o700 });
        const temp = join(dir, id + '.tmp');
        try {
          await writeFile(temp, JSON.stringify({ id, hash }), { flag: 'wx', mode: 0o600, flush: true });
          // Publish only a complete record and never replace an existing login.
          await link(temp, path);
        } catch (e) {
          if ((e as NodeJS.ErrnoException).code === 'EEXIST') return { status: 409, code: 'taken' };
          throw e;
        } finally {
          await rm(temp, { force: true });
        }
      } else {
        const raw = await readFile(path, 'utf8').catch((e: NodeJS.ErrnoException) => {
          if (e.code !== 'ENOENT') throw e;
          return undefined;
        });
        if (raw === undefined) {
          await hashPassword(password);
          return { status: 401, code: 'invalid' };
        }
        const record = JSON.parse(raw);
        const hash = parsePasswordHash(record.hash);
        if (
          !hash ||
          typeof record.id !== 'string' ||
          !companyId.test(record.id) ||
          !(await verifyPassword(password, hash))
        )
          return { status: 401, code: 'invalid' };
        id = record.id;
      }
      // Multiple tabs of one account must share one write queue.
      const store = this.stores.get(id) ?? new CompanyStore(join(this.root, 'private', id));
      this.stores.set(id, store);
      const token = randomBytes(32).toString('base64url');
      this.sessions.set(token, { store, until: this.now() + lifetime });
      return { status: 200, account, token };
    } finally {
      this.active--;
    }
  }
}

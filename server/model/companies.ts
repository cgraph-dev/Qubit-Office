import { strataDraft } from '../island-strata';
import { maintainCompany, type MaintenanceBridge } from './island-dispatch';
import { due } from '../../shared/island-operations';
import { projectFolders, writableTarget } from '../island-project';
import { emptyWork, linkRun, transition, type Action, type Work } from '../../shared/island-work';
import { randomUUID } from 'node:crypto';
import { mkdir, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import {
  companyId,
  parseCompany,
  parseAssignments,
  parseSupervisors,
  type Company,
  type CompanyDraft,
  type CompanySummary,
} from '../../shared/companies';

export class CompanyStore {
  // Serialize writes in the Office server. A reader sees the previous or
  // next complete revision even if the server stops during a save.
  private pending: Promise<void> = Promise.resolve();
  constructor(readonly dir: string) {}
  private children = new Map<string, CompanyStore>();
  account(id: string) {
    if (!companyId.test(id)) throw Error('account');
    const child = this.children.get(id) ?? new CompanyStore(join(this.dir,'private',id));
    this.children.set(id,child);
    return child;
  }

  async maintenance(now = Date.now(), bridge?: MaintenanceBridge) {
    const stores: CompanyStore[] = [this];
    for (const dir of await readdir(join(this.dir,'private'),{withFileTypes:true}).catch(()=>[]))
      if (dir.isDirectory() && companyId.test(dir.name)) stores.push(this.account(dir.name));
    for (const store of stores) {
      for (const file of await readdir(store.dir).catch(()=>[])) {
        if (!file.endsWith('.work') || !companyId.test(file.slice(0,-5))) continue;
        const id = file.slice(0,-5);
        await maintainCompany(edit=>store.serialize(async () => {
          const w=await store.work(id);
          if(!w?.schedule) return;
          const company=await store.get(id);
          if(!company) return;
          const updated=await edit(company,w);
          if(updated) await store.writeRecord(file,updated);
          return updated;
        }),now,bridge);
      }
    }
  }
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
    const company: Company = { ...draft, id, revision: stored.revision };
    if (stored.assignments !== undefined) {
      company.assignments = parseAssignments(stored.assignments, draft);
      if (!company.assignments) throw Error('Invalid Island assignments');
    }
    if (stored.supervisors !== undefined) {
      company.supervisors = parseSupervisors(stored.supervisors, company.assignments ?? {});
      if (!company.supervisors) throw Error('Invalid Island supervisors');
    }
    return company;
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
  async work(id: string): Promise<Work | undefined> {
    if (!await this.get(id)) return;
    try {
      return JSON.parse(await readFile(join(this.dir, id + '.work'), 'utf8'));
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === 'ENOENT') return emptyWork();
      throw e;
    }
  }

  recordRun(id:string, version:number, taskId:string, token:string, tasks:unknown) {
    return this.serialize(async()=>{
      const work=await this.work(id);
      const task=work?.tasks.find(t=>t.id===taskId && t.token===token);
      if (!work || work.version!==version || !task) return;
      const run=linkRun(task,tasks,Date.now());
      if (!run || work.tasks.some(t=>t!==task && t.runs?.some(r=>r.runId===run.runId))) return;
      const previous=task.runs?.at(-1);
      if (!previous || previous.runId!==run.runId || previous.status!==run.status ||
          previous.result!==run.result || previous.receiptStatus!==run.receiptStatus)
        task.runs=[...task.runs ?? [],run];
      work.version++;
      await this.writeRecord(id+'.work',work);
      return work;
    });
  }

  // The request can disconnect after approval. Keep inference outside the writer.
  private async finishLocal(id:string, job:string, text:string) {
    const result=await strataDraft(text).catch(()=>undefined);
    await this.serialize(async()=>{
      const work=await this.work(id);
      const draft=work?.localDrafts?.find(d=>d.id===job);
      if(!work || draft?.state!=='running') return;
      draft.state=result?'ready':'failed';
      draft.result=result;
      work.version++;
      await this.writeRecord(id+'.work',work);
    });
  }

  updateWork(id: string, version: number, action: Action) {
    return this.serialize(async () => {
      const company = await this.get(id);
      const current = await this.work(id);
      if (!company || !current || current.version !== version) return;
      if (action?.kind === 'approveNext') {
        const folders=await projectFolders(company);
        if ((folders[action.seat]??'')!==action.scope) return;
      }
      if (action?.kind === 'reserve' && action.brief) {
        const folders = await projectFolders(company);
        const scope=folders[action.brief.seat] ?? '';
        if (scope !== (action.brief.scope ?? '')) return;
        const file=action.brief.file;
        if(file && (!await writableTarget(scope,file) || current.tasks.some(t=>
          t.file && (t.scope===scope || t.file===file) && ['pending','queued'].includes(t.state)))) return;
      }
      let next = transition(company, current, action, randomUUID());
      if (!next) return;
      if (action.kind === 'accepted' && next.schedule?.cadence === 'event') {
        next.events=[...next.events ?? [],action.id];
        const event = due(company,next,Date.now());
        if (event) next = {...event,version:next.version};
      }
      await this.writeRecord(id + '.work', next);
      if(action.kind==='strata') {
        const job=next.localDrafts![0];
        void this.finishLocal(id,job.id,job.text).catch(()=>console.warn('Island local result unavailable'));
      }
      return next;
    });
  }

  private async writeRecord(file: string, data: Company | Work) {
    await mkdir(this.dir, { recursive: true, mode: 0o700 });
    const tmp = join(this.dir, randomUUID() + '.tmp');
    try {
      await writeFile(tmp, JSON.stringify(data), { flag: 'wx', mode: 0o600, flush: true });
      await rename(tmp, join(this.dir, file));
    } finally {
      await rm(tmp, { force: true });
    }
  }

  save(draft: CompanyDraft, target?: { id: string; revision: number; assignments?: unknown; supervisors?: unknown }) {
    return this.serialize(async () => {
      const id = target?.id ?? randomUUID();
      const old = await this.get(id);
      if (target && !old) return 'missing' as const;
      if (old && old.revision !== target?.revision) return 'conflict' as const;
      const next: Company = { ...draft, id, revision: (old?.revision ?? 0) + 1 };
      if (target?.assignments !== undefined) {
        const assignments = parseAssignments(target.assignments, draft);
        if (!assignments) return 'invalid' as const;
        next.assignments = assignments;
      } else if (old?.assignments && old.workspace === draft.workspace) {
        next.assignments = { ...old.assignments };
        for (const d of draft.departments) if (!d.enabled) delete next.assignments[d.place];
      }
      if (target?.supervisors !== undefined) {
        const links = parseSupervisors(target.supervisors, next.assignments ?? {});
        if (!links) return 'invalid' as const;
        next.supervisors = links;
      } else if (old?.supervisors && next.assignments) {
        next.supervisors = {};
        for (const {place} of draft.departments) {
          const to = old.supervisors[place];
          if (to && next.assignments[place] && next.assignments[to]) next.supervisors[place] = to;
        }
      }
      await this.writeRecord(id + '.json', next);
      return next;
    });
  }

  private serialize<T>(fn: () => Promise<T>) {
    const write = this.pending.then(fn);
    this.pending = write.then(
      () => {},
      () => {},
    );
    return write;
  }
}

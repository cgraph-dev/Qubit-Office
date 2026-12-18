// Permanent venue IDs. Titles and translations can change independently.
export const departmentIds = [
  'alley',
  'cinema',
  'studio',
  'station',
  'restaurant',
  'arcade',
  'hospital',
  'tech',
  'school',
] as const;
export type DepartmentId = (typeof departmentIds)[number];
export type Department = { place: DepartmentId; enabled: boolean; plan: string };
export type CompanyDraft = {
  name: string;
  owner: string;
  workspace: string;
  brief: string;
  goal: string;
  departments: Department[];
};
export type IslandSeat = 'assistant' | DepartmentId;
export type Assignments = Partial<Record<IslandSeat, string>>;
export type Supervisors = Partial<Record<DepartmentId, DepartmentId>>;
export type Company = CompanyDraft & { id: string; revision: number; assignments?: Assignments; supervisors?: Supervisors };

export function parseSupervisors(value: unknown, seats: Assignments): Supervisors | undefined {
  if (!record(value)) return;
  const links: Supervisors = {};
  const assigned = (id: unknown): id is DepartmentId =>
    departmentIds.some(key => id === key && !!seats[key]);
  for (const [from,to] of Object.entries(value)) {
    if (!assigned(from) || !assigned(to)) return;
    links[from] = to;
  }
  for (const start of departmentIds) {
    const seen = new Set<DepartmentId>();
    for (let key: DepartmentId | undefined = start; key; key = links[key]) {
      if (seen.has(key)) return;
      seen.add(key);
    }
  }
  return links;
}

// Only exact local session identities. These preferences never authorize a send.
export function parseAssignments(value: unknown, draft: CompanyDraft): Assignments | undefined {
  if (!record(value)) return;
  const seats: Assignments = {};
  const leads = new Set<string>();
  for (const [key, token] of Object.entries(value)) {
    if (key !== 'assistant' && !draft.departments.some(d => d.enabled && d.place === key)) return;
    if (!text(token, 4096, true)) return;
    let parts: unknown;
    try { parts = JSON.parse(token); } catch { return; }
    if (!Array.isArray(parts) || parts.length !== 4 || parts[0] !== 'qubit' ||
        !text(parts[1], 512) || !text(parts[2], 1024, true) || !/^qubit:.+:\d+$/.test(parts[2]) ||
        !text(parts[3], 1024, true) || JSON.stringify(parts) !== token) return;
    if (key !== 'assistant') {
      if (leads.has(parts[2])) return;
      leads.add(parts[2]);
    }
    seats[key as IslandSeat] = token;
  }
  return seats;
}
export type CompanySummary = Pick<Company, 'id' | 'name' | 'workspace' | 'revision'>;
export const companyLimit = 1024 * 1024;
export const companyId = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
export function blankCompany(): CompanyDraft {
  return {
    name: '',
    owner: '',
    workspace: '',
    brief: '',
    goal: '',
    departments: departmentIds.map((place) => ({ place, enabled: false, plan: '' })),
  };
}
function record(v: unknown): v is Record<string, unknown> {
  return !!v && typeof v === 'object' && !Array.isArray(v);
}
function text(value: unknown, limit: number, required = false): value is string {
  return (
    typeof value === 'string' &&
    value.length <= limit &&
    !value.includes('\0') &&
    (!required || (!!value.trim() && !/[\r\n]/.test(value)))
  );
}
// Only copy the documented fields. A backup never supplies an ID, an access
// policy, a command, a session reservation or the revision of an existing row.
export function parseCompany(v: unknown): CompanyDraft | undefined {
  if (
    !record(v) ||
    !text(v.name, 80, true) ||
    !text(v.owner, 80, true) ||
    !text(v.workspace, 120, true) ||
    !text(v.brief, 4000) ||
    !text(v.goal, 1000) ||
    !Array.isArray(v.departments) ||
    v.departments.length !== departmentIds.length
  )
    return;
  const departments: Department[] = [];
  for (const place of departmentIds) {
    const row: unknown = v.departments.find((item) => item?.place === place);
    if (!record(row) || typeof row.enabled !== 'boolean' || !text(row.plan, 12000)) return;
    departments.push({ place, enabled: row.enabled, plan: row.plan });
  }
  if (!departments.some((d) => d.enabled)) return;
  return {
    name: v.name.trim(),
    owner: v.owner.trim(),
    workspace: v.workspace.trim(),
    brief: v.brief,
    goal: v.goal,
    departments,
  };
}
export function backupCompany(value: CompanyDraft) {
  const company = parseCompany(value);
  if (!company) throw Error('invalid company');
  return JSON.stringify({ format: 'qubit-office.company.v1', company }, null, 2);
}
export function restoreCompany(raw: string) {
  const v: unknown = JSON.parse(raw);
  return record(v) && v.format === 'qubit-office.company.v1' ? parseCompany(v.company) : undefined;
}

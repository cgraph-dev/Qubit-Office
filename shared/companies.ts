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
export type Company = CompanyDraft & { id: string; revision: number };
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

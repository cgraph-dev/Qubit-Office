import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const planPath = resolve(root, 'docs/new-city-plan/QUBIT_CITY_ULTIMATE_IMPLEMENTATION_PLAN.md');
const statusPath = resolve(root, 'docs/new-city-plan/IMPLEMENTATION_STATUS.md');
const plan = readFileSync(planPath, 'utf8');
const status = readFileSync(statusPath, 'utf8');
const allowed = new Set([
  'NOT_STARTED', 'IN_PROGRESS', 'IMPLEMENTED', 'TESTED_FIXTURE',
  'LIVE_VERIFIED', 'OWNER_ACCEPTED', 'BLOCKED', 'NOT_APPLICABLE',
]);
const ids = [...plan.matchAll(/^- \[ \] \*\*([A-H]\d{2})(?: \/[^*]+)?\*\*/gm)].map((m) => m[1]);
const rows = [...status.matchAll(/^\| ([A-H]\d{2}) \| ([A-Z_]+) \| ([^|]+) \|/gm)]
  .map((m) => ({ id: m[1], state: m[2], evidence: m[3].trim() }));
const errors = [];
const unique = (values) => [...new Set(values)];
if (!existsSync(planPath)) errors.push(`missing plan: ${planPath}`);
if (!existsSync(statusPath)) errors.push(`missing status ledger: ${statusPath}`);
if (unique(ids).length !== ids.length) errors.push('duplicate checklist IDs in handbook');
const rowIds = rows.map((row) => row.id);
for (const id of ids) if (!rowIds.includes(id)) errors.push(`missing status row: ${id}`);
for (const id of rowIds) if (!ids.includes(id)) errors.push(`unknown status row: ${id}`);
if (unique(rowIds).length !== rowIds.length) errors.push('duplicate status rows');
for (const row of rows) {
  if (!allowed.has(row.state)) errors.push(`${row.id} has invalid status ${row.state}`);
  if (row.state !== 'NOT_STARTED' && row.state !== 'BLOCKED' && row.state !== 'NOT_APPLICABLE') {
    if (row.evidence === '—') errors.push(`${row.id} needs evidence`);
    else if (!existsSync(resolve(root, 'docs/new-city-plan', row.evidence))) {
      errors.push(`${row.id} evidence file does not exist: ${row.evidence}`);
    }
  }
}
const packageJson = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'));
for (const command of ['typecheck', 'build:client', 'city:access-audit']) {
  if (!packageJson.scripts?.[command]) errors.push(`missing package script: ${command}`);
}
if (errors.length) {
  console.error(`ultimate plan check failed with ${errors.length} error(s)`);
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  const counts = Object.fromEntries([...allowed].map((state) => [state, rows.filter((row) => row.state === state).length]));
  console.log(`ultimate plan check passed: ${ids.length} checklist IDs, ${JSON.stringify(counts)}`);
}

if (process.argv.includes('--run-gates')) {
  for (const command of ['typecheck', 'build:client', 'city:access-audit']) {
    console.log(`running npm run ${command}`);
    execFileSync('npm', ['run', command], { cwd: root, stdio: 'inherit' });
  }
}

// Display only known identifiers and normalized metrics. The input may contain
// session notes, project names, credentials, local paths and arbitrary Markdown.
const builtins = new Set([
  'claude', 'codex', 'gemini', 'agy', 'grok', 'cursor', 'copilot', 'opencode',
  'qwen', 'droid', 'amp', 'goose', 'crush', 'aider',
]);
const maxBytes = 256 * 1024;

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function count(value: unknown): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 0) throw Error();
  return value;
}

function percent(value: unknown): string {
  if (value === null) return '—';
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > 100) throw Error();
  return Number(value.toFixed(3)) + '%';
}

function checkedDate(day: string): string {
  if (new Date(day + 'T00:00:00Z').toISOString().slice(0, 10) !== day) throw Error();
  return day;
}

function time(value: unknown): string {
  if (typeof value !== 'string' || !/^\d{4}-\d\d-\d\dT(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d{1,9})?(?:Z|[+-]\d\d:\d\d)$/.test(value)) throw Error();
  checkedDate(value.slice(0, 10));
  return new Date(value).toISOString().replace(/\.\d{3}Z$/, 'Z');
}

function agent(name: string, index: number): string {
  return builtins.has(name) ? name : `agent #${index + 1}`;
}

function summary(source: string, totals: string, rows: string[]) {
  let text = totals;
  for (const [index, row] of rows.entries()) {
    if (text.length + 1 + row.length > 1480) {
      text += `\n… +${rows.length - index}`;
      break;
    }
    text += '\n' + row;
  }
  return { source, summary: text };
}

function status(data: Record<string, unknown>) {
  if (!Array.isArray(data.agents)) throw Error();
  let installed = 0;
  const rows: string[] = [];
  for (const [index, item] of data.agents.entries()) {
    if (!record(item) || typeof item.name !== 'string' || !item.name.trim() ||
        typeof item.installed !== 'boolean' || typeof item.enabled !== 'boolean') throw Error();
    const metrics = [
      agent(item.name, index),
      `left=${percent(item.left_percent)}`,
      `weekly_left=${percent(item.weekly_left_percent)}`,
    ];
    if (item.resets_at != null) metrics.push('resets_at=' + time(item.resets_at));
    if (item.blocked_until != null) metrics.push('blocked_until=' + time(item.blocked_until));
    if (item.installed) installed++;
    if (item.installed && item.enabled) rows.push(metrics.join(' · '));
  }
  return summary('sleepytoken status',
    `installed=${installed} · installed_enabled=${rows.length} · pinned=${count(data.pinned)} · remembered=${count(data.remembered)}`, rows);
}

function report(text: string) {
  const lines = text.split(/\r?\n/);
  const title = /^# sleepytoken · night of (\d{4}-\d\d-\d\d)$/.exec(lines[0]);
  const counters = /^((?:[01]\d|2[0-3]):[0-5]\d) → ((?:[01]\d|2[0-3]):[0-5]\d) · (\d+) agents? · (\d+) runs? · (\d+) limits? hit · (\d+) done, (\d+) in progress(?:, (\d+) gave up)?$/.exec(lines[2]);
  if (!title || lines[1] !== '' || !counters) throw Error();
  const [agents, runs, limits, done, progress, failed = 0] = counters.slice(3).map(n => count(Number(n ?? 0)));
  const rows: string[] = [];
  const table = lines.indexOf('| Agent | Runs | Minutes | Limits hit | At the end |');
  if (table !== -1) {
    if (lines[table + 1] !== '|---|---|---|---|---|' || agents > lines.length - table - 2) throw Error();
    let totalRuns = 0;
    let totalLimits = 0;
    for (let i = 0; i < agents; i++) {
      const row = /^\| ([^|]+) \| (\d+) \| (\d+) \| (\d+) \| [^|]* \|$/.exec(lines[table + 2 + i]);
      if (!row) throw Error();
      const [n, minutes, hits] = row.slice(2).map(s => count(Number(s)));
      rows.push(`${agent(row[1], i)} · runs=${n} · minutes=${minutes} · limits_hit=${hits}`);
      totalRuns += n;
      totalLimits += hits;
    }
    if (totalRuns !== runs || totalLimits !== limits) throw Error();
  }
  return summary('sleepytoken report', [
    checkedDate(title[1]), `${counters[1]} → ${counters[2]}`, `agents=${agents}`, `runs=${runs}`,
    `limits_hit=${limits}`, `done=${done}`, `in_progress=${progress}`, `gave_up=${failed}`,
  ].join(' · '), rows);
}

export function readUsage(filename: string, content: string): { source: string; summary: string } {
  try {
    if (typeof content !== 'string' || content.length > maxBytes || new TextEncoder().encode(content).length > maxBytes ||
        /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(content)) throw Error();
    const text = content.replace(/^\uFEFF/, '');
    if (/\.md$/i.test(filename)) return report(text);
    if (!/\.json$/i.test(filename)) throw Error();
    const data: unknown = JSON.parse(text);
    if (!record(data)) throw Error();
    if ('report' in data) {
      if ('agents' in data || typeof data.night !== 'string' || !data.night || typeof data.report !== 'string') throw Error();
      return report(data.report);
    }
    return status(data);
  } catch {
    // JSON parser diagnostics and invalid dates can echo private file contents.
    throw Error('INVALID_USAGE_EXPORT');
  }
}

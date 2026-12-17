import { expect, it } from 'vitest';
import { readUsage } from './island-usage';

const codex = {
  name: 'codex', installed: true, enabled: true, left_percent: 67.5, weekly_left_percent: 0,
  resets_at: '2026-12-17T03:20:00+02:00', blocked_until: null, note: 'secret',
};
function status(agents: unknown[]) {
  return JSON.stringify({ agents, pinned: 2, remembered: 10 });
}

const report = [
  '# sleepytoken · night of 2026-12-16', '',
  '23:01 → 06:55 · 2 agents · 7 runs · 1 limit hit · 2 done, 1 in progress, 1 gave up',
  '', '## Agents', '', '| Agent | Runs | Minutes | Limits hit | At the end |',
  '|---|---|---|---|---|', '| codex | 4 | 45 | 1 | secret |', '| secret | 3 | 97 | 0 | remaining |',
  '', '## Work', '', '<script>secret</script>',
].join('\r\n');

it('distinguishes zero from missing readings and excludes arbitrary text and disabled agents', () => {
  const input = status([
    codex,
    { ...codex, name: 'secret', left_percent: null, blocked_until: '2026-12-18T05:30:00Z' },
    { ...codex, name: 'claude', enabled: false },
    { ...codex, name: 'gemini', installed: false },
  ]);
  const result = readUsage('secret.json', input);
  expect(result.source).toBe('sleepytoken status');
  expect(result.summary).toContain('installed=3 · installed_enabled=2 · pinned=2 · remembered=10');
  expect(result.summary).toContain('codex · left=67.5% · weekly_left=0% · resets_at=2026-12-17T01:20:00Z');
  expect(result.summary).toContain('agent #2 · left=—');
  expect(result.summary).toContain('blocked_until=2026-12-18T05:30:00Z');
  expect(JSON.stringify(result)).not.toMatch(/secret|claude|gemini/);
});

it('reads matching numeric report totals and agent rows from Markdown and JSON', () => {
  const result = readUsage('REPORT.md', '\uFEFF' + report);
  expect(result).toEqual(readUsage('report.json', JSON.stringify({ night: '/secret', report })));
  expect(result.source).toBe('sleepytoken report');
  expect(result.summary).toContain('runs=7 · limits_hit=1 · done=2 · in_progress=1 · gave_up=1');
  expect(result.summary).toContain('codex · runs=4 · minutes=45 · limits_hit=1');
  expect(result.summary).toContain('agent #2 · runs=3 · minutes=97 · limits_hit=0');
  expect(result.summary).not.toMatch(/secret|script|remaining/);
});

it('handles singular counts and a night without any abandoned tasks', () => {
  const header = '# sleepytoken · night of 2026-12-17\n\n01:09 → 04:32 · 1 agent · 1 run · 0 limits hit · 1 done, 0 in progress';
  expect(readUsage('report.md', header).summary).toContain('done=1 · in_progress=0 · gave_up=0');
});

it('rejects wrong formats, invalid readings and tampered totals without echoing private data', () => {
  for (const [file, text] of [
    ['status.html', status([codex])], ['raw.json', '{"secret":}'], ['raw.json', '{}'], ['report.md', '# secret'],
    ['report.md', report.replace('7 runs', '9 runs')], ['report.md', report.replace('2026-12-16', '2026-02-29')],
    ['status.json', status([{ ...codex, installed: 'true' }])], ['status.json', status([{ ...codex, left_percent: -1 }])],
    ['status.json', status([{ ...codex, weekly_left_percent: 101 }])],
    ['status.json', status([{ ...codex, blocked_until: 'secret' }])],
    ['status.json', status([{ ...codex, left_percent: 'secret' }])],
    ['report.md', report + '\x00'], ['report.md', report + 'é'.repeat(131072)],
  ]) expect(() => readUsage(file, text)).toThrow(/^INVALID_USAGE_EXPORT$/);
});

it('keeps only whole metric rows up to 1500 characters', () => {
  const result = readUsage('status.json', status(Array(100).fill(codex)));
  expect(result.summary.length).toBeLessThanOrEqual(1500);
  expect(result.summary).toMatch(/\n… \+\d+$/);
});

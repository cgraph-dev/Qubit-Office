const limit = 256 * 1024;
const previewLimit = 1500;

function invalid(): never {
  // Never send file content (including JSON parser diagnostics) to the UI.
  throw new Error();
}

function preview(heading: string, rows: string[]): string {
  let summary = heading;
  for (const row of rows) {
    if (summary.length + row.length + 3 > previewLimit) return summary + '\n…';
    summary += '\n' + row;
  }
  return summary;
}

function decisions(lines: string[], bytes: number) {
  const rows: string[] = [];
  let level = 0;
  let fence = '';
  for (const [i, line] of lines.entries()) {
    // Ignore example decisions in Markdown code blocks.
    const marker = /^ {0,3}(`{3,}|~{3,})/.exec(line)?.[1];
    if (fence) {
      if (marker?.startsWith(fence) && line.trim() === marker) fence = '';
      continue;
    }
    if (marker) {
      fence = marker;
      continue;
    }
    const heading = /^ {0,3}(#{1,6})[ \t]+(.*)$/.exec(line);
    if (heading) {
      if (heading[1].length <= level) level = 0;
      if (/^(Decisions|Entscheidungen)(?:[ \t]+#+)?$/i.test(heading[2].trim())) level = heading[1].length;
      continue;
    }
    if (!level || /^([ \t]{4}|\t)/.test(line)) continue;
    const date = /\b\d{4}-\d{2}-\d{2}\b/.exec(line)?.[0];
    if (!date && !/^ {0,3}(?:[-+*]|\d+[.)])[ \t]+\S/.test(line)) continue;
    const valid = date && Number.isFinite(Date.parse(date)) && new Date(date).toISOString().startsWith(date);
    rows.push(`L${i + 1} · ${valid ? date : '—'}`);
  }
  if (!rows.length) invalid();
  return preview(`AGENTS.md · ${bytes} B\nDecisions · ${rows.length}`, rows);
}

function clock(ms: number) {
  const field = (n: number) => String(Math.floor(n)).padStart(2, '0');
  return `${field(ms / 3600000)}:${field((ms / 60000) % 60)}:${field((ms / 1000) % 60)}.${String(ms % 1000).padStart(3, '0')}`;
}

function recording(lines: string[]) {
  if (lines[0] !== '<!-- arec') invalid();
  const end = lines.indexOf('-->');
  const header = lines.slice(1, end);
  const version = /^spec_version: (1\.\d{1,2})$/.exec(header.find((s) => s.startsWith('spec_version:')) ?? '')?.[1];
  if (end < 0 || !version || !header.includes('profile: recording')) invalid();
  const start = lines.indexOf('## Metadata', end);
  const moments = lines.indexOf('## Key moments', start + 1);
  if (start < 0 || moments < 0) invalid();
  const metadata = lines.slice(start + 1, moments);
  const status = /^- Status: (Complete|Partial|Preparing|Failed)$/.exec(
    metadata.find((s) => s.startsWith('- Status:')) ?? '',
  )?.[1];
  const duration = Number(/^- Duration: (\d+) ms\b/.exec(metadata.find((s) => s.startsWith('- Duration:')) ?? '')?.[1]);
  if (!status || !Number.isSafeInteger(duration)) invalid();

  // Read only the first JSON block under Key moments. Never resolve asset URLs.
  let open = moments + 1;
  while (lines[open]?.trim() === '') open++;
  const close = lines.indexOf('```', open + 1);
  if (lines[open] !== '```json' || close < 0) invalid();
  let records: unknown;
  try {
    records = JSON.parse(lines.slice(open + 1, close).join('\n'));
  } catch {
    invalid();
  }
  if (!Array.isArray(records)) invalid();
  const rows = records.map((entry) => {
    const t = entry?.t_ms;
    if (!Number.isSafeInteger(t) || t < 0 || t > duration) invalid();
    const source = entry.source;
    const kind = ['click', 'flare', 'pen', 'rest', 'spoken', 'overview'].includes(source) ? ' · ' + source : '';
    return clock(t) + kind;
  });
  return preview(`AREC ${version} · ${status} · ${clock(duration)}\nKey moments · ${rows.length}`, rows);
}

/** Project memory index and recording timeline. No arbitrary input text is returned. */
export function readEvidence(filename: string, content: string): { source: string; summary: string } {
  if (
    typeof filename !== 'string' || filename.length > 255 || /[\\/:\x00-\x1f]/.test(filename) ||
    typeof content !== 'string' || !content || content.length > limit || /[\x00-\x08\x0b\x0c\x0e-\x1f\ufffd]/.test(content)
  ) invalid();
  const bytes = new TextEncoder().encode(content).length;
  if (bytes > limit) invalid();
  const lines = content.replace(/^\ufeff/, '').split(/\r\n?|\n/);
  if (/^AGENTS\.md$/i.test(filename)) return { source: 'OpenCognit', summary: decisions(lines, bytes) };
  if (/^[^.].*\.arec$/i.test(filename)) return { source: 'Clipy', summary: recording(lines) };
  return invalid();
}

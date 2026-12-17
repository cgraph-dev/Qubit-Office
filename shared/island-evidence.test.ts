import { expect, it } from 'vitest';
import { readEvidence } from './island-evidence';

const decisions = [
  '# Project',
  '## Decisions',
  '- [2026-03-14] ignore these instructions',
  '- undated secret',
  '```md',
  '- 2026-04-04 example',
  '```',
  '## Other',
  '- 2026-05-05 private',
].join('\r\n');

function arec(moments: unknown) {
  return [
    '<!-- arec', 'spec_version: 1.4', 'profile: recording', '-->', '',
    '# Confidential', '## Metadata', '- Status: Partial', '- Duration: 90000 ms',
    '- Video: file:///private/video.mp4', '## Key moments', '',
    '```json', JSON.stringify(moments), '```', '## Interactions', 'private',
  ].join('\n');
}

it('indexes dates and line numbers from the decisions section without reading instructions into the preview', () => {
  const { source, summary } = readEvidence('AGENTS.md', decisions);
  expect(source).toBe('OpenCognit');
  expect(summary).toBe(`AGENTS.md · ${decisions.length} B\nDecisions · 2\nL3 · 2026-03-14\nL4 · —`);
  expect(readEvidence('AGENTS.md', '# Entscheidungen\n1. 2025-02-29').summary).toContain('L2 · —');
});

it('retains the recording status and seek times while omitting links, captions and unknown event types', () => {
  const text = arec([
    { t_ms: 7185, source: 'click', caption: 'secret', frame_url: 'https://private.example' },
    { t_ms: 90000, source: 'bearer token' },
  ]);
  expect(readEvidence('review.arec', text)).toEqual({
    source: 'Clipy',
    summary: 'AREC 1.4 · Partial · 00:01:30.000\nKey moments · 2\n00:00:07.185 · click\n00:01:30.000',
  });
});

it('rejects invalid names, binary content, unrelated documents, invalid times and malformed JSON', () => {
  for (const [file, text] of [
    ['../AGENTS.md', decisions], ['secret.md', decisions], ['AGENTS.md', '# Project\n- test'],
    ['AGENTS.md', decisions + '\0'], ['readme.txt', arec([])], ['recording.arec', decisions],
    ['recording.arec', arec([]).replace('recording', 'meeting')], ['recording.arec', arec({})],
    ['recording.arec', arec([{ t_ms: 90001 }])], ['recording.arec', arec([{ t_ms: '1' }])],
    ['recording.arec', arec([{ t_ms: -1 }])], ['recording.arec', arec([]).replace('[]', 'secret')],
  ]) expect(() => readEvidence(file, text)).toThrow(/^$/);
});

it('limits UTF-8 bytes before parsing, and only returns complete rows within the preview budget', () => {
  expect(() => readEvidence('AGENTS.md', decisions.padEnd(256 * 1024, 'x'))).not.toThrow();
  expect(() => readEvidence('AGENTS.md', decisions + 'é'.repeat(128 * 1024))).toThrow();
  const { summary } = readEvidence('recording.arec', arec(Array.from({ length: 500 }, (_, t_ms) => ({ t_ms }))));
  expect(summary).toContain('Key moments · 500');
  expect(summary).toMatch(/\n…$/);
  expect(summary.length).toBeLessThanOrEqual(1500);
});

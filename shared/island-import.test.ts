import { describe, expect, it } from 'vitest';
import { readTeamSnapshot } from './island-import';

describe('readTeamSnapshot', () => {
  it('reads station.plan and station.map as reference only', () => {
    const room = { name: 'Desk 2', style: 'library', lines: ['private input'], machines: ['hidden'] };
    const plan = JSON.stringify({ layout: { pattern: 'diamond', rooms: [room] }, replace: true });
    expect(readTeamSnapshot('layout.json', plan)).toEqual({ source: 'StarNet', summary: 'Desk 2 · library' });
    const map = { main: 'Desk 2', rooms: [{ ...room, type: 'Room', joinedTo: ['Hub'], firmware: 'hidden' }] };
    for (const data of [map, { ok: true, map }]) {
      expect(readTeamSnapshot('map.json', JSON.stringify(data)).summary).toBe('Desk 2 · Room ↔ Hub');
    }
  });

  it('uses only named sections from a consensus, even with Windows line endings', () => {
    const md = ['\uFEFF# Status', '## Current Phase', 'Beta', '## Human Overrides', 'Do not copy',
      '## Next Action', 'Try an export', '## Priority Issues', 'P1 · Permissions',
      '## Open Questions', 'Private Q&A'].join('\r\n');
    expect(readTeamSnapshot('consensus.md', md)).toEqual({
      source: 'Autonomous Company', summary: 'Current Phase: Beta\nNext Action: Try an export\nPriority Issues: P1 · Permissions',
    });
  });

  it('reads top-level metadata without interpreting YAML expressions or nested values', () => {
    const project = "project_id: 104ad\nname: 'April: Alice''s report'\nstatus: active # ok\nproduct_id: ''\nteam:\n- name: Bob\n  name: Eve";
    expect(readTeamSnapshot('project.yaml', project)).toEqual({
      source: 'OneManCompany', summary: "project_id: 104ad\nname: April: Alice's report\nstatus: active",
    });
    for (const value of ['*alias', '!custom script', '&anchor test', '>', '|', '[1,2]', 'x\n---\nname: y', 'x\nname: z']) {
      expect(() => readTeamSnapshot('project.yml', 'project_id: 104ad\nstatus: active\nname: ' + value)).toThrow(TypeError);
    }
  });

  it('accepts both AgruAI timeline shapes and omits previews, traces and raw errors', () => {
    const event = { agent: 'Editor', action: 'publish', content_preview: 'hidden', error: 'hidden' };
    const timeline = Array.from({ length: 10 }, (_, n) => ({ ...event, agent: 'Editor' + n }));
    const preview = readTeamSnapshot('timeline.json', JSON.stringify({ timeline }));
    expect(preview.source).toBe('AgruAI');
    expect(preview.summary.split('\n')).toEqual(timeline.slice(-6).map(event => event.agent + ' · publish'));
    const output = { execution_timeline: [{ ...event, status: 'failed', summary: 'Missing file' }] };
    expect(readTeamSnapshot('timeline.json', JSON.stringify(output)).summary).toBe('Editor · failed · Missing file');
  });

  it('bounds input bytes and summary size, masks common tokens and removes control characters', () => {
    const rooms = Array.from({ length: 30 }, () => ({ name: 'A\u202EB\nsk-abcdefghij', style: '🙂'.repeat(80) }));
    const { summary } = readTeamSnapshot('rooms.JSON', JSON.stringify({ layout: { rooms } }));
    expect(summary).toContain('A B sk-***');
    expect(summary).not.toContain('abcdefghij');
    expect(summary).not.toContain('\u202E');
    expect(summary.length).toBeLessThanOrEqual(1500);
    expect(() => encodeURIComponent(summary)).not.toThrow();
    expect(() => readTeamSnapshot('huge.md', '🙂'.repeat(70000))).toThrow(RangeError);
  });

  it.each([
    ['empty.json', 'null'], ['private.json', '{"credentials":true}'], ['source.md', '## Random'],
    ['timeline.exe', '{}'], ['binary.yml', '\0data'], ['bad.json', '{oops'],
    ['wrong.json', '{"rooms":[null,{"name":{},"type":"bridge"}]}'],
  ])('rejects invalid files without returning raw data from %s', (filename, input) => {
    expect(() => readTeamSnapshot(filename, input)).toThrow(TypeError);
  });
});

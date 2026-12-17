import { expect, it } from 'vitest';
import { blankCompany, departmentIds, type Company } from './companies';
import { tr } from './i18n';
import { islandMemory } from './island-memory';

function company(): Company {
  const project = {
    ...blankCompany(),
    id: '5370c845-47fe-46ea-aaef-460022228410',
    revision: 3,
    name: 'North Pier',
    owner: 'Rowan',
    workspace: 'Coast',
    brief: 'Open the ferry terminal',
    goal: 'Publish the new fares',
  };
  for (const d of project.departments) {
    d.enabled = d.place === 'alley' || d.place === 'hospital';
    d.plan = 'Review ' + d.place;
  }
  return project;
}

it('exports one note with only enabled plans and an optional report', () => {
  const project = company();
  const before = structuredClone(project);
  const files = islandMemory(project, 'Checked the fare table');
  const [note, board] = files;
  expect(files).toHaveLength(2);
  expect(note.name).toMatch(/^island-north-pier-.*-r3\.md$/);
  expect(note.content).toContain(`[[${board.name}|Canvas]]`);
  expect(note.content).toContain(`company_id: "${project.id}"\nrevision: 3\ndepartments: ["alley","hospital"]`);
  for (const field of [project.name, project.owner, project.workspace, project.brief, project.goal, 'Checked the fare table'])
    expect(note.content).toContain(field);
  for (const d of project.departments) expect(note.content.includes(d.plan)).toBe(d.enabled);
  expect(note.content).toContain('## ' + tr('Marketing'));
  expect(note.content).toContain('## ' + tr('Qualidade'));
  const [plain, canvas] = islandMemory(project);
  expect(islandMemory(project, '  \n')).toEqual([plain, canvas]);
  expect(plain.content).not.toContain(tr('Relatórios'));
  expect(JSON.parse(canvas.content).nodes).toHaveLength(3);
  expect(islandMemory(project, 'Checked the fare table')).toEqual(files);
  expect(project).toEqual(before);
});

it('links every card to exactly one heading and keeps all nine departments and report separate', () => {
  const project = company();
  for (const d of project.departments) d.enabled = true;
  const [note, board] = islandMemory(project, 'Report');
  const { nodes, edges } = JSON.parse(board.content);
  const ids = new Set<string>();
  for (const { id } of [...nodes, ...edges]) {
    expect(id).toMatch(/^[a-f0-9]{16}$/);
    expect(ids.has(id)).toBe(false);
    ids.add(id);
  }
  expect(nodes).toHaveLength(departmentIds.length + 2);
  expect(edges).toHaveLength(nodes.length - 1);
  const headings = [...note.content.matchAll(/^## (.+)$/gm)].map((m) => '#' + m[1]);
  for (const [i, node] of nodes.entries()) {
    expect(node).toMatchObject({ type: 'file', file: note.name, subpath: headings[i] });
    if (i) expect(edges[i - 1]).toMatchObject({ fromNode: nodes[0].id, toNode: node.id });
    for (const prev of nodes.slice(0, i)) {
      expect(
        node.x >= prev.x + prev.width || node.x + node.width <= prev.x ||
        node.y >= prev.y + prev.height || node.y + node.height <= prev.y,
      ).toBe(true);
    }
  }
});

it('keeps untrusted names, plans and reports out of paths, properties and active Markdown', () => {
  const project = company();
  const hostile = '\n---\ntags: [unsafe]\n---\n``````\n## Intruder\n![[elsewhere]]\n<img src="x">\n```';
  project.name = '../CON:\\**\u202e.md|#?!' + hostile;
  project.id = '../../' + hostile;
  project.owner = project.workspace = project.brief = project.goal = hostile;
  project.departments[0].plan = hostile;
  const [note, board] = islandMemory(project, hostile);
  expect(note.name).toMatch(/^island-[a-z0-9-]+\.md$/);
  expect(board.name).toBe(note.name.replace(/\.md$/, '.canvas'));
  expect(board.content).not.toContain('Intruder');
  expect(note.content).toContain(hostile);
  const outside = note.content.replace(/^(`{3,})\n[\s\S]*?^\1$/gm, '');
  expect(outside).not.toMatch(/tags: \[unsafe\]|## Intruder|!\[\[elsewhere\]\]|<img/);
  expect(outside.match(/^---$/gm)).toHaveLength(2);
});

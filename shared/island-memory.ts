import { companyId, departmentIds, type Company, type DepartmentId } from './companies';
import { hash32 } from './hash';
import { tr } from './i18n';

function departmentTitles(): Record<DepartmentId, string> {
  return {
    alley: tr('Marketing'),
    cinema: tr('Criação'),
    studio: tr('Conteúdo de criadores'),
    station: tr('SEO'),
    restaurant: tr('Suporte'),
    arcade: tr('Produto'),
    hospital: tr('Qualidade'),
    tech: tr('Operações de modelos'),
    school: tr('Formação de agentes'),
  };
}

// Keep project text verbatim, including Markdown examples. No embedded link,
// HTML or code fence from the project can turn into an active part of the note.
function literal(value: string) {
  let length = 3;
  for (const match of value.matchAll(/`+/g)) length = Math.max(length, match[0].length + 1);
  const fence = '`'.repeat(length);
  return [fence, value.replace(/\r\n?/g, '\n'), fence].join('\n');
}

function canvas(file: string, hub: string, sections: string[]) {
  const id = (n: number) => n.toString(16).padStart(16, '0');
  const card = { type: 'file', file };
  const center = { ...card, id: id(1), subpath: '#' + hub, x: 0, y: 0, width: 440, height: 440, color: '5' };
  // Two columns, each centered on the hub. Edges stay in the gutters.
  const nodes = [center];
  const edges = [];
  for (const [i, title] of sections.entries()) {
    const right = i % 2 === 0;
    const rows = right ? Math.ceil(sections.length / 2) : Math.floor(sections.length / 2);
    const x = right ? 600 : -520;
    const y = 80 + (Math.floor(i / 2) - (rows - 1) / 2) * 360;
    const node = { ...card, id: id(i * 2 + 2), subpath: '#' + title, x, y, width: 360, height: 280, color: '4' };
    nodes.push(node);
    edges.push({
      id: id(i * 2 + 3),
      fromNode: center.id,
      fromSide: right ? 'right' : 'left',
      toNode: node.id,
      toSide: right ? 'left' : 'right',
    });
  }
  return JSON.stringify({ nodes, edges }, null, 2) + '\n';
}

/** A self-contained project note and a JSON Canvas pointing at its headings. */
export function islandMemory(company: Company, report = ''): { name: string; content: string }[] {
  const id = companyId.test(company.id) ? company.id : hash32(company.id).toString(16);
  const revision = Number.isSafeInteger(company.revision) && company.revision > 0 ? company.revision : 0;
  const slug = company.name
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 40)
    .replace(/^-|-$/g, '');
  const stem = `island-${slug || 'hq'}-${id}-r${revision}`;
  const note = stem + '.md';
  const board = stem + '.canvas';
  const titles = departmentTitles();
  const departments = departmentIds.flatMap((place) => {
    const row = company.departments.find((d) => d.place === place && d.enabled);
    return row ? [{ place, title: titles[place], text: row.plan }] : [];
  });
  const sections = departments.map(({ title, text }) => ({ title, text }));
  if (report.trim()) sections.push({ title: tr('Relatórios'), text: report });

  const hub = tr('Central de operações');
  const properties = [
    '---',
    'tags: [qubit/island-hq]',
    `company_id: "${id}"`,
    `revision: ${revision}`,
    `departments: ${JSON.stringify(departments.map((d) => d.place))}`,
    '---',
  ];
  const identity = [
    `${tr('Nome da empresa')} · ${company.name}`,
    `${tr('Responsável pela empresa')} · ${company.owner}`,
    `${tr('Espaço de trabalho')} · ${company.workspace}`,
    tr('Versão {0}', [revision]),
  ];
  const content = [
    properties.join('\n'),
    '# Island HQ',
    `[[${board}|Canvas]]`,
    '## ' + hub,
    literal(identity.join('\n')),
    '### ' + tr('Objetivo atual'),
    literal(company.goal),
    '### ' + tr('Resumo do negócio'),
    literal(company.brief),
    ...sections.flatMap(({ title, text }) => ['## ' + title, literal(text)]),
  ].join('\n\n') + '\n';
  return [
    { name: note, content },
    { name: board, content: canvas(note, hub, sections.map((s) => s.title)) },
  ];
}

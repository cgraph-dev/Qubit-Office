// Counts describe checklist coverage. Plans overlap, so never add them together.
const fs = require('node:fs');
const path = require('node:path');
function report(name, rows) {
  const checked = rows.filter((row) => row[1] === 'x').length;
  console.log(name, checked + '/' + rows.length, 'checked,', rows.length - checked, 'open');
}
for (const name of ['CHECKLIST', 'REGIONS', 'BUSINESS', 'STREETS', 'GDD']) {
  const text = fs.readFileSync(path.join(__dirname, '../docs/city', name + '.md'), 'utf8');
  const rows = [...text.matchAll(/^- \[([ x])\] (?:([A-Z]\d+)\b)?/gm)];
  if (!rows.length) throw Error('No checkboxes found in ' + name);
  report(name, rows);
  if (name !== 'CHECKLIST') continue;
  const done = rows.filter(row => row[1] === 'x').length;
  const numbered = rows.filter(row => row[2]);
  const numberedDone = numbered.filter(row => row[1] === 'x').length;
  const expected = [
    `has ${done} of ${rows.length} boxes checked and ${rows.length - done} open`,
    `account for ${numberedDone} of ${numbered.length} checked`,
    `other ${done - numberedDone} of ${rows.length - numbered.length} are`,
    `The ${100 * done / rows.length}% figure`,
  ];
  for (const fragment of expected) {
    if (!text.includes(fragment)) {
      console.error('Stale city summary. Expected', fragment);
      process.exitCode = 1;
    }
  }
  const ids = new Set();
  for (const [, , id] of rows) {
    if (!id) continue;
    if (ids.has(id)) throw Error('Duplicate checklist ID ' + id);
    ids.add(id);
  }
  report(
    '  numbered',
    rows.filter((row) => row[2]),
  );
  report(
    '  unnumbered',
    rows.filter((row) => !row[2]),
  );
}

// A source inventory helps schedule shared changes. It never grants acceptance.
function inventory() {
  const read = name => fs.readFileSync(path.join(__dirname, '../docs/city', name + '.md'), 'utf8');
  const pending = new Set([...read('CHECKLIST').matchAll(/^- \[ \] ([A-Z]\d+)\b/gm)].map(row => row[1]));
  const total = pending.size;
  const groups = [...read('IMPLEMENTATION').matchAll(/^\| ([A-Z]\d+(?: [A-Z]\d+)*) \| ([^|]+) \| (.+) \|$/gm)];
  for (const [, ids, sources] of groups) {
    for (const id of ids.split(' ')) {
      if (!pending.delete(id)) throw Error('Repeated, closed or unknown requirement ' + id);
    }
    const files = [...sources.matchAll(/`([\w.-]+)`/g)];
    if (!files.length) throw Error('Missing source for ' + ids);
    for (const [, file] of files) {
      if (!fs.existsSync(path.join(__dirname, '../client/src/ui/town', file))) throw Error('Missing source ' + file);
    }
  }
  if (pending.size) throw Error('Missing pending requirements ' + [...pending].join(', '));
  console.log(total, 'open numbered requirements mapped to', groups.length, 'groups');
}
inventory();

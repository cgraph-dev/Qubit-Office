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

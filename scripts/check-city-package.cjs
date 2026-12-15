// Run from the repository root after npm run build. No network or provider access.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const path = require('node:path');
const root = path.resolve('dist/client');
let copied = 0, images = 0;
for (const name of fs.readdirSync('client/public', {recursive:true})) {
  const src = path.join('client/public',name);
  if (!fs.statSync(src).isFile()) continue;
  assert(fs.readFileSync(src).equals(fs.readFileSync(path.join(root,name))), name);
  copied++;
}
function inspect(entry) {
  if (!entry || typeof entry !== 'object') return;
  if (entry.file?.endsWith('.png')) {
    const data = fs.readFileSync(path.join(root,'assets',entry.file));
    assert.equal(data.readUInt32BE(0),0x89504e47,entry.file);
    if (entry.w && entry.h)
      assert.deepEqual([data.readUInt32BE(16),data.readUInt32BE(20)],[entry.w,entry.h],entry.file);
    images++;
  }
  Object.values(entry).forEach(inspect);
}
inspect(JSON.parse(fs.readFileSync(path.join(root,'assets/manifest.json'),'utf8')));
assert(images > 0);
const credits = fs.readFileSync(path.join(root,'assets/city-notices.txt'),'utf8');
for (const repo of ['kanaworksai-hue/kanaworks-sakuga-vfx','patch-gg/pixelfx','finktheartist/aura-clash-ui','finktheartist/sakuga-vfx']) {
  const section = credits.slice(credits.indexOf('https://github.com/'+repo+'/blob/'));
  assert.match(section,/^https:\/\/github.com\/[^\n]+\/blob\/[0-9a-f]{40}\//);
  assert.match(section.slice(0,800),/Copyright .*\n[^]*Permission is hereby granted/);
}
const html = fs.readFileSync(path.join(root,'index.html'),'utf8');
for (const [,url] of html.matchAll(/(?:href|src)="(\/[^"?#]+)/g))
  assert(fs.statSync(path.join(root,url)).isFile(),url);
const bundle = fs.readdirSync(path.join(root,'bundle'));
for (const module of ['main','town','en','es','fr'])
  assert(bundle.some(file => file.startsWith(module+'-') && file.endsWith('.js')),module);
assert(fs.statSync('dist/server/index.js').size > 0);
console.log({copied,images,credits:4,commit:JSON.parse(fs.readFileSync('dist/build.json')).commit});

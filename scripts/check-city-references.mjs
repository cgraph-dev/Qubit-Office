// Public metadata only. Never fetch or execute code from the reference projects.
import {readFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const dir=new URL('../docs/integrations/',import.meta.url);
const files=readdirSync(dir).filter(f=>/^r\d\d-.*\.md$/.test(f)).sort();
assert.equal(files.length,13);
const pins=JSON.parse(readFileSync(new URL('city-skills.lock.json',import.meta.url)));
for(const [id,[,,,expected]] of Object.entries(pins)){
  assert.match(id,/^(star|omc)\/[a-zA-Z0-9_-]+$/);
  const bytes=readFileSync(new URL('../.city-skills/'+id.replace('/','-')+'.md',import.meta.url));
  assert.equal(createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex'),expected,id);
}
const checked=new Set();
for(const [i,file] of files.entries()){
  assert.equal(Number(file.slice(1,3)),i+1);
  const doc=readFileSync(new URL(file,dir),'utf8');
  const repo=doc.match(/^https:\/\/github.com\/([\w.-]+\/[\w.-]+)/m)[1];
  assert.match(doc,/^https:.*\x60[a-f0-9]{40}\x60/m);
  for(const [,sha] of doc.matchAll(/\x60([a-f0-9]{40})\x60/g)){
    try{
      const response=await fetch('https://api.github.com/repos/'+repo+'/git/trees/'+sha+'?recursive=1',{signal:AbortSignal.timeout(25000)});
      assert.ok(response.ok,'HTTP '+response.status);
      const tree=await response.json();
      assert.equal(tree.sha,sha);
      assert.equal(tree.truncated,false);
      const blobs=new Map(tree.tree.filter(t=>t.type==='blob').map(t=>[t.path,t.sha]));
      assert.ok(blobs.has('README.md'));
      let skills=0;
      for(const [id,[owner,revision,path,hash]] of Object.entries(pins)){
        if(owner!==repo||revision!==sha)continue;
        assert.equal(blobs.get(path),hash,id);
        checked.add(id);skills++;
      }
      console.log(JSON.stringify({repo,sha,files:blobs.size,skills,licenses:[...blobs.keys()].filter(p=>/^licen[cs]e(\.\w+)?$/i.test(p))}));
    }catch(error){console.error(repo,sha,error.message);process.exitCode=1}
  }
}
assert.equal(checked.size,Object.keys(pins).length);

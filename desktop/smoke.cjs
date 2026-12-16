const {join}=require('node:path');
const {readdirSync}=require('node:fs');
const {execFileSync}=require('node:child_process');
const files=readdirSync(join(__dirname,'dist'),{recursive:true});
const runtimes=files.filter(f=>/(^|[\\/])resources[\\/]city[\\/]node(\.exe)?$/i.test(f));
if(runtimes.length!==1) throw Error('Expected exactly one packaged runtime');
const node=join(__dirname,'dist',runtimes[0]);
execFileSync(node,[join(__dirname,'../scripts/check-built-city.mjs')],{cwd:join(node,'..'),stdio:'inherit'});

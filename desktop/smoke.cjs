const {join}=require('node:path');
const {readdirSync}=require('node:fs');
const {execFileSync}=require('node:child_process');
const files=readdirSync(join(__dirname,'dist'),{recursive:true});
const runtimes=files.filter(f=>/(^|[\\/])resources[\\/]city[\\/]node(\.exe)?$/i.test(f));
if(runtimes.length!==1) throw Error('Expected exactly one packaged runtime');
const node=join(__dirname,'dist',runtimes[0]);
execFileSync(node,[join(__dirname,'../scripts/check-built-city.mjs')],{cwd:join(node,'..'),stdio:'inherit'});
// Verify the native terminal actually spawns a process with the shipped ABI.
execFileSync(node,['-e',`
  require('@xterm/headless');
  require('@xterm/addon-serialize');
  const pty=require('node-pty');
  const child=pty.spawn(process.execPath,['-e','console.log(12345)'],{cwd:process.cwd()});
  let text='';
  child.onData(chunk=>text+=chunk);
  child.onExit(({exitCode})=>setTimeout(()=>{
    if(exitCode || !text.includes('12345')) throw Error('Terminal did not echo probe');
    process.exit(0);
  },300));
`],{cwd:join(node,'..'),stdio:'inherit',timeout:15000});

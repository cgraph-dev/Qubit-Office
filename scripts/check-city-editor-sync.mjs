import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';

let provider, close, doc, tick, token='guest', requests=0;
const commands=new Map();
const job={id:'a',members:[],brief:'Local task',outputs:[],state:'working'};
const vscode={
  EventEmitter:class{fire(){}}, Uri:{from:uri=>uri},
  window:{showQuickPick:async rows=>rows[0],showTextDocument:async uri=>{doc=uri;},
    showErrorMessage:assert.fail,showInformationMessage:()=>{}},
  workspace:{registerTextDocumentContentProvider:(_,p)=>{provider=p;},
    openTextDocument:async uri=>uri,onDidCloseTextDocument:f=>{close=f;}},
  commands:{registerCommand:(id,f)=>commands.set(id,f)}
};
const mod={exports:{}};
runInNewContext(await readFile('editors/vscode/extension.cjs','utf8'),{
  module:mod,require:name=>name==='vscode'?vscode:{},AbortSignal,
  setTimeout:f=>(tick=f),clearTimeout:()=>{tick=null;},
  fetch:async(_,opts)=>{
    assert.equal(opts.method,'GET');
    requests++;
    return {ok:true,json:async()=>({jobs:[job]})};
  }
});
mod.exports.activate({subscriptions:[],secrets:{get:async()=>token,delete:async()=>{token=null;}}});
const read=()=>provider.provideTextDocumentContent(doc);
await commands.get('qubitCity.inbox')();
assert.match(read(),/working/);
job.state='ready';
job.outputs.push({answer:'Updated'});
await tick();
assert.match(read(),/Updated/);
close({uri:doc});
assert.equal(tick,null);
await commands.get('qubitCity.inbox')();
const inFlight=tick();
await commands.get('qubitCity.leave')();
await inFlight;
assert.equal(read(),'Disconnected.');
assert.equal(tick,null);
assert.equal(requests,3);
console.log('Live refresh, close and leave passed');

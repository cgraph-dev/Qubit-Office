// Exercise the editor command handlers with automatic input and a real isolated local workspace.
import {randomUUID} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
const endpoint='http://127.0.0.1:4747/api/city-team';
const headers={'Content-Type':'application/json','X-City-Workspace':randomUUID()};
async function request(action){
  const res=await fetch(endpoint,{headers,method:action?'POST':'GET',body:action?JSON.stringify({action,version:0}):undefined});
  assert.equal(res.status,200);
  return res.json();
}
await request({kind:'save',members:[{id:'resident/Editor QA',name:'Editor QA',role:'Reviewer',skills:['omc/task_analysis'],office:'school'}]});
const invite=await request({kind:'invite'});
const commands=new Map(),storage=new Map(),docs=[];
const ui={
  activeTextEditor:{document:{getText:()=> 'EDIT-176'},selection:{isEmpty:false}},
  showQuickPick:async rows=>rows[0],
  showInputBox:async opt=>opt.password?invite.code:'Repeat the selected text exactly.',
  showInformationMessage:async()=> 'Send',
  showErrorMessage:msg=>assert.fail(msg),
  withProgress:(_,cb)=>cb(null,{isCancellationRequested:false}),
  showTextDocument:async doc=>docs.push(doc.content)
};
const module={exports:{}};
let provider;
const vscode={EventEmitter:class{fire(){}},Uri:{from:uri=>uri},commands:{registerCommand:(id,fn)=>commands.set(id,fn)},window:ui,
  ProgressLocation:{Notification:1},workspace:{
    registerTextDocumentContentProvider:(_,value)=>{provider=value;},
    onDidCloseTextDocument:()=>{},
    openTextDocument:async uri=>({content:provider.provideTextDocumentContent(uri)})}};
runInNewContext(await readFile('editors/vscode/extension.cjs','utf8'),{module,fetch,AbortSignal,setTimeout,clearTimeout,
  require:name=>name==='vscode'?vscode:{randomUUID}});
module.exports.activate({subscriptions:[],secrets:{get:k=>storage.get(k),store:(k,v)=>storage.set(k,v),delete:k=>storage.delete(k)}});
for(const command of ['join','send','inbox','leave'])await commands.get('qubitCity.'+command)();
assert.equal(storage.size,0);
assert.equal(docs.length,2);
assert.equal(docs[0],docs[1]);
assert.match(docs[0],/ready[\s\S]+EDIT-176/);
assert.equal((await request()).jobs.length,0);
console.log('Editor invitation, local reply, inbox, direct thread isolation and disconnect passed.');

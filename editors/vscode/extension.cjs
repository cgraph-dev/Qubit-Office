const vscode=require('vscode');
const {randomUUID}=require('node:crypto');
const endpoint='http://127.0.0.1:4747/api/city-team';
const secret='office.guest';
async function call(token,action,version){
  const response=await fetch(endpoint,{method:action?'POST':'GET',redirect:'error',signal:AbortSignal.timeout(10000),
    headers:{'X-City-Workspace':token,'Content-Type':'application/json'},
    body:action?JSON.stringify({version,action}):undefined});
  if(!response.ok)throw Error(response.status===409?'Check the task and try again after current work finishes.':'Check Office and your invitation.');
  return response.json();
}
function activate(context){
  const ui=vscode.window;
  function command(id,handler){
    context.subscriptions.push(vscode.commands.registerCommand('qubitCity.'+id,async()=>{
      try{await handler();}catch(e){ui.showErrorMessage('Qubit City · '+e.message);}
    }));
  }
  async function join(){
    const code=await ui.showInputBox({title:'Qubit City · Buildings → Shared team',prompt:'Enter a single-use invitation',password:true});
    if(!code)return;
    const {token}=await call(randomUUID(),{kind:'join',code:code.trim()});
    disconnect();
    await context.secrets.store(secret,token);
    ui.showInformationMessage('Joined the shared city team.');
    return token;
  }
  function render(job){
    return [job.channel,job.brief,job.state,...job.outputs.map(o=>[
      job.members.find(m=>m.id===o.member)?.name,o.answer,o.model,o.receipt].join('\n')),job.review].filter(Boolean).join('\n\n');
  }

  // One read per workspace polling interval, regardless of tab count.
  const scheme='qubit-city';
  const changed=new vscode.EventEmitter();
  const threads=new Map();
  let timer,epoch=0;
  function disconnect(){
    ++epoch;
    clearTimeout(timer);
    const open=[...threads.values()];
    threads.clear();
    for(const thread of open)changed.fire(thread.uri);
  }
  function update(thread,text){
    if(thread.text===text)return;
    thread.text=text;
    changed.fire(thread.uri);
  }
  async function refresh(generation){
    if(generation!==epoch||!threads.size)return;
    try{
      const token=await context.secrets.get(secret);
      if(generation!==epoch)return;
      if(!token)return disconnect();
      const {jobs}=await call(token);
      if(generation!==epoch)return;
      const byId=new Map(jobs.map(job=>[job.id,job]));
      for(const thread of threads.values()){
        const job=byId.get(thread.id);
        update(thread,job?render(job):'Thread unavailable.');
      }
    }catch{
      if(generation===epoch)
        for(const thread of threads.values())update(thread,'Connection lost. Retrying…');
    }
    if(generation===epoch&&threads.size)timer=setTimeout(()=>refresh(generation),3000);
  }
  context.subscriptions.push(
    changed,
    vscode.workspace.registerTextDocumentContentProvider(scheme,{
      onDidChange:changed.event,
      provideTextDocumentContent:uri=>threads.get(uri.path)?.text??'Disconnected.'
    }),
    vscode.workspace.onDidCloseTextDocument(doc=>{
      if(doc.uri.scheme!==scheme)return;
      threads.delete(doc.uri.path);
      if(!threads.size)disconnect();
    }),
    {dispose:disconnect}
  );
  async function show(job,token){
    const generation=epoch;
    if(await context.secrets.get(secret)!==token||generation!==epoch)return;
    const uri=vscode.Uri.from({scheme,path:'/task-'+encodeURIComponent(job.id)+'.txt'});
    const start=!threads.size;
    threads.set(uri.path,{uri,id:job.id,text:render(job)});
    try{
      const doc=await vscode.workspace.openTextDocument(uri);
      if(generation!==epoch)return;
      changed.fire(uri);
      await ui.showTextDocument(doc,{preview:true});
      if(start&&generation===epoch)timer=setTimeout(()=>refresh(generation),3000);
    }catch(error){
      threads.delete(uri.path);
      throw error;
    }
  }
  command('join',join);
  command('leave',async()=>{
    disconnect();
    await context.secrets.delete(secret);
    ui.showInformationMessage('Disconnected from the shared team.');
  });
  command('inbox',async()=>{
    const token=await context.secrets.get(secret)||await join();
    if(!token)return;
    const {jobs}=await call(token);
    if(!jobs.length)return ui.showInformationMessage('No tasks yet.');
    const picked=await ui.showQuickPick(jobs.map(job=>({label:job.members.map(m=>m.name).join(', '),
      description:job.channel+' · '+job.state,detail:job.brief.slice(0,160),job})),{title:'Qubit City · Inbox'});
    if(picked)await show(picked.job,token);
  });
  command('send',async()=>{
    const editor=ui.activeTextEditor;
    const selected=editor&&!editor.selection.isEmpty?editor.document.getText(editor.selection):'';
    const token=await context.secrets.get(secret)||await join();
    if(!token)return;
    const team=await call(token);
    if(!team.members.length)return ui.showInformationMessage('Hire an agent under People in Qubit City first.');
    const person=await ui.showQuickPick(team.members.map(m=>({label:m.name,description:m.role,detail:m.office||'Visitor',m})),{title:'Choose an agent'});
    if(!person)return;
    const channels=[{label:'Private · VS Code',id:'dm/'+person.m.id}];
    if(person.m.office)channels.push({label:'# '+person.m.office,id:'room/'+person.m.office});
    const channel=await ui.showQuickPick(channels,{title:'Choose conversation'});
    if(!channel)return;
    const route=await ui.showQuickPick([{label:'Strata',worker:false},{label:'Codex CLI · Strata',worker:'codex'},{label:'Qubit CLI · Strata',worker:true}],{title:'Local worker'});
    if(!route)return;
    const request=await ui.showInputBox({title:'Message for '+person.label,prompt:selected?'Include the selected '+selected.length+' characters':'Enter a message',ignoreFocusOut:true});
    if(request===undefined)return;
    const brief=[selected?'Selected text from VS Code\n<selection>\n'+selected+'\n</selection>':'',request].filter(Boolean).join('\n\n').trim();
    if(!brief||brief.length>6000)throw Error('Use 1–6,000 characters including the selection.');
    if(await ui.showInformationMessage('Send '+brief.length+' characters to '+channel.label+' via '+route.label+'?',{modal:true},'Send')!=='Send')return;
    const saved=await call(token,{kind:'run',members:[person.m],approved:true,worker:route.worker,channel:channel.id,brief},team.version);
    const id=saved.jobs[0].id;
    await ui.withProgress({location:vscode.ProgressLocation.Notification,title:'Qubit City · '+person.label,cancellable:true},async(_,cancel)=>{
      for(let n=0;n<100&&!cancel.isCancellationRequested;n++){
        await new Promise(resolve=>setTimeout(resolve,2000));
        const job=(await call(token)).jobs.find(j=>j.id===id);
        if(job&&job.state!=='working'){await show(job,token);return;}
      }
      ui.showInformationMessage('Work continues in Qubit City. Check Open Inbox for the result.');
    });
  });
}
module.exports={activate};

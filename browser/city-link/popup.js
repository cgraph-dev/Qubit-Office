// Access to the current page is granted by the user's click on the extension.
// Only the two supported Office origins are eligible destinations.
const el=id=>document.getElementById(id);
const text=key=>chrome.i18n.getMessage(key);
const status=key=>el('status').textContent=text(key);
const run=async(tabId,func,...args)=>(await chrome.scripting.executeScript({target:{tabId},func,args}))[0]?.result;
const officeDraft=(mode,recipient,value)=>{
  const area=document.querySelector('.city-team:not([hidden]) textarea[data-city-draft]');
  if(!area||!area.getClientRects().length)return;
  if(mode==='name')return area.dataset.cityDraft;
  if(recipient!==area.dataset.cityDraft)return;
  if(mode==='read')return area.value;
  const next=area.value+(area.value?'\n':'')+value;
  if(next.length>area.maxLength)return;
  area.value=next;
  area.dispatchEvent(new Event('input',{bubbles:true}));
  return true;
};
const transfer=(mode,value)=>{
  if(mode==='audit'){
    const all=selector=>Array.from(document.querySelectorAll(selector));
    const metrics={
      origin:location.origin,
      language:document.documentElement.lang,
      title:document.title.slice(0,200),
      descriptionPresent:!!document.querySelector('meta[name=description]')?.content,
      headings:all('h1,h2,h3').map(h=>h.tagName).slice(0,100),
      images:document.images.length,
      missingAlt:all('img:not([alt])').length,
      unlabeledControls:all('input:not([type=hidden]),textarea,select').filter(field=>
        !field.labels?.length&&!field.getAttribute('aria-label')&&!field.getAttribute('aria-labelledby')).length,
      unnamedLinks:all('a[href]').filter(link=>!link.textContent.trim()&&!link.getAttribute('aria-label')&&
        !link.getAttribute('aria-labelledby')&&!link.querySelector('img[alt]')).length
    };
    return 'Page audit · '+JSON.stringify(metrics);
  }
  const node=document.activeElement;
  const plain=node instanceof HTMLTextAreaElement||node instanceof HTMLInputElement&&['text','search'].includes(node.type);
  if(node instanceof HTMLInputElement&&!plain)return;
  if(mode==='read')return (plain?node.value.slice(node.selectionStart,node.selectionEnd):window.getSelection()?.toString())?.slice(0,6001);
  if(!node||(!plain&&!node.isContentEditable)||node.readOnly||node.disabled)return;
  if(plain&&node.maxLength>=0&&node.value.length+value.length-(node.selectionEnd-node.selectionStart)>node.maxLength)return;
  return document.execCommand('insertText',false,value);
};
async function setup(){
  const [page]=await chrome.tabs.query({currentWindow:true,active:true});
  if(!page?.id||!/^https?:/.test(page.url??''))return status('unsupported');
  const tabs=await chrome.tabs.query({url:['http://127.0.0.1/*','http://localhost/*']});
  for(const tab of tabs){
    if(tab.id===page.id||!/^http:\/\/(127\.0\.0\.1|localhost):4747\//.test(tab.url))continue;
    const label=await run(tab.id,officeDraft,'name').catch(()=>null);
    if(label)el('inbox').add(new Option(label,String(tab.id)));
  }
  if(!el('inbox').length)return status('missing');
  status('hint');
  for(const mode of ['receive','insert','audit']){
    el(mode).disabled=false;
    el(mode).onclick=async()=>{
      const dest=el('inbox').selectedOptions[0];
      const id=Number(dest.value);
      try{
        const tab=await chrome.tabs.get(id);
        if(!/^http:\/\/(127\.0\.0\.1|localhost):4747\//.test(tab.url))return status('missing');
        const read=mode!=='insert';
        const value=read?await run(page.id,transfer,mode==='audit'?'audit':'read'):await run(id,officeDraft,'read',dest.text);
        if(!value?.trim()||value.length>6000)return status('empty');
        const ok=read?await run(id,officeDraft,'append',dest.text,value):await run(page.id,transfer,'insert',value);
        status(ok?'done':'empty');
      }catch{status('unsupported');}
    };
  }
}
for(const key of ['receive','insert','audit'])el(key).textContent=text(key);
setup().catch(()=>status('unsupported'));

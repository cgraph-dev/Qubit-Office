import catalog from '../scripts/city-skills.lock.json';

// Output contracts used by the local runner. Skill files remain untrusted input.
const contracts={
  eml:['Write a subject on the first line and a ready-to-review email body below. Do not send it.',
    'client_relations cold-email email-sequence support-replies hard-conversation'],
  calendar:['Use a short event title followed by the agenda and location. Preserve any supplied UTC date.',
    'calendar-scheduling persistent-reminders itinerary-planning meeting-prep'],
  deck:['Write slide titles starting with ## and up to four concise supporting lines each.',
    'pitch-deck strategy marketing-plan project-brainstorming negotiation-case lead-magnets'],
  page:['Produce final page copy. Use ## for section titles. No HTML or scripts.',
    'publish-site frontend-design landing-copy brand-assets line-design announcement-kit'],
  cards:['Write one question | answer pair per line, no header or preamble.',
    'flashcards teach-me grill-me decision-questionnaire hiring-screen'],
  captions:['Write one short spoken line per shot, without timestamps or numbering.',
    'studio-video short-form-script songwriting ugc-brief'],
  table:['Provide a table using | separators. Include meaningful column names and one record per line.',
    'people_management sales_management ontology hiring ad-copy-testing bills-and-subscriptions cost-audit customer-research data-cleanup-and-analysis dataset-harvest file-curation fitness-and-nutrition inbox-triage issue-triage lead-scouting ledger-upkeep maps meal-planning opportunity-scan pricing-strategy receipt-organizer relationship-log spend-aware-work content-calendar'],
  checklist:['Write one actionable check per line, including an observable success condition. Do not claim completion.',
    'operations proactive-agent project_management task_lifecycle task_routing tool_management work-principles blocked-page-recovery browser-operation commitment-tracking crew-handoff deliverable-handoff deploy-checklist document-to-action-items exposure-reduction finishing-a-branch fix-failing-ci meeting-action-items project-onboarding routine-craft sop-writing study-plan verification-before-completion website-workflow work-splitting'],
  audit:['Report observations with supporting evidence, impact and a corrective action. Separate anything you could not verify.',
    'contract_review product-review reviews self-improving-agent task_analysis accessibility-audit address-pr-comments adversarial-review-pass contract-review conversion-review exposed-secrets-audit receiving-code-review rest-graphql-debug schema-and-access security-sweep seo-audit station-self-check threat-model web-app-qa weekly-review'],
  sources:['Separate observations from interpretation. Cite only supplied URLs or file references. Identify missing evidence.',
    'competitor-news-monitor feed-watch grounded-citations link-and-video-summary price-watch source-triangulation'],
  document:['Write a standalone document in Markdown. Use a descriptive title and concise sections.',
    'multi-channel-comms application-tailoring changelog-writing channel-updates code-wiki daily-briefing digest-composer health-record-prep llm-wiki mcp-server-building notebook-gardening notes-vault simple-english skill-authoring spec-drafting translation-pass voice-match']
} as const;
type Format=keyof typeof contracts;
export const formats=new Map<string,Format>();
for(const [format,[,names]] of Object.entries(contracts)){
  for(const name of names.split(' ')){
    const key=Object.hasOwn(catalog,'star/'+name)?'star/'+name:'omc/'+name;
    formats.set(key,format as Format);
  }
}
export function contract(skill:string){
  const format=formats.get(skill);
  if(!format)throw Error('Missing skill contract');
  return contracts[format][0];
}
const escape=(s:string)=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const cell=(s:string)=>'"'+s.trim().replace(/^([=+@-])/,"'$1").replaceAll('"','""')+'"';
const clean=(s:string)=>s.replace(/^\s*(?:[-*#]+|\d+[.)])\s+/,'').trim();
const stamp=(ms:number)=>new Date(ms).toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
const calText=(s:string)=>s.replace(/\\/g,'\\\\').replace(/([;,])/g,'\\$1').replace(/\r?\n/g,'\\n');
export function deliverable(skill:string,brief:string,answer:string,at:number,id:string){
  const type=formats.get(skill);
  if(!type||!answer.trim())throw Error('Invalid deliverable');
  const title=skill.split('/')[1].replace(/[-_]/g,' ');
  const file=(ext:string,text:string)=>({name:skill.replace('/','-')+'-'+id.slice(0,8)+'.'+ext,text});
  const lines=answer.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
  if(type==='eml'){
    const subject=clean(lines[0]).replace(/^subject:\s*/i,'').replace(/[\x00-\x1f]/g,' ').slice(0,140);
    return file('eml',['X-Unsent: 1','Subject: '+subject,'MIME-Version: 1.0','Content-Type: text/plain; charset=UTF-8','Content-Transfer-Encoding: 8bit','',...lines.slice(lines.length>1?1:0)].join('\r\n'));
  }
  if(type==='calendar'){
    const date=brief.match(/\b\d{4}-\d\d-\d\d[T ]\d\d:\d\d(?::\d\d)?Z\b/)?.[0];
    const start=date?Date.parse(date):NaN;
    if(Number.isFinite(start))return file('ics',['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Qubit City//Office//EN',
      'BEGIN:VEVENT','UID:'+id+'@city.local','DTSTAMP:'+stamp(at),'DTSTART:'+stamp(start),'DTEND:'+stamp(start+1800000),
      'SUMMARY:'+calText(clean(lines[0]).slice(0,150)),'DESCRIPTION:'+calText(answer),
      'BEGIN:VALARM','TRIGGER:-PT10M','ACTION:DISPLAY','DESCRIPTION:Reminder','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n'));
  }
  if(type==='table'||type==='cards'){
    const rows=lines.filter(s=>s.includes('|')&&!/^[\s|:\-]+$/.test(s)).map(s=>s.replace(/^\||\|$/g,'').split('|').map(cell));
    if(rows.length&&rows.every(r=>r.length>=2&&r.length===rows[0].length))
      return file('csv',rows.map(r=>r.join(',')).join('\r\n')+'\r\n');
  }
  if(type==='captions'){
    let time=0;
    const clock=(t:number)=>new Date(t).toISOString().slice(11,23).replace('.',',');
    return file('srt',lines.map((s,i)=>{
      const start=time;time+=Math.max(1800,Math.ceil(s.length/16)*1000);
      return [i+1,clock(start)+' --> '+clock(time),clean(s)].join('\n');
    }).join('\n\n')+'\n');
  }
  if(type==='page'||type==='deck'){
    const sections=answer.split(/^##\s+/m).map(s=>s.trim()).filter(Boolean).map(s=>{
      const [heading,...rest]=s.split('\n');
      return '<section><h1>'+escape(clean(heading))+'</h1><p>'+escape(rest.join('\n'))+'</p></section>';
    }).join('');
    return file('html',`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta http-equiv="Content-Security-Policy" content="default-src 'none';style-src 'unsafe-inline'"><title>${escape(title)}</title><style>*{box-sizing:border-box}body{margin:0;background:#17172c;color:#fff4ea;font:clamp(17px,2.4vw,36px)/1.45 system-ui}section{padding:7vw 11vw;overflow-wrap:anywhere;border-bottom:1px solid #625174;${type==='deck'?'min-height:100vh;break-after:page;':''}}h1{color:#ffd890;line-height:1.12}p{white-space:pre-wrap;max-width:62ch}</style>${sections}`);
  }
  if(type==='checklist')return file('md','# '+title+'\n\n'+lines.map(s=>'- [ ] '+clean(s).replace(/^\[[ xX]\]\s*/, '')).join('\n'));
  const urls=[...new Set(brief.match(/https?:\/\/[^\s<>"\]]+/g)??[])];
  const evidence=type==='sources'&&urls.length?'\n\n## Input URLs\n'+urls.map(s=>'- '+s).join('\n'):'';
  return file('md',answer+evidence+'\n');
}

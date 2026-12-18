import { tr } from '../../../../shared/i18n';
import { h } from '../dom';

type Recognition = {
  lang:string; processLocally:boolean; continuous:boolean;
  onresult:(e:{results:ArrayLike<ArrayLike<{transcript:string}>>})=>void;
  onerror:()=>void; onend:()=>void; start():void; stop():void; abort():void;
};
type Constructor = new () => Recognition;

export function voiceDraft(dialog:HTMLDialogElement, seat:()=>string, preview:HTMLTextAreaElement,
  add:(text:string)=>void, cloud?: (voice:string,text:string)=>Promise<string>) {
  const panel = h('details', {}, h('summary',{text:tr('Voz e transcrição')}));
  const status = h('p',{role:'status'});
  const press = h('button',{type:'button',text:tr('Segure para falar')});
  const voices = h('select',{attrs:{'aria-label':tr('Voz local')}});
  const remote = h('input',{attrs:{placeholder:'Gradium · ID','aria-label':'Gradium · ID'}});
  const win = window as Window & {SpeechRecognition?:Constructor;webkitSpeechRecognition?:Constructor};
  const Engine = win.SpeechRecognition ?? win.webkitSpeechRecognition;
  let recognition:Recognition|undefined, player:HTMLAudioElement|undefined;
  let generation = 0;
  let speaking = false;
  function stop() {
    generation++;
    const active = recognition;
    recognition = undefined;
    active?.abort();
    press.setAttribute('aria-pressed','false');
    if (speaking) window.speechSynthesis?.cancel();
    speaking = false;
    player?.pause();
    player = undefined;
  }
  const key = ()=>'office:island:voice:'+seat();
  function load() {
    voices.replaceChildren(...(window.speechSynthesis?.getVoices() ?? []).filter(v=>v.localService)
      .map(v=>new Option(v.name+' · '+v.lang,v.voiceURI)));
    const saved = localStorage.getItem(key());
    if (saved && [...voices.options].some(o=>o.value===saved)) voices.value=saved;
    remote.value = localStorage.getItem(key()+':cloud') ?? '';
  }
  voices.onchange=()=>localStorage.setItem(key(),voices.value);
  remote.onchange=()=>localStorage.setItem(key()+':cloud',remote.value);
  const unavailable = () => { status.textContent=tr('Indisponível agora'); };
  function start() {
    stop();
    status.textContent='';
    if (!Engine) return unavailable();
    const rec = new Engine();
    if (!('processLocally' in rec)) return unavailable();
    recognition=rec;
    rec.processLocally=true;
    rec.continuous=true;
    rec.lang=document.documentElement.lang || navigator.language;
    rec.onresult=e=>{
      if (recognition===rec) preview.value=Array.from(e.results,r=>r[0].transcript).join(' ');
    };
    rec.onerror=()=>{ if (recognition===rec) unavailable(); };
    rec.onend=()=>{ if (recognition===rec) stop(); };
    try { rec.start(); press.setAttribute('aria-pressed','true'); }
    catch { stop(); unavailable(); }
  }
  press.onpointerdown=e=>{press.setPointerCapture(e.pointerId); start();};
  press.onpointerup=()=>recognition?.stop();
  press.onpointercancel=stop;
  press.onkeydown=e=>{if (e.key===' ' || e.key==='Enter') {e.preventDefault();if(!e.repeat) start();}};
  press.onkeyup=e=>{if(e.key===' ' || e.key==='Enter') recognition?.stop();};
  const button = (text:string, click:()=>void)=>h('button',{type:'button',text,on:{click}});
  panel.append(press,preview,voices,button(tr('Ouvir prévia'),()=>{
    stop();
    const voice = window.speechSynthesis?.getVoices().find(v=>v.localService && v.voiceURI===voices.value);
    if (!voice || !preview.value.trim()) return unavailable();
    const msg = new SpeechSynthesisUtterance(preview.value);
    msg.voice=voice;
    speaking=true;
    speechSynthesis.speak(msg);
  }),button(tr('Parar áudio'),stop),button(tr('Usar transcrição'),()=>{
    if (preview.value.trim()) add(preview.value.trim());
  }));
  if (cloud) panel.append(remote,button(tr('Enviar prévia ao Gradium'),async()=>{
    stop();
    const text=preview.value.trim();
    if (!text || !remote.value || !confirm(tr('Enviar este texto ao Gradium? Pode haver cobrança.')+'\n\n'+text)) return;
    const run=generation;
    try {
      const wav=await cloud(remote.value,text);
      if (run!==generation || !panel.isConnected) return;
      player=new Audio('data:audio/wav;base64,'+wav);
      await player.play();
    } catch { unavailable(); }
  }));
  panel.append(status);
  panel.ontoggle=()=>{if(panel.open) load();else stop();};
  panel.oninput=()=>{if (!recognition) stop();};
  const hidden=()=>{if(document.hidden) stop();};
  document.addEventListener('visibilitychange',hidden);
  const cleanup=()=>{
    stop();
    document.removeEventListener('visibilitychange',hidden);
    observer.disconnect();
  };
  const observer = new MutationObserver(()=>{
    if(!panel.isConnected) cleanup();
    else if(panel.closest('[hidden]')) stop();
  });
  observer.observe(dialog,{childList:true,subtree:true,attributeFilter:['hidden']});
  dialog.addEventListener('close',cleanup,{once:true});
  return panel;
}

import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {build} from 'esbuild';
const code=await build({bundle:true,write:false,stdin:{resolveDir:process.cwd(),contents:`
import {playVoice} from './client/src/audio/synth';
import {SoundScheduler, DEFAULT_SOUND_SETTINGS} from './client/src/audio/scheduler';
import {finishes} from './client/src/world/layout/roomStyle';
import {architecture} from './client/src/world/render/interiorArt';
window.measure=async()=>{
  const results=[];
  const gate=new SoundScheduler();
  gate.configure(true,{...DEFAULT_SOUND_SETTINGS,street:true,volume:1});
  for(const [index,name] of Object.keys(finishes).entries()){
    const cue='room-'+name;
    const time=3000+index*3000;
    const gain=gate.decide(cue,time);
    const limited=gate.decide(cue,time+50)===null;
    const muted=gate.decide(cue,time+1500,{hidden:true})===null;
    const audio=new OfflineAudioContext(2,48000*2,48000);
    playVoice(audio,audio.destination,cue,0,{gain,pan:-.45,rng:Math.random,noise:null});
    const buffer=await audio.startRendering();
    const peaks=[0,1].map(n=>buffer.getChannelData(n).reduce((a,b)=>Math.max(a,Math.abs(b)),0));
    results.push({name,peaks,limited,muted});
  }
  gate.configure(true,{...DEFAULT_SOUND_SETTINGS,street:false});
  const disabled=gate.decide('room-studio',50000)===null;
  const canvas=document.createElement('canvas');canvas.width=256;canvas.height=192;
  const c=canvas.getContext('2d');
  function frame(t){
    c.clearRect(0,0,256,192);
    architecture(c,{id:'venue/island',kind:'room',feature:'island',rect:{x:0,y:0,w:16,h:12}},'island',t,.5,true);
    return canvas.toDataURL();
  }
  return {results,disabled,still:frame(0)===frame(0),animated:frame(0)!==frame(2)};
}`}});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
  const p=await browser.newPage();
  await p.addScriptTag({content:code.outputFiles[0].text});
  const m=await p.evaluate(()=>window.measure());
  assert.equal(m.results.length,8);
  assert.ok(m.disabled&&m.still&&m.animated);
  for(const v of m.results){
    assert.ok(v.peaks[0]>v.peaks[1]&&v.peaks[1]>0&&v.peaks[0]<1&&v.limited&&v.muted,v.name);
  }
  console.log('Eight stereo cues rendered with headroom. Mute, hidden tab, cooldown and frame checks passed.');
}finally{await browser.close();}

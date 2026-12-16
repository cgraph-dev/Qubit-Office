// Build an offline developer preview. No application server or agent connection.
const { buildSync } = require('esbuild');
const {writeFileSync} = require('node:fs');
const {resolve} = require('node:path');
const output = resolve(process.argv[2] || 'dist/city-effects.html');
const js = buildSync({bundle:true,write:false,stdin:{resolveDir:resolve(__dirname,'../client/src/ui/town'),contents:`
import {manifest} from '../../art/town/fxManifest';
import {pixelClip} from '../../art/town/pixel';
const c = document.querySelector('canvas').getContext('2d');
const select = document.querySelector('select'), frame=document.querySelector('input');
const play=document.querySelector('button'), readout=document.querySelector('output');
for (const [name, clip] of manifest) if(clip) select.add(new Option(clip.trigger,name));
let running=false, last=0;
function draw(){
 const clip=manifest.get(select.value);
 frame.max=clip.frames-1;
 c.clearRect(0,0,480,280);
 c.globalAlpha=clip.intensity;
 pixelClip(c,clip.name,240,180,(Number(frame.value)+.001)/clip.fps);
 readout.value=(Number(frame.value)+1)+' / '+clip.frames;
 document.querySelector('pre').textContent=JSON.stringify(clip,null,2);
}
function stop(){running=false;play.textContent='Play'}
function tick(t){
 if(!running)return;
 const clip=manifest.get(select.value);
 if(t-last>=1000/clip.fps){
   last=t;
   if(frame.value===frame.max&&!clip.loop){stop();return}
   frame.value=(Number(frame.value)+1)%clip.frames;
   draw();
 }
 requestAnimationFrame(tick);
}
select.onchange=()=>{stop();frame.value=0;draw()};
frame.oninput=()=>{stop();draw()};
play.onclick=()=>{if(running)return stop(); if(frame.value===frame.max)frame.value=0;running=true;play.textContent='Pause';requestAnimationFrame(tick)};
draw();
`}}).outputFiles[0].text;
writeFileSync(output,`<!doctype html><meta charset="utf-8"><title>City effects</title>
<style>body{background:#121322;color:#fff4cd;max-width:760px;margin:4vh auto;font:16px system-ui}canvas{display:block;background:#252640;margin:1em 0;max-width:100%;image-rendering:pixelated}pre{white-space:pre-wrap;overflow-wrap:anywhere}select,button,input{padding:.5em;accent-color:#ffc554}</style>
<h1>City effects</h1><select aria-label="Event"></select> <button>Play</button>
<input type="range" min="0" value="0" aria-label="Frame"><output></output>
<canvas width="480" height="280"></canvas><pre></pre><script>${js}</script>`);
console.log(output);

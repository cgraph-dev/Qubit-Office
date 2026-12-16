// Usage: node scripts/city-recognition.cjs "$CITY_INTERIORS" > review.html
// Self-contained. No telemetry, profile data or external requests.
const fs = require('node:fs');
const path = require('node:path');
const dir = process.argv[2];
const names = JSON.parse(fs.readFileSync(path.join(dir, 'names.json'), 'utf8'));
const cards = Object.entries(names).filter(([id]) => id !== 'tower').map(([id,name]) => [
  name, fs.readFileSync(path.join(dir, id+'.png')).toString('base64'),
]);
if (cards.length !== 49) throw Error('Expected all 49 venue interiors');
console.log(`<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Qubit City · Venue review</title>
<style>
body{margin:4vh auto;max-width:1160px;padding:0 16px;background:#141325;color:#fff4dd;font:17px/1.5 system-ui}
header{display:flex;align-items:center;justify-content:space-between;color:#ffd776}
h1{font-size:clamp(22px,4vw,36px)}img{width:100%;height:auto;border-radius:6px;image-rendering:pixelated}
form{display:flex;gap:12px;flex-wrap:wrap;margin:15px 0}
select,button{padding:.75em 1em;color:inherit;font:inherit;background:#302744;border:1px solid #aa96cb;border-radius:5px}
select{flex:1;min-width:0}button{background:#ffcf65;color:#17132a;font-weight:700}output{white-space:pre-wrap}
</style><header><strong>QUBIT CITY</strong><span></span></header>
<h1>Which venue are you visiting?</h1>
<p>Identify each destination by its rooms. Choose “Unsure” if the room needs clearer landmarks. Includes adult venue names.</p>
<img alt="Unlabelled venue interior"><form><select aria-label="Venue"><option value="">Unsure</option></select>
<button>Next</button></form><output aria-live="polite"></output>
<script>
const cards=${JSON.stringify(cards).replace(/</g,'\\u003c')};
const q=s=>document.querySelector(s), sel=q('select');
const key='qubit-city.interiors.'+'${require("node:crypto").createHash("sha256").update(JSON.stringify(cards)).digest("hex")}';
let answers=new Map();
try{
 const saved=JSON.parse(localStorage.getItem(key)||'[]');
 const names=new Set(cards.map(([name])=>name));
 answers=new Map(saved.filter(([name,value])=>names.has(name)&&(value===''||names.has(value))));
}catch{}
const status=document.createElement('small');
q('form').after(status);
for(const name of cards.map(c=>c[0]).sort())sel.add(new Option(name,name));
for(let i=cards.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[cards[i],cards[j]]=[cards[j],cards[i]]}
const todo=cards.filter(([name])=>!answers.has(name));
function show(){
 if(!todo.length){
  q('form').remove();q('img').remove();q('p').remove();status.remove();
  q('span').textContent=cards.length+' / '+cards.length;
  const errors=Array.from(answers).filter(([name,value])=>name!==value).map(([name,value])=>name+' → '+(value||'Unsure'));
  q('h1').textContent=(cards.length-errors.length)+' of '+cards.length+' identified';
  q('output').textContent=errors.length?'Venue → answer\\n'+errors.join('\\n'):'All venues identified';
  const reset=document.createElement('button');
  reset.textContent='Start a new review';
  reset.onclick=()=>{try{localStorage.removeItem(key)}catch{}location.reload()};
  q('output').after(document.createElement('hr'),reset);return;
 }
 q('span').textContent=(answers.size+1)+' / '+cards.length;
 q('img').src='data:image/png;base64,'+todo[0][1];
 sel.value='';sel.focus();
}
q('form').onsubmit=e=>{
 e.preventDefault();
 if(!todo.length)return;
 answers.set(todo.shift()[0],sel.value);
 try{
 localStorage.setItem(key,JSON.stringify(Array.from(answers)));
 status.textContent='Saved locally. Reopen this file in the same browser to resume.';
 }catch{status.textContent='Storage unavailable. Keep this tab open to retain your progress.'}
 show();
};
show();
</script></html>`);

// Usage: node scripts/city-recognition.cjs "$CITY_INTERIORS" > review.html
// Self-contained. No telemetry, profile data or external requests.
const fs = require('node:fs');
const path = require('node:path');
const dir = process.argv[2];
const names = JSON.parse(fs.readFileSync(path.join(dir, 'names.json'), 'utf8'));
const cards = Object.entries(names).filter(([id]) => id !== 'tower').map(([id,name]) => [
  name, fs.readFileSync(path.join(dir, id+'.png')).toString('base64'),
]);
if (cards.length !== 48) throw Error('Expected all 48 venue interiors');
console.log(`<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Qubit City · Venue review</title>
<style>
body{margin:4vh auto;max-width:780px;padding:0 16px;background:#141325;color:#fff4dd;font:17px/1.5 system-ui}
header{display:flex;align-items:center;justify-content:space-between;color:#ffd776}
h1{font-size:clamp(22px,4vw,36px)}img{width:100%;height:auto;border-radius:6px;image-rendering:pixelated}
form{display:flex;gap:12px;flex-wrap:wrap;margin:15px 0}
select,button{padding:.75em 1em;color:inherit;font:inherit;background:#302744;border:1px solid #aa96cb;border-radius:5px}
select{flex:1;min-width:0}button{background:#ffcf65;color:#17132a;font-weight:700}output{white-space:pre-wrap}
</style><header><strong>QUBIT CITY</strong><span></span></header>
<h1>Which venue are you visiting?</h1>
<p>Identify each room by its scenery. Choose “Unsure” if the room needs clearer landmarks. Includes adult venue names.</p>
<img alt="Unlabelled venue interior"><form><select aria-label="Venue"><option value="">Unsure</option></select>
<button>Next</button></form><output aria-live="polite"></output>
<script>
const cards=${JSON.stringify(cards).replace(/</g,'\\u003c')};
const q=s=>document.querySelector(s), sel=q('select'), errors=[];
for(const name of cards.map(c=>c[0]).sort())sel.add(new Option(name,name));
for(let i=cards.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[cards[i],cards[j]]=[cards[j],cards[i]]}
let index=0;
function show(){
 q('span').textContent=(index+1)+' / '+cards.length;
 q('img').src='data:image/png;base64,'+cards[index][1];
 sel.value='';sel.focus();
}
q('form').onsubmit=e=>{
 e.preventDefault();
 if(sel.value!==cards[index][0])errors.push(cards[index][0]+' → '+(sel.value||'Unsure'));
 if(++index<cards.length)return show();
 q('form').remove();q('img').remove();q('p').remove();
 q('h1').textContent=(cards.length-errors.length)+' of '+cards.length+' identified';
 q('output').textContent=errors.length?'Venue → answer\\n'+errors.join('\\n'):'All venues identified';
};
show();
</script></html>`);

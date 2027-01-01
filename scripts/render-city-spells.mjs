// node scripts/render-city-spells.mjs /path/to/pixelfx (revision in city-notices.txt).
// Requires Python 3 and Pillow for PNG encoding. Only generated frames ship.
import {mkdirSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
const src = pathToFileURL(resolve(process.argv[2], 'src')+'/');
const {createFrame, clearFrame, createFx, composite} = await import(new URL('core/fx.js',src));
const out = 'client/src/assets/spells';
mkdirSync(out,{recursive:true});
const clips = [
  ['lightning/zap-hit', 0.06],
  ['impacts/ground-slam', 0.31],
  ['ice/ice-shatter', 0.68],
  ['fire/fire-ring', 0.55],
  ['melee/sword-slash', 0.2],
  ['melee/heavy-cleave', 0.35],
  ['melee/double-slash', 0.21],
  ['melee/spin-slash', 0.23],
  ['lightning/lightning-strike', 0.76],
  ['nature/earth-spike', 0.46],
  ['holy/smite', 0.6],
  ['fire/meteor', 0.62],
  ['explosions/plasma-explosion', 0.08],
  ['explosions/dirt-explosion', 0.08],
  ['explosions/implosion', 0.64],
  ['explosions/small-explosion', 0.05],
  ['ice/frost-nova', 0.47],
  ['arcane/mana-burst', 0.34],
  ['shadow/dark-explosion', 0.32],
  ['holy/holy-pillar', 0.52],
  ['nature/root-snare', 0.3], ['holy/feather-burst', 0.05],
  ['lightning/thunderclap', 0.12], ['nature/healing-bloom', 0.5],
];
const metadata=[];
for (const [file,hit] of clips) {
  const mod=await import(new URL('fx/'+file+'.js',src));
  const {size:[w,h],origin:[x,y],duration}=mod.meta;
  const effect=createFx(mod), frame=createFrame(w,h,-x,-y);
  const bytes=Buffer.alloc(30*w*h*4);
  // Align contact to frame 8, keep the full rise, then trim long smoke tails.
  for(let i=0;i<30;i++){
    const t=i<=8 ? hit*i/8 : hit+Math.min(duration-hit,2.1)*(i-8)/22;
    effect.update(t-effect.t);
    effect.draw(clearFrame(frame));
    composite(frame,bytes.subarray(i*w*h*4));
  }
  const name=file.split('/')[1];
  const scale=Math.min(1,144/Math.max(w,h));
  const W=Math.round(w*scale),H=Math.round(h*scale);
  execFileSync('python3',['-c',`
import sys
from PIL import Image
w,h,W,H=map(int,sys.argv[1:5])
sheet=Image.new('RGBA',(6*W,5*H))
for i in range(30):
    tile=Image.frombytes('RGBA',(w,h),sys.stdin.buffer.read(w*h*4))
    sheet.paste(tile.resize((W,H),Image.Resampling.BOX),((i%6)*W,(i//6)*H))
sheet.save(sys.argv[5],optimize=True)
`,w,h,W,H,out+'/'+name+'.png'].map(String),{input:bytes});
  metadata.push({name,w:W,h:H,x:Math.round(x*W/w),y:Math.round(y*H/h)});
}
writeFileSync(out+'/frames.json',JSON.stringify(metadata,null,2)+'\n');

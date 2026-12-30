import { deckThreshold } from './deckThreshold';
import { fishingGate } from './resortAccess';
import { fishingPier } from './resortLayout';
import { mulberry32 } from '../../../../shared/hash';
import { tools } from '../../world/render/drawingTools';
import { jetty, jettyPosts, pierLantern } from './gardenWater';
import { coconut } from './palm';

type C=CanvasRenderingContext2D;
export const tidePool='M4270 1032 C4270 997 4315 1010 4341 982 C4374 950 4410 958 4444 981 C4478 1004 4506 1040 4465 1066 C4428 1092 4382 1095 4346 1079 C4314 1065 4270 1067 4270 1032Z';
let water:Path2D|undefined;

const [axis,entrance,,tip]=fishingPier;
const top=entrance+8;
const landingTop=tip-10;
const posts=jettyPosts(top,landingTop).filter(y=>y!==fishingGate);
const offshore=posts.filter(v=>v>=968 && v<tip-20);
export const coveLanterns=[-1,1].flatMap(side=>[
  ...offshore.filter((_,i)=>i%3===0).map(v=>({u:axis+10*side,v,side})),
  {u:axis+20*side,v:tip-9,side},
]);

// Use the very same exclusion for fish, surface glints and reflected light.
// The two cutouts touch at the landing, so even-odd never reopens a strip.
function openWater(c:C){
  c.clip(water!);
  c.beginPath();c.rect(4260,944,260,160);
  c.rect(axis-13,948,26,tip-12-948);
  c.rect(axis-24,tip-12,48,18);
  c.clip('evenodd');
}

// The saddle cache meets the beach under this inlet. Finish the banks
// only after both land surfaces, so neither can paint over the pier.
export function coveLanding(c:C){
  const m=c.getTransform();
  if(4220*m.a+m.e>c.canvas.width||4560*m.a+m.e<0||
     868*m.d+m.f>c.canvas.height||1108*m.d+m.f<0)return;
  water??=new Path2D(tidePool);
  const {oval,box}=tools(c);
  c.save();
  for(const [w,color] of [[22,'#81593840'],[18,'#d7a262'],[14,'#ffe0a6'],[6,'#fff7cd']] as const){
    c.strokeStyle=color;c.lineWidth=w;c.stroke(water);
  }
  const sea=c.createRadialGradient(4398,1032,9,4398,1032,120);
  sea.addColorStop(0,'#13567a');sea.addColorStop(.64,'#168aa0');sea.addColorStop(1,'#64d6be');
  c.fillStyle=sea;c.fill(water);c.save();c.clip(water);
  for(const [w,color] of [[32,'#78efc74d'],[16,'#a8ffe158'],[6,'#bcffe194']] as const){
    c.strokeStyle=color;c.lineWidth=w;c.stroke(water);
  }
  const reef=mulberry32(950);
  for(const [cx,cy] of [[4302,1030],[4344,1006],[4437,1040],[4415,993],[4330,1051]]){
    for(let i=0;i<16;i++){
      const u=cx+reef()*22-11,v=cy+reef()*12-6,r=1+reef()*4;
      oval(u+1,v+1,r,r*.65,'#09395265');
      oval(u,v,r*.86,r*.5,i%3?'#367e89a8':'#63ad9b99');
      oval(u-1,v-.6,r*.55,.46,'#aff8c971');
    }
  }
  // Clip the pier's cast shadow to the pool. Stop at the landing shadow
  // so the two translucent slabs never double-darken their shared edge.
  box(axis-7,959,25,tip-6-959,'#102b4780');
  box(axis-19,tip-6,45,14,'#102b4780');
  c.restore();
  const grain=mulberry32(831);
  for(const [x,y] of [[4256,1036],[4324,983],[4455,974],[4497,1040],[4316,1082]]){
    for(let i=0;i<9;i++){
      const u=x+grain()*16-8,v=y+grain()*10-5,r=1.2+grain()*3;
      oval(u+1,v+1,r+1,r*.7,'#593f406e');
      oval(u,v,r,r*.75,'#89736a');oval(u-1,v-1,r*.76,r*.48,'#dfbd8b');
    }
  }
  for(const [x,y,d] of [[4251,1024,-1],[4274,1006,1],[4498,1032,1],[4536,1038,-1]]){
    coconut(c,x,y,32+(x%11),d,0);
  }
  const x=axis,end=tip;
  jetty(c,x,top,landingTop,20,fishingGate);
  deckThreshold(c,x,top,20);
  for(const d of [-1,1]){
    // The dry-sand cross aisle needs a real break in both rails.
    deckThreshold(c,x+9*d,fishingGate+2,16,true);
  }
  // The jetty owns the stringers and their openings. Fit the landing
  // flush to its final board, without a second run of rails over the gate.
  box(x-22,end-10,44,14,'#593949');
  for(let i=0;i<10;i++){
    box(x-21+i*4.2,end-9,3.8,12,i%2?'#be7a41':'#d69250');
    box(x-21+i*4.2,end-9,.65,12,'#ffde95');
  }
  box(x-20,end+1,40,2,'#483041');
  box(x-20,end+1,40,.75,'#ffd289');
  for(const u of [x-20,x+20])for(const v of [end-9,end+2]){
    box(u-1.6,v-3,3.2,5,'#543542');oval(u,v-3,2,1.3,'#ffda88');
  }
  for(const {u,v} of coveLanterns)pierLantern(c,u,v);
  c.restore();
}

// Each shoal turns in its own basin, away from the deck and banks.
function shoals(c:C,t:number,night:number){
  const {oval}=tools(c);
  c.globalAlpha=.72-night*.4;
  for(const [cx,cy,phase] of [[4329,1031,t*.34],[4426,1023,-t*.41]]){
    for(let i=0;i<5;i++){
      const a=phase+i*.22,r=17+i%3*4;
      c.save();
      c.translate(cx+r*Math.cos(a),cy+r*.66*Math.sin(a));
      c.rotate(Math.atan2(.66*Math.cos(a),-Math.sin(a))+(cx>axis?Math.PI:0));
      oval(1,2,3.8,1.4,'#082b4f80');
      oval(-3,Math.sin(t*7+i)*.62,1,1.26,'#ffae65');
      oval(0,0,2.6,1.13,i%2?'#ff9256':'#dbfff3');
      oval(1.45,-.25,.4,.4,'#17324b');
      c.restore();
    }
  }
}

export function coveRipples(c:C,t:number,night:number){
  water??=new Path2D(tidePool);
  c.save();
  const x=axis;
  openWater(c);
  // Broken foam lines follow the actual bank, including the western
  // indentation. Keep both the fish and the moving surf off the planks.
  for(let i=0;i<2;i++){
    const swell=(t*.24+i*.5)%1;
    c.save();
    c.globalAlpha=Math.sin(Math.PI*swell)*(.63-night*.32);
    c.strokeStyle='#e2fff4';
    c.lineWidth=.85;
    c.setLineDash([6,3,2,7,10,12]);
    c.lineDashOffset=-t*2+i*14;
    c.translate(4384,1027);
    c.scale(.92+swell*.078,.84+swell*.15);
    c.translate(-4384,-1027);
    c.stroke(water);
    c.restore();
  }
  shoals(c,t,night);
  for(let i=0;i<124;i++){
    const a=4270+i*83%238,b=964+i*37%126,f=t*1.72+i*3.86;
    c.globalAlpha=(.28+.18*Math.sin(f))*(1-night*.6);
    c.fillStyle=i%3?'#aefff7':'#0a3f69';
    c.fillRect(a+Math.cos(f*.5)*3,b,2+i%8,.75);
  }
  for(const v of offshore)for(const d of [-1,1]){
    const phase=(t*.42+v*.061+d*.21)%1;
    c.globalAlpha=(1-phase)*(.55-night*.25);
    c.beginPath();c.ellipse(x+d*10,v,5+phase*8,2+phase*3,0,0,Math.PI*2);
    c.strokeStyle='#d5fff2';c.lineWidth=.85;c.stroke();
  }
  for(const d of [-1,1])for(let i=0;i<34;i++){
    c.globalAlpha=(.28+.18*Math.sin(t*1.72+i*3.86))*(1-night*.6);
    c.fillStyle=i%5?'#102f54':'#f9ce87';
    c.fillRect(x+d*(16+Math.sin(t*2+i)*1.6)-3,968+i*2.8,6,1.4);
  }
  c.restore();
  if(night<=.02)return;
  c.save();
  for(const {u,v} of coveLanterns){
    const pool=c.createRadialGradient(u,v-6,0,u,v-6,15);
    pool.addColorStop(0,'#fffaaf');pool.addColorStop(.24,'#ffbf608c');pool.addColorStop(1,'#ff923800');
    c.globalAlpha=night;c.fillStyle=pool;c.fillRect(u-15,v-21,30,30);
    c.fillStyle='#fff7c0';c.fillRect(u-1.3,v-8,2.6,3.8);
  }
  openWater(c);
  for(const {u,v,side} of coveLanterns){
    for(let i=0;i<8;i++){
      c.globalAlpha=night*(1-i/8)*.72;
      c.fillStyle=i%2?'#ffe5a7':'#ffc566';
      c.fillRect(u+7*side+Math.sin(i*3+t*2)*2-2,v+2*i,4,.85);
    }
  }
  c.restore();
}

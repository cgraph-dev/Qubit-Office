import { fishingPier } from './resortLayout';
import { mulberry32 } from '../../../../shared/hash';
import { tools } from '../../world/render/drawingTools';
import { jetty } from './gardenWater';
import { coconut } from './palm';

type C=CanvasRenderingContext2D;
export const tidePool='M4270 1032 C4270 997 4315 1010 4341 982 C4374 950 4410 958 4444 981 C4478 1004 4506 1040 4465 1066 C4428 1092 4382 1095 4346 1079 C4314 1065 4270 1067 4270 1032Z';
let water:Path2D|undefined;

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
  box(4377,959,25,121,'#102b4780');
  c.restore();
  const grain=mulberry32(831);
  for(const [x,y] of [[4256,1036],[4324,983],[4455,974],[4497,1040],[4316,1082]]){
    for(let i=0;i<9;i++){
      const u=x+grain()*16-8,v=y+grain()*10-5,r=1.2+grain()*3;
      oval(u+1,v+1,r+1,r*.7,'#593f406e');
      oval(u,v,r,r*.75,'#89736a');oval(u-1,v-1,r*.76,r*.48,'#dfbd8b');
    }
  }
  for(const [x,y,d] of [[4251,1024,-1],[4274,994,1],[4494,1006,1],[4520,1017,-1]]){
    coconut(c,x,y,32+(x%11),d,0);
  }
  const [x,start,,end]=fishingPier;
  jetty(c,x,start+8,end,20);
  box(x-22,end-10,44,14,'#593949');
  for(let i=0;i<10;i++){
    box(x-21+i*4.2,end-9,3.8,12,i%2?'#be7a41':'#d69250');
    box(x-21+i*4.2,end-9,.65,12,'#ffde95');
  }
  for(const u of [x-20,x+20])for(const v of [end-9,end+2]){
    box(u-1.6,v-3,3.2,5,'#543542');oval(u,v-3,2,1.3,'#ffda88');
  }
  c.restore();
}

export function coveRipples(c:C,t:number,night:number){
  water??=new Path2D(tidePool);
  c.save();
  const [x,,,end]=fishingPier;
  if(night>.02){
    for(const d of [-1,1])for(const v of [984,1032,end-9]){
      const u=x+d*(v===end-9?20:10);
      const pool=c.createRadialGradient(u,v-4,0,u,v-4,15);
      pool.addColorStop(0,'#fffaaf');pool.addColorStop(.24,'#ffbf608c');pool.addColorStop(1,'#ff923800');
      c.globalAlpha=night;c.fillStyle=pool;c.fillRect(u-15,v-19,30,30);
      c.fillStyle='#fff7c0';c.fillRect(u-1.6,v-5,3.2,2);
      for(let i=0;i<8;i++){
        c.globalAlpha=night*(1-i/8)*.72;
        c.fillStyle=i%2?'#ffe5a7':'#ffc566';
        c.fillRect(u+5*d+Math.sin(i*3+t*2)*2-2,v+2*i,4,.85);
      }
    }
  }
  c.clip(water);
  c.beginPath();c.rect(4260,944,260,160);
  c.rect(x-13,948,26,end-960);c.rect(x-24,end-12,48,18);c.clip('evenodd');
  for(let i=0;i<124;i++){
    const a=4270+i*83%238,b=964+i*37%126,f=t*1.72+i*3.86;
    c.globalAlpha=(.28+.18*Math.sin(f))*(1-night*.6);
    c.fillStyle=i%3?'#aefff7':'#0a3f69';
    c.fillRect(a+Math.cos(f*.5)*3,b,2+i%8,.75);
  }
  for(const d of [-1,1])for(let i=0;i<34;i++){
    c.fillStyle=i%5?'#102f54':'#f9ce87';
    c.fillRect(x+d*(16+Math.sin(t*2+i)*1.6)-3,968+i*2.8,6,1.4);
  }
  c.restore();
}

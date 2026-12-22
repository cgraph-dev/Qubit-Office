import { tools, bed } from '../../art/town/horticulture';
import { silhouette } from '../../art/town/silhouette';
import { crown, gable } from '../../art/town/roofForms';
import { finishes } from '../../world/layout/roomStyle';
import { enamel } from './facadeGlass';

type C=CanvasRenderingContext2D;

export function lanternGarden(c:C){
  const {box,oval}=tools(c);
  const [ink,wall,gold,light]=finishes.crystal;
  for(const x of [1055,1095]){
    oval(x,396,12,5,'#34244852');
    for(let i=0;i<3;i++){
      box(x-9+i*2,395-i*2,18-i*4,2,ink);
      box(x-8+i*2,395-i*2,16-i*4,1,gold);
    }
    box(x-4,375,8,17,ink);box(x-3,376,6,14,wall);
    for(const d of [-3,2])box(x+d,377,1,13,gold);
    box(x-8,364,16,14,ink);
    box(x-6,365,12,11,'#eb884b');box(x-5,366,10,8,'#ffe79d');
    for(const d of [-6,-2,2,6])box(x+d,365,.8,11,'#924b34');
    for(const v of [365,373,376])box(x-7,v,14,1,'#763c42');
    crown(c,x-13,353,26,12,'#423768',gold);
    box(x-1,351,2,5,gold);oval(x,353,1,1,light);
    bed(c,x-11,411,22,x===1055?1:2);
  }
  for(const y of [365,397]){
    c.save();c.translate(1075,y);c.rotate(Math.PI/4);
    enamel(c,'crystal',0,0);c.restore();
  }
}

export function koiBridge(c:C){
  const {box,oval}=tools(c);
  c.save();c.translate(1163,470);
  for(const [w,h,tone] of [[37,25,'#4c4541'],[36,24,'#c89c6d'],[34,22,'#f1d7a1'],[32,21,'#174965'],[30,19,'#217c88'],[28,17,'#329ca1']] as const)
    oval(0,0,w,h,tone);
  for(let i=0;i<36;i++){
    const a=i*Math.PI/18;
    oval(34*Math.cos(a),22*Math.sin(a),1.2,1,i%3?'#ac8669':'#fff1c8');
  }
  for(const d of [-1,1]){
    for(let j=0;j<4;j++){
      const x=d*(17+j*2),y=d*(13-j*1.6);
      oval(x,y,3,1.8,'#1f6259');oval(x,y-.8,2.4,1.4,'#90bd65');
      if(j===1)oval(x,y-2,1.7,1.1,'#ffb4bc');
    }
    bed(c,d*31-6,23,12,d<0?2:1);
  }
  for(let i=-9;i<=9;i++){
    const x=i*4,y=-7+i*i*.061;
    box(x-2,y+2,4,13,'#26394686');box(x-2,y,4,11,'#653836');
    box(x-2,y,3.55,10,i%2?'#c88045':'#de9959');
    box(x-1.6,y+1,1,8,'#ffe7a676');
    for(const v of [-1,10]){
      box(x-2,y+v,4,1.6,'#a33135');
      if(i%3===0){
        box(x-1,y+v-4,2,6,'#76293a');box(x-1.6,y+v-4,3.2,1.4,'#ffdd7d');
      }
    }
  }
  c.restore();
}

export function koi(c:C,x:number,y:number,angle:number,phase:number,white:boolean){
  c.save();c.translate(x,y);c.rotate(angle);
  const {oval}=tools(c);
  oval(0,1,4,1.7,'#123b5259');
  silhouette(c,'M-2 0Q0 -3 3 -1Q5 0 3 1Q0 3 -2 0Z',white?'#fff5ce':'#ff9952');
  oval(1,-.4,1.1,1,'#e75139');oval(2.7,-.5,.3,.3,'#222436');
  c.rotate(.45*Math.sin(phase));
  silhouette(c,'M-1 0L-4 -1.6L-3 0L-4 1.6Z','#ffe5bb');
  c.restore();
}

export function stall(c:C,x:number,y:number,index:number){
  const {box,oval}=tools(c);
  const fish=y===686;
  const dye=['#9d3841','#166b69','#bd6835','#414377','#803259','#347557'][index];
  c.save();c.translate(x,y);
  box(-15,-18,32,22,'#30203955');
  box(-15,-19,30,20,'#392937');
  for(const d of [-14,12]){
    box(d,-17,2,17,'#b0603f');box(d,-16,.6,15,'#ffca73');
  }
  for(let j=-12;j<12;j+=4)box(j,-13,3.5,8,'#68404a');
  box(-15,-6,30,6,'#793e34');box(-15,-6,30,1,'#f4c27a');
  for(let j=-1;j<=1;j++){
    const a=j*9;
    box(a-4,-4,8,3,dye);box(a-3,-3,6,.6,'#ffbd77');
    if(fish){
      box(a-4,-9,8,3,'#a6d9db');
      c.save();c.translate(a,-8);c.rotate(-.27);
      silhouette(c,'M-2 0L-4 -2V2ZM-2 0Q1 -3 3 0Q1 3 -2 0Z',index%2?'#ff9b72':'#5295ae','#264258');
      oval(1.7,-.2,.4,.4,'#20233e');c.restore();
    }else{
      const tone=['#f76345','#fcc84b','#83bd54'][(index+j+1)%3];
      for(const d of [-2,0,2]){
        oval(a+d,d?-7:-9,1.8,1.8,tone);oval(a+d-.5,d?-7.7:-9.7,.6,.5,'#fff6b8');
      }
    }
  }
  if(index%2) crown(c,-17,-30,34,15,dye,'#ffcf88');
  else gable(c,-17,-31,34,16,dye,'#37354f','#d89a57','#ffedb9');
  for(let i=0;i<6;i++)box(-16+i*5.33,-16,5.4,4,i%2?dye:'#fff2d6');
  c.scale(.64,.64);enamel(c,fish?'coast':'grove',0,-32);
  c.restore();
  return dye;
}

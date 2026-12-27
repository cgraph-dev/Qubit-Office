import { pond } from './koiCrossing';
import { windowFrame } from './windowFrame';
import { tools } from '../../world/render/drawingTools';
import { bed } from '../../art/town/horticulture';
import { silhouette } from '../../art/town/silhouette';

type C=CanvasRenderingContext2D;

// Street-facing counter with a folded canvas awning and a cup sign.
export function coffeeStand(c:C,x:number,y:number){
  const {box,oval,stroke}=tools(c);
  c.save();
  c.translate(x,y);
  box(-34,-20,68,24,'#382b37');
  box(-32,-18,64,17,'#614139');
  // The fabric ends at -14 and the counter begins at -7. Fit the
  // cabinets between them, leaving both end posts free for the lamps.
  for(const u of [-30,-14.5,1,16.5]){
    windowFrame(c,'shop',u,-14,13.5,7,(left,top,w,h)=>{
      box(left,top,w,h,'#396281');
      box(left,top,w,1,'#a8def4');
      for(let i=0;i<3;i++){
        const x=left+(i+.5)*w/3;
        box(x-1.3,top+h-3,2.6,3,i===1?'#70b3a5':'#ffd78b');
        box(x-1.3,top+h-3,2.6,.65,'#fdf2d9');
      }
    });
  }
  box(-34,-6,68,9,'#402639');
  for(let i=-32;i<32;i+=4)box(i,-5,3.5,7,'#aa563c');
  box(-35,-7,70,2,'#f5bd75');
  for(const u of [-31,25]){box(u,-6,6,8,"#663934");box(u+1,-6,1,7,"#da915b");}
  box(-9,-5,18,7,"#412d35");box(-8,-4,16,5,"#196363");
  for(const u of [-5,0,5]) oval(u,-1.5,1,1,"#ffcf78");
  box(-36,-25,72,10,'#482942');
  for(let i=0;i<12;i++){
    box(-36+i*6,-24,6,7,i%2?'#ffebc1':'#c44544');
    box(-36+i*6,-17,6,3,i%2?'#e7b784':'#912745');
  }
  box(-36,-25,72,1,'#ffd18c');
  for(const u of [-34,31]){
    box(u,-14,3,7,'#251d36');
    box(u+.5,-13,2,4,'#ffb656');
    box(u+1,-13,1,3,'#fffada');
  }
  oval(0,-22,10,9,'#38283b');oval(0,-22,9,8,'#ffc16b');oval(0,-22,8,7,'#66323a');
  stroke('M3 -23 Q9 -23 3 -20',1.3,'#fff2d6');
  box(-4,-24,8,5,'#fff2d6');box(-3,-19,6,1,'#ffb065');box(-5,-17,10,.7,'#ffefcc');
  c.restore();
}

export function patioTable(c:C,x:number,y:number){
  const {box,oval}=tools(c);
  oval(x,y+5,16,5,'#40233944');
  for(const dx of [-13,13]){
    box(x+dx-4,y-4,8,10,'#4b3540');
    box(x+dx-3,y-3,6,7,'#297679');
    box(x+dx-3,y-3,6,1,'#8bd2ba');
    box(x+dx-2,y+5,1,3,'#653a31');
    box(x+dx+2,y+5,1,3,'#653a31');
  }
  oval(x,y+2,9,7,'#54303b');oval(x,y,9,7,'#b67748');oval(x,y,8,6,'#ffe0a2');
  for(const u of [-4,4]){
    oval(x+u,y,2.4,1.8,'#bb8364');oval(x+u,y-.6,2.3,1.7,'#fffbe6');
    oval(x+u,y-1,1.4,1,'#703931');
  }
}

export function koiBridge(c:C){
  const {box,oval}=tools(c);
  const {x,y,rx,ry,landing,rail}=pond;
  c.save();c.translate(x,y);
  oval(1,2,rx+1,ry+1,'#36284355');
  for(const [inset,tone] of [[0,'#443440'],[.7,'#b67b50'],[2,'#ffe7b0'],[4,'#655562'],[5,'#183b55']] as const)
    oval(0,0,rx-inset,ry-inset,tone);
  for(let i=0;i<64;i++){
    const a=i*Math.PI/32;
    c.beginPath();c.ellipse(0,0,rx-2.6,ry-2.6,0,a,a+.089);
    c.strokeStyle=['#eac490','#d89b6d','#f6d5aa','#fff2c3'][i%4];
    c.lineWidth=2.7;c.stroke();
  }
  const water=c.createLinearGradient(0,-ry,0,ry);
  water.addColorStop(0,'#0f3958');water.addColorStop(.29,'#237a89');
  water.addColorStop(.57,'#105271');water.addColorStop(.85,'#2ca6a5');water.addColorStop(1,'#83dac5');
  c.fillStyle=water;c.beginPath();c.ellipse(0,1,rx-6,ry-7,0,0,2*Math.PI);c.fill();
  for(const d of [-1,1]){
    for(const side of [-1,1]){
      const u=side*48,v=d*16;
      for(let j=0;j<6;j++){
        const a=u+Math.cos(j*2.4)*6,b=v+Math.sin(j*2.4)*3;
        oval(a,b+1,3.8,2,'#12394788');
        oval(a,b,3.4,1.9,'#285d4f');oval(a,b-.5,3,1.6,j%2?'#6da750':'#92c35f');
        if(j===2||j===4){
          for(let k=-1;k<=1;k++)oval(a+k,b-1.6-Math.cos(k),.92,1.25,k?'#ff8b98':'#ffe6c0');
          oval(a,b-1.5,.65,.5,'#ffcb51');
        }
      }
      bed(c,side*61-8,d*25+4,16,side===d?2:1);
    }
  }
  box(-landing,-rail,landing*2,rail*2+5,'#1b243759');
  box(-landing,-rail,landing*2,rail*2+2,'#542c30');
  for(let i=-19;i<19;i++){
    const u=i*4;
    box(u,-rail,3.75,rail*2,['#dca465','#cd8653','#e2af6c','#ce9256'][i&3]);
    box(u+.25,-rail,.45,rail*2,'#fff0ad88');
    box(u+1.9,-6+(i&3),.4,7,'#76393444');
    for(const v of [-7,6])box(u+1.4,v,.8,.8,'#673834');
  }
  c.restore();
}

// Front rail has its own depth, so pedestrians pass behind its balusters.
export function koiRail(c:C,v:number){
  const {box}=tools(c);
  const {landing}=pond;
  box(-landing,v-1,landing*2,2,'#612938');
  for(let u=-72;u<=72;u+=4){
    box(u-.55,v-5,1.1,5,'#7d2934');
    box(u-.5,v-5,.4,4,'#ff9456');
  }
  box(-landing,v-6,landing*2,2.4,'#67233b');
  box(-landing,v-5.8,landing*2,1.2,'#e5503d');
  box(-landing,v-6,landing*2,.5,'#ffbd67');
  for(let u=-72;u<=72;u+=24){
    box(u-1.65,v-8,3.3,9,'#49263b');box(u-1,v-7,1.75,7,'#ac3930');
    box(u-2,v-8,4,1.4,'#ffd16a');box(u-2,v-1,4,1,'#ed9354');
    if(Math.abs(u)===72){
      box(u-2,v-13,4,5,'#2b2940');box(u-1.4,v-12,2.8,3.5,'#ffdf84');
      box(u-2.5,v-13,5,1,'#1c344b');box(u-1,v-14,2,1,'#b46c3d');
    }
  }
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

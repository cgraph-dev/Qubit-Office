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

import type { CarPark } from './parkingPlan';
import { asphalt,sidewalkStone } from './streetMaterials';
import { streetProp } from './streetProps';
import { roadVehicle } from './vehicles';

type C=CanvasRenderingContext2D;
export function paintParking(c:C,lot:CarPark){
  const {left,right,road,side,count,back,route}=lot;
  const m=c.getTransform();
  if((right+48)*m.a+m.e<0||(left-48)*m.a+m.e>c.canvas.width||
    (Math.max(road,back)+12)*m.d+m.f<0||(Math.min(road,back)-18)*m.d+m.f>c.canvas.height)return;
  c.save();
  const paving=sidewalkStone(c), tar=asphalt(c);
  const walk=new Path2D();
  walk.moveTo(route[0],route[1]);
  for(let i=2;i<route.length;i+=2)walk.lineTo(route[i],route[i+1]);
  c.lineCap=c.lineJoin='round';
  if(road===-480){c.strokeStyle='#756656';c.lineWidth=13;c.stroke(walk);}
  c.strokeStyle=paving;c.lineWidth=11;c.stroke(walk);
  const end=Math.abs(back-road)-7, aisle=end-34, lip=aisle-22;
  const box=(x:number,d:number,w:number,h:number,color:string|CanvasPattern)=>{
    c.fillStyle=color;c.fillRect(x,road+side*d,w,side*h);
  };
  box(left-2,lip-2,right-left+4,end-lip+3,'#635b58');
  box(left-1,lip-1,right-left+2,end-lip+1,'#eed6a9');
  box(left,lip,right-left,end-lip,tar);
  for(const x of [left+11,right-11]){
    box(x-11,10,22,lip-8,tar);
    for(const edge of [x-11,x+10])box(edge,14,1,lip-14,'#f1dfba');
    for(let i=-8;i<=8;i+=4)box(x+i-1,18,2,7,'#fff0ce');
  }
  for(let i=0;i<=count;i++)box(left+i*20-.5,aisle,1,33,'#f8e7c7');
  for(let i=0;i<count;i++){
    const x=left+10+i*20;
    box(x-6,end-3,12,2,'#262738');
    box(x-6,end-4,12,1.6,'#efb756');
    const seed=left/4+side*11+Math.abs(road);
    if((i*3+seed)%7<2)continue;
    c.save();c.translate(x,road+side*(aisle+16));
    roadVehicle(c,[1,3,7,2,4,0][(i+seed)%6],side*Math.PI/2,0,false,true);
    c.restore();
  }
  // Low planted refuge between driveways, behind the public sidewalk.
  if(lip>30){
    box(left+25,27,right-left-50,lip-29,'#668546');
    for(let x=left+31;x<right-26;x+=12){
      const s=streetProp(x%3?'bush':'flowers',x,road,x);
      c.drawImage(s.canvas,x-s.ax*.53,road+side*30+2-s.ay*.53,s.width*.53,s.height*.53);
    }
  }
  // Enamel parking sign on the end kerb, drawn upright on either bank.
  // South-facing signs would project back over the traffic lanes from
  // the entrance. Use the grass verge opposite the return walk instead.
  const verge=route[0]>right?right+7:left-7;
  const x=side>0?verge:left+26,y=road+side*(side>0?48:lip-2);
  if(road!==-480){
    for(const offset of [38,52,66]){
      if(side>0 && offset<52)continue;
      const s=streetProp(offset===52?'flowers':'bush',verge,road,offset);
      c.drawImage(s.canvas,verge-s.ax*.49,road+side*offset-s.ay*.49,s.width*.49,s.height*.49);
    }
  }
  c.fillStyle='#252b44';c.fillRect(x-1,y-12,2,12);c.fillRect(x-5,y-19,10,11);
  c.fillStyle='#2875ab';c.fillRect(x-4,y-18,8,9);
  c.fillStyle='#fff4d7';c.fillRect(x-2,y-17,1.5,7);
  for(const dy of [-17,-14])c.fillRect(x-1,y+dy,3,1.3);
  c.fillRect(x+1,y-17,1.4,4);
  c.restore();
}

import { parkingSection,venueCurb,venueParking,exitBay,terminalBay,avenueBay,pickupStops,pickupLights } from './parkingPlan';
import { northPassage,terminalHead,terminalRows,avenueRows,terminalParkingWalk,avenueParkingWalk } from './parkingPlan';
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
  // The final leg along the access street already has stone paving.
  // Join the long edge to the street with a flush landing below.
  const arm=road===-348;
  const length=arm?route.length-4:route.length;
  for(let i=2;i<length;i+=2)walk.lineTo(route[i],route[i+1]);
  c.lineCap=c.lineJoin='round';
  if(road===-480){c.strokeStyle='#756656';c.lineWidth=13;c.stroke(walk);}
  c.strokeStyle=paving;c.lineWidth=11;c.stroke(walk);
  const {end,stalls:aisle,lip,centre}=parkingSection(lot);
  const stadium=road===-648||road===-348;
  const box=(x:number,d:number,w:number,h:number,color:string|CanvasPattern)=>{
    c.fillStyle=color;c.fillRect(x,road+side*d,w,side*h);
  };
  if(arm){
    const landing=route[2];
    box(landing-8,23,16,end-16,paving);
  }
  box(left-2,lip-2,right-left+4,end-lip+3,'#635b58');
  box(left-1,lip-1,right-left+2,end-lip+1,'#eed6a9');
  box(left,lip,right-left,end-lip,tar);
  if(stadium){
    box(left+22,16,right-left-44,10,paving);
    // Opposite rows circulate in opposite directions. Register paint to
    // the same aisle and exit as the reversing vehicles.
    const mid=(left+right)/2;
    box(mid-6,centre-1,12,2,'#fff2cb');
    for(let d=0;d<4;d++)box(mid-side*(6-d),centre-1-d,1,2+2*d,'#fff2cb');
  }
  if(road===272){
    box(left+22,16,right-left-44,lip-2-16,paving);
    for(const x of [left+23,right-27]){
      box(x,17,4,4,'#c28745');
      for(const d of [1,3])box(x+d,18,1,2,'#fff0ad');
    }
    // A single westbound aisle, with vehicles reversing into the row.
    const mid=(left+right)/2;
    box(mid-5,30,11,1.4,'#fff2cb');
    for(let d=0;d<4;d++)box(mid-6+d,30-d,1.2,1.4+2*d,'#fff2cb');
  }
  for(const x of [left+11,right-11]){
    box(x-11,10,22,lip-8,tar);
    for(const edge of [x-11,x+10])box(edge,14,1,lip-14,'#f1dfba');
    for(let i=-8;i<=8;i+=4)box(x+i-1,road===272?16:18,2,7,'#fff0ce');
  }
  if(road===272)box(exitBay(lot)-9,24,18,1.25,'#fff2cb');
  if(stadium)box(exitBay(lot)-9,27,18,1.5,'#fff2cb');
  for(let i=0;i<=count;i++)box(left+i*20-.5,aisle,1,33,'#f8e7c7');
  for(let i=0;i<count;i++){
    const x=left+10+i*20;
    box(x-6,end-3,12,2,'#262738');
    box(x-6,end-4,12,1.6,'#efb756');
    if(x===exitBay(lot))continue;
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
  const x=stadium||side>0?verge:left+26;
  const y=road+side*(stadium?(side>0?56:40):side>0?48:lip-2);
  if(road!==-480){
    for(const offset of [38,52,66]){
      if((stadium||side>0) && offset<66)continue;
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

// Union the apron, aisles and driveways before stroking the kerb. Each
// entrance is reopened only to the asphalt edge of the adjoining street.
function apron(c:C,rects:number[][]){
  const surface=new Path2D();
  for(const [x,y,w,h] of rects)surface.roundRect(x,y,w,h,6);
  c.lineJoin='round';
  c.strokeStyle='#514859';c.lineWidth=6;c.stroke(surface);
  c.strokeStyle='#f8e3b8';c.lineWidth=4;c.stroke(surface);
  c.fillStyle=asphalt(c);c.fill(surface);
}
function row(c:C,{x,y,n,side}:{x:number;y:number;n:number;side:number}){
  for(let i=0;i<=n;i++){
    const u=x+i*20;
    c.fillStyle='#ffedcd';c.fillRect(u-.55,y,1.1,side*33);
    if(i===n)continue;
    c.fillStyle='#28283a';c.fillRect(u+4,y+2*side,12,2*side);
    c.fillStyle='#ffbe56';c.fillRect(u+4,y+3*side,12,1.5*side);
    if([terminalBay,avenueBay].some(b=>b.x===u+10&&b.y===y+side*18))continue;
    const seed=Math.abs(x+y)+i*3;
    if(seed%7<2)continue;
    c.save();c.translate(u+10,y+side*18);
    roadVehicle(c,[0,1,2,3,4,7][(seed+i*2)%6],-side*Math.PI/2,0,false,true);
    c.restore();
  }
}
function plant(c:C,x:number,y:number){
  const sprite=streetProp(y%4?'bush':'flowers',x,y,x+y);
  const k=.48;
  c.drawImage(sprite.canvas,x-sprite.ax*k,y-sprite.ay*k,sprite.width*k,sprite.height*k);
}
function marker(c:C,x:number,y:number){
  c.fillStyle='#28273b';c.fillRect(x-1,y-14,2,14);
  c.fillRect(x-6,y-23,12,13);c.fillStyle='#296697';c.fillRect(x-5,y-22,10,11);
  c.fillStyle='#fff4d7';c.fillRect(x-2,y-21,1.5,9);
  for(const dy of [-21,-17])c.fillRect(x-1,y+dy,4,1.4);
  c.fillRect(x+2,y-21,1.4,5);
}
function path(c:C,line:number[]){
  c.strokeStyle=sidewalkStone(c);c.lineWidth=12;c.lineJoin=c.lineCap='round';
  c.beginPath();c.moveTo(line[0],line[1]);
  for(let i=2;i<line.length;i+=2)c.lineTo(line[i],line[i+1]);
  c.stroke();
}
// Amber pickup edge and white directional chevrons
// keep the stopping area visible without obstructing the lane.
function pickup(c:C,index:number){
  const {x,y,vertical}=pickupStops[index];
  c.save();
  c.translate(x,y);
  if(vertical)c.rotate(Math.PI/2);
  c.fillStyle='#ffbe56';c.fillRect(-18,vertical?-11.5:10,36,1.5);
  c.strokeStyle='#fff2cf';c.lineWidth=1.5;
  for(const u of [-21,21]){
    c.beginPath();c.moveTo(u+2,-3);c.lineTo(u-2,0);c.lineTo(u+2,3);c.stroke();
  }
  c.restore();
  for(const light of pickupLights){
    if(light.vertical!==vertical)continue;
    c.fillStyle='#283948';
    c.fillRect(light.x-2,light.y-1.6,4,3.2);
    c.fillStyle='#fff4c7';
    c.fillRect(light.x-1.4,light.y-1,2.8,1.8);
  }
}
export function airportParking(c:C){
  c.save();
  // A square joint meets the existing sidewalk without covering its kerb.
  const [axis,top,,bottom]=northPassage;
  c.fillStyle=sidewalkStone(c);c.fillRect(axis-6,top,12,bottom-top);
  path(c,terminalParkingWalk);
  apron(c,[terminalHead,[2708,-714,96,180],[2632,-697,134,24],[2632,-596,134,24],[2640,-697,24,125]]);
  for(const y of [-685,-584]){
    for(const d of [-1,1]){
      c.fillStyle='#514859';c.fillRect(2620,y+d*12,18,d*3);
      c.fillStyle='#f8e3b8';c.fillRect(2620,y+d*12,18,d*2);
    }
    c.fillStyle=asphalt(c);c.fillRect(2619,y-12,26,24);
    c.fillStyle='#fff4d7';
    for(let d=-9;d<=9;d+=3)c.fillRect(2678,y+d,12,1.6);
    for(const x of [2626,2635,2667,2696])c.fillRect(x,y,5,1);
    // Opposing hold lines stay outside the full pedestrian stripe field.
    c.fillRect(2674,y+1,1.5,10);c.fillRect(2693,y-11,1.5,10);
    const d=y===-685?1:-1;
    c.fillRect(2732,y-1,12,2);
    for(let i=0;i<4;i++)c.fillRect(2738+d*(6-i),y-1-i,1,2+2*i);
  }
  for(const bay of terminalRows)row(c,bay);
  for(let x=2828;x<2912;x+=12){
    c.fillStyle='#ffde89';c.fillRect(x,-686,6,1);
  }
  pickup(c,0);
  c.fillStyle=sidewalkStone(c);c.fillRect(2666,-664,13,57);
  marker(c,2652,-700);marker(c,2652,-547);
  for(const y of [-634,-614,-594,-574,-554])plant(c,2813,y);
  for(const y of [-660,-640,-620])plant(c,2700,y);
  c.restore();
}
export function cityParking(c:C){
  venueSpaces(c);
  c.save();
  path(c,avenueParkingWalk);
  apron(c,[[1246,21,104,59],[1254,66,28,84],[1260,93,89,22],[1327,62,22,53]]);
  c.fillStyle=asphalt(c);c.fillRect(1254,140,28,15);
  for(const bay of avenueRows)row(c,bay);
  c.fillStyle='#fff0c8';
  for(let x=1256;x<1282;x+=3)c.fillRect(x,122,1.5,12);
  for(let y=88;y<119;y+=10)c.fillRect(1267,y,1,6);
  pickup(c,1);
  marker(c,1248,114);
  for(const x of [1294,1306,1318])plant(c,x,90);
  c.fillStyle=sidewalkStone(c);c.fillRect(1284,118,64,6);
  c.restore();
}

function venueSpaces(c:C){
  const {edge,outer}=venueCurb;
  c.save();
  for(const {top,bottom,stalls} of venueParking){
    c.fillStyle='#ffefcb';
    for(let y=top+6;y<bottom-5;y+=8)c.fillRect(edge,y,1,4);
    for(const {x,y,model} of stalls){
      for(const side of [-1,1]){
        c.fillStyle='#fff0d4';
        c.fillRect(edge+1,y+side*16-.5,outer-edge-4,1);
        c.fillStyle='#ffbe56';
        c.fillRect(outer-3,y+side*13-2,1.5,4);
      }
      if(model<0)continue;
      c.save();
      c.translate(x,y);
      roadVehicle(c,model,-Math.PI/2,0,false,true);
      c.restore();
    }
    marker(c,edge+8,bottom<venueCurb.north?venueCurb.north+32:bottom+24);
    for(const x of [edge+6,edge+13])plant(c,x,top-3);
  }
  c.restore();
}

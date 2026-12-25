import {cutPane} from './windows';

// A bay's return occupies the last part of its surveyed width. Only the
// exposed storeys above the neighbouring setback have a visible side wall.
export function returnWall(c:CanvasRenderingContext2D, edge:number, top:number, bottom:number,
  width:number, depth:number, trim:string, floor:number) {
  if(bottom<=top || width<=0)return;
  c.save();
  c.translate(edge,top);
  c.transform(1,-depth/width,0,1,0,0);
  const height=bottom-top;
  c.fillStyle='#192439';
  c.fillRect(0,0,width,height);
  c.fillStyle='#344566';
  c.fillRect(.6,1,width-1.3,height-1);
  const rows=Math.floor(height/floor);
  for(let i=0;i<rows;i++){
    const y=i*floor;
    c.fillStyle='#172941';
    c.fillRect(.5,y+2,width-1,floor-4);
    for(let j=1;j<width-1.5;j+=2.6){
      c.fillStyle=(i+Math.floor(j))%7===2?'#e1a66b':'#42688a';
      c.fillRect(j,y+2.5,1.7,floor-6);
      c.fillStyle='#9dd8ea66';
      c.fillRect(j,y+2.5,1.7,1);
    }
    c.fillStyle=trim;
    c.fillRect(0,y,width,.65);
  }
  c.restore();
}

// The western arcade backs onto the tunnel connector. Its roof lights sit
// inside the curb envelope even with no pedestrian or vehicle selected.
export function courtyard(c:CanvasRenderingContext2D,id:string,w:number,tiers:readonly [number,number,number,number][]){
  const bank=id==='bank';
  const ink='#19223a',stone=bank?'#deb988':'#b0644c',rim='#ffdc95';
  const line=(x:number,y:number,d:number,h:number,tint:string)=>{
    c.fillStyle=tint;
    c.fillRect(x,y,d,h);
  };
  // Shared party wall behind the two street fronts. The seam is recessed
  // from both public steps, clear of the north/south path around the square.
  const start=bank?-5:0, end=bank?w:w+5;
  line(start,0,end-start,15,ink);
  line(start,1,end-start,12,'#325568');
  line(start,3,end-start,1,rim);
  for(const [a,b,height,bays] of tiers){
    const x=w*a/100, d=w*(b-a)/100, top=-height;
    // Folded standing-seam copper roof with raised dormers.
    line(x,top,d,18-top,ink);
    for(let i=1;i<6;i++){
      line(x+.7,top+i,d-1.4,1.1,['',rim,'#548687','#35666d','#2b5261','#183e53'][i]);
    }
    for(let j=2;j<d-1;j+=4)line(x+j,top+2,.65,3,'#9cc1af');
    const pitch=(d-2)/bays;
    for(let j=0;j<bays;j++){
      const u=x+1+j*pitch;
      line(u,top+6,pitch-.5,10-top,stone);
      line(u,top+6,pitch-.5,1,rim);
      line(u+.6,top+7,pitch-1.3,9-top,ink);
      cutPane(c,u+1.4,top+8,pitch-3,6-top,(j+a)%3===0,true);
      line(u+1,top+10,pitch-2,.6,ink);
      line(u+pitch/2,top+8,.7,6-top,ink);
    }
    line(x,6,d,2,ink);
    line(x,6,d,.7,rim);
  }
  // Turn the colonnade into the narrow joint between the two addresses.
  const edge=bank?-5:w-4;
  line(edge,5,9,29,ink);
  line(edge+1,6,7,27,'#36415b');
  for(let i=0;i<2;i++){
    line(edge+1,8+i*12,7,1,rim);
    line(edge+2,10+i*12,5,7,'#6fa4b2');
    line(edge+4,10+i*12,1,7,ink);
  }
}

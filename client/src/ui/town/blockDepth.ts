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
  const start=bank?-2:0, end=bank?w:w+1;
  line(start,0,end-start,15,ink);
  line(start,1,end-start,12,'#325568');
  line(start,3,end-start,1,rim);
  for(const [a,b,height,bays] of tiers){
    const x=w*a/100, d=w*(b-a)/100, top=-height;
    const depth=Math.min(d*.24,6);
    const face=d-depth;
    const lip=top+(bank?5:7);
    line(x,lip,face,17-lip,ink);
    returnWall(c,x+face,lip,17,depth,lip-top,stone,10);
    // Stepped limestone coping on the bank, standing-seam copper on
    // the cafe. Both slope back to the same party wall.
    for(let i=0;i<lip-top;i++){
      const left=x+depth*(1-i/(lip-top));
      line(left,top+i,face,1.3,ink);
      line(left+.8,top+i+.6,face-1.6,1,i===0?rim:bank?'#7894ad':'#286372');
      if(!bank)for(let k=3;k<face-1;k+=3)line(left+k,top+i,.55,1.5,'#87d2ca');
    }
    const floors=bank ? 1 : 2;
    const row=(16-lip)/floors, pitch=(face-2)/bays;
    for(let i=0;i<floors;i++){
      const v=lip+i*row;
      line(x,v,face,1.7,stone);
      line(x,v,face,.6,rim);
      for(let j=0;j<bays;j++){
        const u=x+1+j*pitch;
        line(u,v+1,pitch-.45,row-1,ink);
        cutPane(c,u+.8,v+2,pitch-1.6,row-3,(i+j+a)%3===0,true);
        line(u+.8,v+2,pitch-1.6,.7,'#c7ffff');
        line(u+.8,v+row*.48,pitch-1.6,.5,'#284669');
        line(u,v+1,.75,row-1,bank?'#f6dfaa':'#be7449');
      }
    }
  }
  // Turn the colonnade into the narrow joint between the two addresses.
  const edge=bank?-2:w-8;
  line(edge,5,9,29,ink);
  line(edge+1,6,7,27,'#36415b');
  for(let i=0;i<2;i++){
    line(edge+1,8+i*12,7,1,rim);
    line(edge+2,10+i*12,5,7,'#6fa4b2');
    line(edge+4,10+i*12,1,7,ink);
  }
}

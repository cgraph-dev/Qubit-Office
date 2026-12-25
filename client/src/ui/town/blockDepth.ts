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

// Retain the original shop and bank entrances as podiums. A narrow
// banking hall rises in two setbacks and the café wraps a brick loft.
export function courtyard(c:CanvasRenderingContext2D,id:string,w:number,tiers:readonly [number,number,number,number][]){
  const bank=id==='bank';
  const line=(x:number,y:number,d:number,h:number,tint:string)=>{
    c.fillStyle=tint;
    c.fillRect(x,y,d,h);
  };
  const ink='#18233e',frame=bank?'#d7e5df':'#cc7660',rim=bank?'#ffcf84':'#ffdfaa';
  for(const [a,b,height,bays] of tiers){
    const x=w*a/100, d=w*(b-a)/100, side=Math.min(8,d*.24);
    const top=5-height, front=d-side;
    line(x+front,7,side,10,ink);
    returnWall(c,x+front,top,13,side,5,frame,12);
    for(let i=0;i<6;i++){
      const left=x+side*(5-i)/5;
      line(left,top-5+i,front,1.1,ink);
      line(left+1,top-5+i,front-2,1.1,i===0?rim:'#677994');
    }
    line(x,top,front,17-top,ink);
    const pitch=(front-3)/bays;
    for(let v=top+3;v<6;v+=12){
      line(x+.5,v-2,front-1,1.2,frame);
      for(let j=0;j<bays;j++){
        const u=x+1.5+j*pitch;
        cutPane(c,u,v,pitch-1,9,(j*5+v+height*7+1100)%11<2,true);
        line(u,v,pitch-1,.8,'#c6fbff98');
        line(u,v+3,pitch-1,.5,ink);
        line(u-1,v-1,1,12,frame);
        if(bank && j===0)line(u,v,pitch-1,9,'#37618255');
        if(!bank)line(u,v+8,pitch-1,1,rim);
      }
    }
    if(bank && a===30){
      for(const u of [x,x+front-2,x+front/2-1]){
        line(u,top-3,2,12-top,frame);
        line(u,top-3,.6,12-top,'#fff6de');
      }
      for(let i=0;i<3;i++){
        line(x+4+i*3,top-3-i*3,front-8-i*6,3,ink);
        line(x+4+i*3,top-3-i*3,front-8-i*6,1,rim);
      }
    }else{
      line(x+2,top-4,front-3,3,ink);
      line(x+3,top-4,front-5,1,rim);
    }
  }
}

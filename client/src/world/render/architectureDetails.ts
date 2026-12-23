import { finishes, type Finish } from '../layout/roomStyle';

type C = CanvasRenderingContext2D;
const ink = '#20192f';
export function pixelBox(c:C,x:number,y:number,w:number,h:number,fill:string){
  c.fillStyle=fill;c.fillRect(Math.round(x),Math.round(y),w,h);
}

const box = pixelBox;

// Keep interior coordinates integral, including when projected onto a smaller outside step.
export function wovenRunner(c:C,style:Finish,x:number,y:number,width:number,height:number) {
  const [base,trim,gold]=finishes[style];
  box(c,x-2,y-2,width+4,height+5,ink+'68');
  box(c,x,y,width,height,base);
  box(c,x+2,y+2,width-4,height-4,gold);
  box(c,x+3,y+3,width-6,height-6,trim);
  box(c,x+5,y+5,width-10,height-10,base+'a0');
  for(let u=x+8;u<x+width-6;u+=8){
    box(c,u,y+5,3,2,gold+'c0');box(c,u,y+height-7,3,2,gold+'c0');
    for(let v=y+12;v<y+height-10;v+=8){
      box(c,u,v,3,1,gold+'2b');box(c,u+1,v-1,1,3,gold+'33');
    }
  }
  const mid=x+width/2;
  for(let j=-17;j<=17;j++){
    const span=style==='studio'||style==='transit'?Math.min(31,2*(22-Math.abs(j))):2*(17-Math.abs(j));
    box(c,mid-span,y+height/2+j,span*2+1,1,Math.abs(j)%4===0?trim:base);
    box(c,mid-span,y+height/2+j,2,1,gold);
    box(c,mid+span,y+height/2+j,2,1,gold);
  }
}

export function pendant(c:C,style:Finish,x:number,length:number,occupied:boolean) {
  const [base,trim,brass]=finishes[style];
  box(c,x,0,2,length,ink);box(c,x-3,length,8,2,ink);
  box(c,x-5,length+2,12,11,base);box(c,x-4,length+3,10,9,brass);
  box(c,x-2,length+3,6,9,occupied?'#fffae2':trim);box(c,x-4,length+13,10,2,ink);
}

// The same stepped reflection and brass mullion, in the local pane's coordinates.
// Fractional offsets keep street reflections moving smoothly under camera zoom.
export function paneDetail(c:C,style:Finish,x:number,y:number,w:number,h:number,drift=0) {
  const [base,,brass]=finishes[style];
  const dx=w/24,dy=h/20;
  c.fillStyle=base;
  c.fillRect(x,y,2*dx,h);
  c.fillStyle=brass;
  c.fillRect(x+2*dx,y,dx,h);
  c.fillStyle='#fffef329';
  for(let i=0;i<9;i++) c.fillRect(x+(6+i+drift)*dx,y+(8-i)*dy,5*dx,dy);
}

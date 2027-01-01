import type {SurfaceLight} from '../../art/town/surfaceLight';

type C=CanvasRenderingContext2D;
const width=288,height=160,frames=24;
const tau=Math.PI*2;

// Repaint only the portions crossing a repeat boundary. Keeping each wave
// on integer scanlines preserves the narrow foam lip at close range.
export function waveTile(g:Pick<C,'fillStyle'|'fillRect'>,frame:number){
  const phase=frame*tau/frames;
  const line=(u:number,v:number,length:number,color:string)=>{
    const x=(Math.round(u)+width)%width,y=(Math.round(v)+height)%height;
    g.fillStyle=color;
    g.fillRect(x,y,length,1);
    if(x+length>width)g.fillRect(0,y,x+length-width,1);
  };
  for(let i=0;i<196;i++){
    const a=phase+i*2.39,b=phase*2+i*5.19;
    const swell=Math.sin(a)*.64+Math.sin(b)*.36;
    const x=i*137%width+Math.cos(a)*3+Math.sin(b)*1.5;
    const y=i*43%height+Math.sin(i*8)*5+swell*2;
    const n=Math.round(4+(i*11%13)+swell*3);
    const crest=x+n*.34;
    line(x-2,y+2,n+2,'#03548520');
    line(crest,y+3,n>>1,'#06456b18');
    line(x,y+1,n,'#139aac34');
    line(x-1,y,Math.ceil(n*.46),'#90f4df44');
    line(crest,y-1,Math.ceil(n*.58),swell>.3?'#98ffee69':'#8de6da39');
    if(swell>.48){
      line(crest+1,y-1,Math.ceil(n*(swell-.47)),'#d2fff9bb');
      line(x+n+2,y,2,'#c7ffff88');
    }
  }
}

export function seaSurface(){
  const patterns: CanvasPattern[]=[];
  return (c:C,t:number,left:number,top:number,w:number,h:number,sun:SurfaceLight,night:number)=>{
    const index=Math.floor(t*10)%frames;
    let pattern=patterns[index];
    if(!pattern){
      const tile=document.createElement('canvas');
      tile.width=width;tile.height=height;
      waveTile(tile.getContext('2d')!,index);
      pattern=patterns[index]=c.createPattern(tile,'repeat')!;
    }
    c.save();
    const scale=c.getTransform().a;
    c.imageSmoothingEnabled=scale<1;
    c.fillStyle=pattern;
    c.globalAlpha*=.76+.24*sun.power;
    c.fillRect(left,top,w,h);
    // Specular glints stay on a world lattice. Move the crest inside its
    // cell instead of jumping all the highlights every animation tick.
    const spacing=scale<.25?384:scale<.6?144:48;
    const opacity=c.globalAlpha;
    const strength=sun.wet?.28:.34+.58*sun.power+.25*night;
    c.fillStyle=night>.45?'#abddff':Math.abs(sun.x)>.4?'#ffe9b5':'#eaffff';
    for(let j=Math.floor(top/spacing)-1;j<=Math.floor((top+h)/spacing)+1;j++){
      for(let i=Math.floor(left/spacing)-1;i<=Math.floor((left+w)/spacing)+1;i++){
        const seed=i*17.73+j*42.13;
        const phase=t*(1.6+.47*Math.cos(seed))+seed;
        const flash=Math.sin(phase);
        if(flash<.08)continue;
        const x=Math.round((i+.5+.42*Math.sin(seed*3))*spacing+4*Math.cos(phase));
        const y=Math.round((j+.5+.38*Math.cos(seed*2))*spacing+Math.sin(phase*2));
        c.globalAlpha=opacity*strength*flash*flash;
        const len=Math.round((6+4*Math.cos(seed*7))*flash);
        c.fillRect(x-len,y,len*2,1);
        c.fillRect(x+len+2,y+1,2,1);
        if(flash>.95)c.fillRect(x,y-1,1,3);
      }
    }
    c.restore();
  };
}

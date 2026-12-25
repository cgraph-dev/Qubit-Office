import { cityScale } from '../../art/town/cityScale';
import { groundPitch } from '../../art/town/projection';
import { ledge } from '../../art/town/roofForms';
import { cutPane } from './windows';

// Recessed upper floors, in the same half-world coordinates as the podium.
// Ground addresses, approach cells and the frontage sort key stay on the podium.
type Section = { floors: number; bays: number; shift: number; span: number; trim: string; wall: string };
const blocks: Record<string, Section> = {
  exchange:  { floors: 2, bays: 6, shift: -.03, span: .78, trim: '#ffd594', wall: '#39628c' },
  brokerage: { floors: 4, bays: 4, shift: .06, span: .73, trim: '#abe4df', wall: '#235975' },
  bank:      { floors: 3, bays: 4, shift: 0, span: .74, trim: '#eac595', wall: '#825941' },
  tech:      { floors: 4, bays: 6, shift: -.04, span: .77, trim: '#8bf1ea', wall: '#276481' },
  arcade:    { floors: 2, bays: 4, shift: .04, span: .74, trim: '#ff9eb2', wall: '#70456a' },
  market:    { floors: 1, bays: 4, shift: -.1, span: .64, trim: '#f6c889', wall: '#a25540' },
  hotel:     { floors: 1, bays: 6, shift: .02, span: .68, trim: '#ffdc9b', wall: '#276661' },
};

export function cityRise(id: string) {
  if (id === 'tower') return 1.5 * cityScale.floor;
  const block = blocks[id];
  return block ? block.floors * cityScale.floor : 0;
}

export function behindUpperFloors(id:string, cx:number, base:number, w:number, h:number, p:{x:number;y:number}) {
  const block = blocks[id];
  const half = w * (block?.span ?? .65);
  const x = 2 * (cx + w * (block?.shift ?? 0));
  const top = 2 * (base - h / groundPitch);
  return Math.abs(x-p.x) <= half+16 && p.y >= top - 2*cityRise(id)/groundPitch - 4 &&
    p.y <= top + (cityScale.standingHeight + 10) / groundPitch;
}

// Draw into the existing elevation cache so glass, room visits and night light
// use the same apertures. Roof decks step back from the public street.
export function upperFloors(c:CanvasRenderingContext2D,id:string,width:number) {
  const block=blocks[id];
  if (!block) return;
  const {floors,bays,shift,span,trim,wall}=block;
  const ink='#20263f', pale='#fff1ce', shade='#283652';
  const pitch=cityScale.floor;
  const rect=(x:number,y:number,w:number,h:number,color:string)=>{
    c.fillStyle=color;
    c.fillRect(x,y,w,h);
  };
  const plane=(color:string,...points:number[])=>{
    c.fillStyle=color;
    c.beginPath();
    for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
    c.closePath();
    c.fill();
  };
  c.save();
  c.translate(width*(.5+shift),-floors*pitch);
  const radius=Math.floor(width*span/2);
  const step = floors>=4 ? 5 : 2;
  for(let row=floors-1;row>=0;row--){
    const r=radius-(row<Math.floor(floors/2)?step:0);
    const y=12+row*pitch;
    const terrace=row===0 || row===Math.floor(floors/2);
    const columns=r<24?4:bays;
    const bay=(2*r-6)/columns;
    rect(-r,y,2*r,pitch+1,ink);
    rect(-r+1,y+1,2*r-2,pitch-1,wall);
    rect(0,y+1,r-1,pitch-1,'#14193e5c');
    for(let i=0;i<columns;i++){
      const u=-r+3+i*bay;
      const warm=(i*5+row*3+bays)%11<3;
      rect(u,y+3,bay-1,pitch-7,ink);
      cutPane(c,u+.8,y+4,bay-2.6,pitch-9,warm,true);
      rect(u+.8,y+4,bay-2.6,1.3,'#c7ffff94');
      rect(u+.8,y+8,bay-2.6,.6,shade);
      rect(u,y+pitch-4,bay-1,.8,trim);
      if(id==='hotel'||id==='market'){
        rect(u-1,y+pitch-8,bay,5,'#1828399c');
        for(let j=0;j<bay-1;j+=2)rect(u+j,y+pitch-8,.6,5,ink);
        rect(u-1,y+pitch-8,bay,.85,trim);
      }
    }
    for(const x of [-r+1,r-3,-1]){
      rect(x,y,2,pitch,trim);
      rect(x,y,.6,pitch,pale);
      rect(x+1.5,y,.5,pitch,'#482b4566');
    }
    plane('#bfefff36',-r+3,y+3,-r+10,y+3,0,y+pitch-4,-7,y+pitch-4);
    if(terrace) ledge(c,-r-1,y-1,2*r+2,4,wall,trim);
    else rect(-r+1,y,2*r-2,1,'#a0c6d9');
  }
  const r=radius-(floors>1?step:0);
  plane(ink,-r-1,12,-r+5,3,r-5,3,r+1,12);
  plane('#84a7bb',-r+1,11,-r+6,4,r-6,4,r-1,11);
  plane('#415777',-r+4,10,-r+7,5,r-7,5,r-4,10);
  if(id==='tech'||id==='market'){
    for(let i=-r+7;i<r-9;i+=5){
      plane(ink,i,10,i+2,1,i+7,1,i+5,10);
      plane('#6ebad0',i+1,9,i+3,2,i+6,2,i+4,9);
      rect(i+3,2,3,1,pale);
    }
  }else{
    const cap=Math.floor(r*.53);
    rect(-cap,0,2*cap,10,ink);
    rect(-cap+1,1,2*cap-2,2,trim);
    rect(-cap+1,4,2*cap-2,5,shade);
    for(let x=-cap+2;x<cap-2;x+=3)rect(x,4,1,4,'#94cada');
    if(id==='exchange'||id==='hotel'){
      rect(-1,-8,2,9,ink);
      rect(-.5,-8,.6,8,pale);
      rect(-1.5,-8,3,2,'#ff7461');
    }
  }
  c.restore();
}

// Exclude projected upper stories from street light spill, not from their own
// window lighting. Use separate clips so overlapping projections never cancel.
export function streetCutout(id:string,cx:number,base:number,w:number,h:number) {
  const block=blocks[id];
  if(!block)return;
  const x = 2*(cx+block.shift*w);
  const half = 2*Math.floor(w*block.span/2);
  const top = 2*(base-(h+cityRise(id))/groundPitch);
  const path = new Path2D();
  path.rect(-10000,-10000,30000,30000);
  const recess = block.floors===1 ? 0 : block.floors>=4 ? 10 : 4;
  const step = top+2*(11+Math.floor(block.floors/2)*cityScale.floor)/groundPitch;
  path.moveTo(x-half,step);
  for(const sign of [-1,1]){
    const edge=x+sign*(half-recess);
    if(sign===-1){
      path.lineTo(edge,step);
      path.lineTo(edge,top+24);
      path.lineTo(edge+10,top+6);
    }else{
      path.lineTo(edge-10,top+6);
      path.lineTo(edge,top+24);
      path.lineTo(edge,step);
    }
  }
  path.lineTo(x+half,step);
  const bottom=top+2*(cityRise(id)+12)/groundPitch;
  path.lineTo(x+half,bottom);
  path.lineTo(x-half,bottom);
  path.closePath();
  return path;
}

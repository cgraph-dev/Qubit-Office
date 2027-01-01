import { groundPitch } from '../../art/town/projection';
import { railLines, trainAt, stationCrossing, stationWarning } from './railSchedule';

export const fairSign = { x:336, y:-70, width:40, height:16, stretch:.8 };

// The train, painted platform and boarding point share one track origin.
// Keep the route badge on the outside of the platform away from the train.
export const platforms = railLines.map(line => line.stops.map(([x,y,site])=>{
  const side=Math.sign(y-line.y);
  const edge=line.y+side*7;
  const top=Math.min(y,edge);
  // A carriage projects above the track. At Metro the station itself
  // occupies the north edge, so use the open east end of that platform.
  const sign={
    x:x+(site==='station'?24:site==='theatre'?-15:-20),
    y:side<0 ? Math.min(y,line.y-24) : top+2,
    width:15,height:8,
  };
  // Include the entire sign footing, including Metro's east extension.
  const deck={left:Math.min(x-21,sign.x-1),right:Math.max(x+21,sign.x+sign.width+1)};
  const foot={x:sign.x+sign.width/2,y:sign.y+sign.height+3};
  return {x,y,side,edge,top,depth:Math.abs(edge-y),deck,foot,sign,code:line.code};
}));

function projected(x:number,y:number,width:number,height:number){
  return {x:x*2,y:y*2*groundPitch,width:width*2,height:height*2*groundPitch};
}

const span=fairSign.width*fairSign.stretch;
export const publicSigns=[
  projected(fairSign.x-span/2,fairSign.y,span,fairSign.height),
  ...platforms.flat().map(({sign:s})=>projected(s.x,s.y,s.width,s.height)),
];

export function drawPlatform(c:CanvasRenderingContext2D,platform:typeof platforms[number][number],boarding:boolean){
  const {x,edge,side,top,depth,sign,deck,foot}=platform;
  const {left,right}=deck;
  const width=right-left;
  const stripe=edge+(side>0?1:-2);
  c.save();
  c.fillStyle='#28354b';
  c.fillRect(left,top,width,depth);
  c.fillStyle='#c6bda8';
  c.fillRect(left+1,top+1,width-2,depth-2);
  // Joint spacing stays continuous through the sign bay. The tactile
  // warning strip follows the rail, independently of the boarding centre.
  for(let u=left+1;u<right-1;u+=8){
    const span=Math.min(8,right-1-u);
    c.fillStyle='#e7dcc4';
    c.fillRect(u,top+1,span,.55);
    c.fillStyle='#928f8b';
    c.fillRect(u+span-.5,top+1,.5,depth-2);
  }
  c.fillStyle='#514940';
  c.fillRect(left+1,stripe-.25,width-2,1.5);
  for(let u=left+1;u<right-1;u+=4){
    c.fillStyle='#ffcb59';
    c.fillRect(u,stripe,Math.min(3.6,right-1-u),1);
  }
  c.fillStyle='#28354b';
  for(const u of [x-5,x+4])c.fillRect(u,stripe+side*1.65,1,1);
  // Mount the enamel panel on the platform, on both sides of the line.
  c.fillStyle='#24345055';
  c.fillRect(foot.x-4,foot.y-.8,8,1.5);
  c.fillStyle='#22263f';
  c.fillRect(foot.x-1,sign.y+sign.height,2,3);
  c.fillRect(foot.x-3,foot.y-1,6,1);
  c.fillStyle='#8fa4af';
  c.fillRect(foot.x-1,sign.y+sign.height,.6,2);
  c.translate(sign.x,sign.y);
  c.fillStyle='#152842';
  c.fillRect(0,0,sign.width,sign.height);
  c.fillStyle='#50718a';
  c.fillRect(1.5,sign.height-.7,sign.width-1.5,.5);
  routeFace(c,platform,boarding);
  c.restore();
}

// Lettering is constant per line. Rasterize on a detached canvas once so
// drawing the badge never resolves the live map's font after a UI update.
const lettering=new Map<string,HTMLCanvasElement>();
function routeLetters(code:string){
  let image=lettering.get(code);
  if(!image){
    image=document.createElement('canvas');
    image.width=90;image.height=48;
    const g=image.getContext('2d')!;
    g.scale(6,6);
    g.fillStyle='#fff2ca';
    g.font='bold 6px monospace';
    g.textAlign='center';
    g.textBaseline='middle';
    g.fillText(code,6.6,4.4);
    lettering.set(code,image);
  }
  return image;
}

function routeFace(c:CanvasRenderingContext2D,{sign,code}:typeof platforms[number][number],boarding:boolean){
  const accent=code==='T1'?'#65dcd0':'#ffb464';
  c.fillStyle=accent;
  c.fillRect(0,0,1.5,sign.height);
  c.fillRect(2,0,sign.width-2,.6);
  c.drawImage(routeLetters(code),0,0,sign.width,sign.height);
  c.fillStyle=boarding?'#8cffb6':'#667b90';
  c.fillRect(11.5,3,2,2);
}

// Restore only the illuminated lettering and trim after the dusk tint.
// Keep weather and aircraft above this pass and avoid a second opaque panel.
export function lightPublicSigns(c:CanvasRenderingContext2D,t:number,night:number){
  if(night<=.01)return;
  c.save();
  c.scale(2,2);
  const {a,d,e,f}=c.getTransform();
  const visible=(x:number,y:number,w:number,h:number)=>
    x*a+e<c.canvas.width && (x+w)*a+e>0 && y*d+f<c.canvas.height && (y+h)*d+f>0;
  c.globalCompositeOperation='screen';
  c.globalAlpha=night*.86;
  for(let i=0;i<platforms.length;i++){
    for(const platform of platforms[i]){
      const {x,y,width,height}=platform.sign;
      if(!visible(x,y,width,height))continue;
      const train=trainAt(i,t);
      c.save();
      c.translate(x,y);
      routeFace(c,platform,train.stopped && train.index+railLines[i].origin===platform.x);
      c.restore();
    }
  }
  c.restore();
}

export function fairLettering(c:CanvasRenderingContext2D,t:number){
  c.textAlign='center';
  c.textBaseline='alphabetic';
  c.font='900 10px sans-serif';
  c.fillStyle='#fff6bd';
  c.fillText('FAIR',0,12,26);
  for(let i=0;i<9;i++){
    c.fillStyle=(Math.floor(t*3)+i)%3?'#ffb548':'#fffad0';
    for(const y of [1,15]){
      c.beginPath();
      c.arc(-16+i*4,y,.65,0,Math.PI*2);
      c.fill();
    }
  }
}

// Rubber infill panels leave the two steel running rails continuous.
export function stationDeck(c:CanvasRenderingContext2D,t:number) {
  const {x,track}=stationCrossing;
  c.save();
  c.translate(x,track);
  c.fillStyle='#21253a';
  c.fillRect(-6,-7,12,14);
  for(const [a,b] of [[-7,-3.3],[-1.7,1.7],[3.3,7]]){
    for(let i=-6;i<6;i+=3){
      c.fillStyle='#878890';
      c.fillRect(i+.25,a,2.7,b-a);
      c.fillStyle='#b9b5b1';
      c.fillRect(i+.25,a,2.7,.45);
    }
  }
  const warning=stationWarning(t);
  for(const side of [-1,1]){
    c.fillStyle='#c2b9a2';
    c.fillRect(-6,side*2.5-.5,12,1);
    c.fillStyle='#ffcb59';
    c.fillRect(-6,side*6.6-.4,12,.8);
    for(const dx of [-8,8]){
      c.fillStyle='#17293c';
      c.fillRect(dx-1.6,side*6-1.4,3.2,2.8);
      c.fillStyle=warning ? (Math.sin(t*7)*dx>0?'#ff5257':'#ffc463') : '#71fcd1';
      c.fillRect(dx-1,side*6-.8,2,1.6);
    }
  }
  c.restore();
}

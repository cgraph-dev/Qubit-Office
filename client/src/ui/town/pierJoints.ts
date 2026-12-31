import { eastQuay, beachShore, marketLink, marinaOpenings, marinaLights, beachPier, boardwalks, farmLanding, lightDeck, lagoonHalfWidth, lagoonPier } from './geography';

// A landing can be partway along the other span (fishing jetty, cargo
// wharf, lighthouse). Count physical spans, not just repeated endpoints.
function spansAt(x:number,y:number) {
  return boardwalks.filter(([a,b,u,v])=>
    x>=Math.min(a,u) && x<=Math.max(a,u) && y>=Math.min(b,v) && y<=Math.max(b,v));
}

export const pierJoints = boardwalks.flatMap(([x,y,u,v])=>[[x,y],[u,v]] as const)
  .filter(([x,y],i,all)=>all.findIndex(([a,b])=>a===x && b===y)===i)
  .flatMap(([x,y])=>{
    const spans=spansAt(x,y);
    if(spans.length<2)return [];
    return [{x,y,west:spansAt(x-1,y).length>0,east:spansAt(x+1,y).length>0,
      north:spansAt(x,y-1).length>0,south:spansAt(x,y+1).length>0}];
  });

export const farmGate={left:farmLanding[0]-8,right:farmLanding[1]+8,through:true};
export const quayMarkers=[
  ...[farmGate.left-1,farmGate.right+1].flatMap(x=>[beachShore+5,beachPier-9].map(y=>({x,y}))),
  ...[-1,1].map(side=>({x:eastQuay.x+side*eastQuay.half,y:eastQuay.lip+3})),
];

// A gravel approach is absent from the timber span graph. Reserve its
// full shoulder, and retain all three walking columns at the wider pier.
export function deckOpening(x:number,y:number){
  if(x===farmLanding[1] && y===beachPier)return farmGate;
  if(x===lagoonPier[0] && y===lagoonPier[1])
    return {left:x-lagoonHalfWidth,right:x+lagoonHalfWidth,through:false};
}

export function clearOfJoint(x:number,y:number) {
  return pierJoints.every(j=>{
    if(Math.abs(j.y-y)>10)return true;
    const opening=deckOpening(j.x,j.y);
    return opening ? x<opening.left-4 || x>opening.right+4 : Math.abs(j.x-x)>10;
  });
}

export function facesDivider(x:number,y:number,side:number){
  return y<=marketLink[1] && ((x===marketLink[0] && side===1) || (x===marketLink[2] && side===-1));
}

function marinaDivider(c:CanvasRenderingContext2D){
  const [west,turn,east]=marketLink;
  const left=west+6,width=east-west-12,top=642;
  const height=turn-6-top;
  c.fillStyle='#402e36';c.fillRect(left,top,width,height);
  c.fillStyle='#b98155';c.fillRect(left+.6,top,width-1.2,height-1);
  c.fillStyle='#ffce86';c.fillRect(left+1,top,.6,height-1);
  c.fillStyle='#453638';c.fillRect(left+1.6,top+1,width-3.2,height-3);
  // Low planting leaves gaps for the paired pennant posts.
  for(let y=top+4,i=0;y<turn-8;y+=3,i++){
    if(marinaLights.some(([x,v])=> (x===west || x===east) && Math.abs(y-v)<4))continue;
    const x=left+width/2+(i%2?.6:-.6);
    c.fillStyle='#193c36';c.fillRect(x-3,y-1,6,4);
    c.fillStyle='#39743e';c.fillRect(x-2.8,y-2,5.6,3);
    c.fillStyle='#93c955';c.fillRect(x-2,y-2,3,1);
    c.fillStyle=i%3?'#ffc168':'#ff829c';c.fillRect(x+.6,y-1.5,1.4,1.5);
    c.fillStyle='#ffefbc';c.fillRect(x-.8,y,1,1);
  }
  c.fillStyle='#ffcc85';c.fillRect(left,turn-7.5,width,1);
}

export function freeMarinaEdge(x:number,y:number,side:number){
  if(x===eastQuay.x && y<=eastQuay.lip+8)return false;
  if(facesDivider(x,y,side))return false;
  if(marinaOpenings.some(g=>x===g.x && side===Math.sign(g.end-x) && Math.abs(y-g.y)<=g.half+3))return false;
  return !marinaLights.some(([u,v])=>x===u && y>=v-14 && y<=v+4);
}

function finishMarinaExit(c:CanvasRenderingContext2D,{x,y,end,half}:typeof marinaOpenings[number]){
  c.save();
  c.translate(x,y);
  c.scale(Math.sign(end-x),1);
  const start=half-1;
  const length=Math.abs(end-x);
  c.fillStyle='#452e30';
  c.fillRect(start,-half,length-start,half*2);
  for(let u=start;u<length;u+=3){
    c.fillStyle='#c38755';c.fillRect(u,-half,Math.min(2.8,length-u),half*2);
    c.fillStyle='#edbb77';c.fillRect(u,-half,.7,half*2);
  }
  for(const d of [-1,1]){
    const v=d*half;
    c.fillStyle='#24283b';c.fillRect(start,v-1,length-start,2);
    c.fillStyle='#e2ac68';c.fillRect(start,v-.7,length-start,.7);
    c.fillStyle='#654031';
    for(let u=start+1;u<length;u+=3)c.fillRect(u,v-d*2,.8,.8);
  }
  c.restore();
}

// The bench used to hang over the end grain of a six-unit half deck.
// Build back to the lighthouse junction, leaving the full eastern throat.
function lighthouseLookout(c:CanvasRenderingContext2D){
  const {left,right,top,bottom}=lightDeck;
  const w=right-left;
  c.fillStyle='#12294572';c.fillRect(left+1,top+2,w,bottom-top+2);
  c.fillStyle='#482f32';c.fillRect(left,top,w,bottom-top+2);
  for(let y=top;y<bottom;y+=3){
    c.fillStyle=y%2?'#b97446':'#ce9157';c.fillRect(left,y,w,2.7);
    c.fillStyle='#ffd390';c.fillRect(left,y,w,.55);
    c.fillStyle='#704437';
    for(const x of [left+2,right-3])c.fillRect(x,y+1,1,1);
  }
  c.save();
  c.translate(left,top);
  const h=bottom-top;
  // Continue the south rail up to the lagoon turn. Keep the north
  // face open at the lighthouse steps and the full east approach clear.
  const run=lagoonPier[0]-lagoonHalfWidth-right;
  c.fillStyle='#372938';c.fillRect(w,h-7,run,2);
  c.fillStyle='#efb579';c.fillRect(w,h-6.75,run,.75);
  for(const u of [w+1,w+run-1]){
    c.fillStyle='#2c2739';c.fillRect(u-1.2,h-8,2.4,3);
    c.fillStyle='#f9cd85';c.fillRect(u-.7,h-7.5,1.4,1);
  }
  for(const [u,v,a,b] of [[w,6,w,0],[w,0,0,0],[0,0,0,h],[0,h,w,h],[w,h,w,h-6]]){
    c.beginPath();c.moveTo(u,v);c.lineTo(a,b);
    c.strokeStyle='#35283a';c.lineWidth=2.4;c.stroke();
    c.strokeStyle='#edac68';c.lineWidth=1;c.stroke();
  }
  for(const x of [0,w/2,w])for(const y of [0,h]){
    c.fillStyle='#252a40';c.fillRect(x-1.6,y-4,3.2,6);
    c.fillStyle='#b87342';c.fillRect(x-1,y-3,2,4);
    c.fillStyle='#ffe0a2';c.fillRect(x-1.4,y-4,2.8,1.3);
    if(y===h&&x!==w/2){
      c.fillStyle='#172c42';c.fillRect(x-1.75,y-5.5,3.5,4);
      c.fillStyle='#ffbb58';c.fillRect(x-1.1,y-4.8,2.2,2.6);
      c.fillStyle='#fff4c0';c.fillRect(x-.8,y-4.6,1,2.2);
      c.fillStyle='#567681';c.fillRect(x-2,y-6,4,.7);
    }
  }
  c.restore();
}

// A continuous, flush ramp connects the stone lip to the gravel fork.
// Both agents' walk columns stay between the edging and signal posts.
function farmApproach(c:CanvasRenderingContext2D){
  const {left,right}=farmGate;
  const width=right-left;
  const bottom=beachPier-6;
  c.fillStyle='#372932';c.fillRect(left,beachShore,width,bottom-beachShore);
  for(let y=beachShore,i=0;y<bottom;y+=3,i++){
    c.fillStyle=i%2?'#bc794c':'#cf925b';c.fillRect(left,y,width,2.65);
    c.fillStyle='#ffce92';c.fillRect(left,y,width,.6);
    c.fillStyle='#995335';c.fillRect(left+3+(i*7)%(width-9),y+1.6,4,.45);
  }
  for(const x of [left-1,right+1]){
    c.fillStyle='#482f3b';c.fillRect(x-1.6,beachShore,3.2,bottom-beachShore);
    c.fillStyle='#daa065';c.fillRect(x-1,beachShore,2,bottom-beachShore);
    c.fillStyle='#ffe0a6';c.fillRect(x-.8,beachShore,.65,bottom-beachShore);
    for(let y=beachShore+2;y<bottom;y+=6){
      c.fillStyle='#684333';c.fillRect(x-.5,y,1,1);
    }
  }
  // The generic pier shadow extends two units beyond the planks.
  c.fillStyle='#643e32';c.fillRect(left,beachPier+6,width,2);
  c.fillStyle='#e7ae6d';c.fillRect(left,beachPier+6,width,1.3);
}

// Finish after all spans, so the end grain and dark outline of a later
// span never cross a walking lane. Only exposed sides receive a rub rail.
export function finishPiers(c:CanvasRenderingContext2D) {
  c.save();
  lighthouseLookout(c);
  marinaDivider(c);
  farmApproach(c);
  for(const j of pierJoints){
    const opening=deckOpening(j.x,j.y);
    if(opening){
      const {left,right,through}=opening;
      const width=right-left;
      c.fillStyle='#653e32';c.fillRect(left,j.y-6,width,12);
      for(let v=-6;v<6;v+=3){
        c.fillStyle=v%2?'#bc794c':'#cf925b';
        c.fillRect(left,j.y+v,width,2.6);
        c.fillStyle='#ffcb88';c.fillRect(left,j.y+v,width,.55);
        c.fillStyle='#684333';
        for(const x of [left+1,right-2])c.fillRect(x,j.y+v+1,1,1);
      }
      if(!through){
        c.fillStyle='#24283b';c.fillRect(left,j.y-6,width,1.5);
        c.fillStyle='#e2ac68';c.fillRect(left,j.y-5.7,width,.6);
      }
      continue;
    }
    c.save();
    c.translate(j.x,j.y);
    c.fillStyle='#653e32';
    c.fillRect(-6,-6,12,12);
    for(let i=-6;i<6;i+=3){
      c.fillStyle=i%2?'#bc794c':'#cf925b';
      c.fillRect(-6,i,12,2.6);
      c.fillStyle='#f2bc7d';
      c.fillRect(-6,i,12,.55);
      c.fillStyle='#995933';
      c.fillRect(i/2-2,i+1.6,4,.4);
    }
    for(const open of [j.north,j.east,j.south,j.west]){
      if(!open){
        c.fillStyle='#24283b';
        c.fillRect(-6,-6,12,1.5);
        c.fillStyle='#e2ac68';
        c.fillRect(-6,-5.7,12,.6);
      }
      c.fillStyle='#51373c';
      c.fillRect(-6,-6,2,2);
      c.fillStyle='#ffdc96';
      c.fillRect(-5.6,-5.6,1.2,1.2);
      c.rotate(Math.PI/2);
    }
    c.restore();
  }
  // Cut the market aisle through the rail on the new T landing.
  for(const g of marinaOpenings)finishMarinaExit(c,g);
  c.restore();
}

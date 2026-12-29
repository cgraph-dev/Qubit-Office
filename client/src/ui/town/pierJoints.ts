import { marinaOpenings, marinaLights, beachPier, boardwalks, farmLanding, lagoonHalfWidth, lagoonPier } from './geography';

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

// A gravel approach is absent from the timber span graph. Reserve its
// full shoulder, and retain all three walking columns at the wider pier.
export function deckOpening(x:number,y:number){
  if(x===farmLanding[1] && y===beachPier)
    return {left:farmLanding[0]-8,right:farmLanding[1]+8,through:true};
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

export function freeMarinaEdge(x:number,y:number,side:number){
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

// Finish after all spans, so the end grain and dark outline of a later
// span never cross a walking lane. Only exposed sides receive a rub rail.
export function finishPiers(c:CanvasRenderingContext2D) {
  c.save();
  for(const g of marinaOpenings)finishMarinaExit(c,g);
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
  c.restore();
}

import { stoneMouths,trailPath } from './ridgeTrail';
import { ridgeFootpaths } from './ridge';
import { edgedWalk } from './walkEdges';
import { gardenFence, grove, hedge } from './gardenStreets';
import { fairAccess, bluffSpurs, bluffWalks, bluffLights, bluffRails, bluffDecks, hillCircuit,hillEast,hillWest,hillLip,hillAvenue,hillBlocks,hillBars,hillMarks,hillTurns,hillHomes,hillRoad,hillWalks,hillTrailLinks,hillPorches } from './hillPlan';
import { streetSurface,paintSurface } from './sidewalks';
import { asphalt,sidewalkStone } from './streetMaterials';
import { streetProp } from './streetProps';
import { basin } from './fountain';
import { lotFloor } from '../../art/town/surfaces';
import { bed } from '../../art/town/horticulture';

type C=CanvasRenderingContext2D;
export function hillGround(c:C){
  c.save();
  c.lineCap=c.lineJoin='round';
  const roads=new Path2D(hillRoad);
  const stone=sidewalkStone(c);
  const verges=new Path2D(hillCircuit+" M28 -352H776 M264 -480V-224 M540 -480V-224");
  const walks=new Path2D(),links=new Path2D(), fair=new Path2D();
  const orchard:number[][]=[];
  for(const line of hillWalks){
    // Timber owns these paths, including the ramps up from the sidewalk.
    if(hillPorches.includes(line)||bluffWalks.includes(line)||bluffSpurs.includes(line))continue;
    const [x,y,...rest]=line;
    // Gravel continues from these endpoints. A round stone cap used
    // to project past the join by half a walkway at the orchard.
    // At a fork already touching the sidewalk, stop flush at the kerb.
    // Extending both arms here would cap the gravel through route.
    const link=hillTrailLinks.includes(line)&&line!==fairAccess;
    const apron=link&&rest.length===2&&Math.hypot(rest[0]-x,rest[1]-y)<=9;
    if(link&&!apron)orchard.push(line);
    const path=line===fairAccess?fair:link?links:walks;
    path.moveTo(x,y);
    for(let i=0;i<rest.length;i+=2)path.lineTo(rest[i],rest[i+1]);
  }
  const mouths=trailPath(stoneMouths(orchard,ridgeFootpaths));
  edgedWalk(c,stone,[[verges,64],[walks,14],[links,14,'butt'],[mouths,12.6,'butt'],[fair,18,'butt']]);
  const outline=streetSurface(984,392,g=>{
    g.translate(108,536);
    g.lineWidth=24;
    g.stroke(roads);
  },4,false);
  const street=new Path2D();
  street.addPath(outline,new DOMMatrix().translate(-108,-536));
  paintSurface(c,street,asphalt(c),true);
  c.save();
  const stripes=new Path2D();
  for(const [x,y,u,v] of hillMarks){
    stripes.moveTo(x,y);stripes.lineTo(u,v);
  }
  c.lineCap='butt';
  c.strokeStyle='#ffdc91';
  c.lineWidth=1;
  c.stroke(stripes);
  for(const {path,pitch} of hillTurns){
    c.setLineDash([pitch*.58,pitch*.42]);
    c.lineDashOffset=-pitch*.21;
    c.stroke(new Path2D(path));
  }
  c.restore();
  for(const {x,y,across} of hillBars){
    c.save();
    c.translate(x,y);
    if(across)c.rotate(Math.PI/2);
    c.fillStyle='#ffefd2';
    for(let i=-11;i<12;i+=3)c.fillRect(i,-5,1.8,10);
    // Mark only the approaching lane, leaving a gap at the centreline.
    for(const d of [-1,1]){
      const x=d<0?-11:1;
      c.fillStyle='#ffefd2';
      c.fillRect(x,d*7-.5,10,1);
      c.fillStyle='#b98143';
      c.fillRect(d*12-1,-5,2,10);
      c.fillStyle='#ffdb84';
      for(let v=-4;v<5;v+=2)c.fillRect(d*12-.5,v,1,1);
    }
    c.restore();
  }
  // Recesses face the road. Clip moving traffic at the same front edge.
  for(const [x,y,a] of [[hillEast,hillAvenue,0],[hillWest,hillLip,Math.PI/2]]){
    c.save();
    c.translate(x,y);
    c.rotate(a);
    // Layered basalt cutting with a planted cap behind each lintel.
    for(const [u,v,w,h] of [[17,0,20,24],[9,-19,13,9],[8,19,12,10]]){
      for(const [dy,hue] of [[4,'#364554'],[2,'#736765'],[0,'#b3a78a'],[-2,'#597b45']] as const){
        c.fillStyle=hue;
        c.beginPath();
        c.ellipse(u,v+dy,w,h,0,0,Math.PI*2);
        c.fill();
      }
    }
    c.fillStyle='#192236';
    c.fillRect(-6,-14,22,28);
    const shadow=c.createLinearGradient(-14,0,0,0);
    shadow.addColorStop(0,'#11142700');
    shadow.addColorStop(1,'#0e1223');
    c.fillStyle=shadow;
    c.fillRect(-14,-12,14,24);
    c.fillStyle='#475369';
    c.fillRect(0,-16,16,32);
    c.fillStyle='#739551';
    c.fillRect(6,-13,10,26);
    for(const dy of [-16,12]){
      c.fillStyle='#26334a';
      c.fillRect(-9,dy,25,4);
      c.fillStyle='#d3bd90';
      for(let u=-8;u<16;u+=4)c.fillRect(u,dy+.5,3.5,2);
    }
    for(let v=-11;v<12;v+=4){
      c.fillStyle='#9eabb0';
      c.fillRect(0,v,4,3);
      c.fillStyle='#f9d288';
      c.fillRect(0,v,1,3);
    }
    for(const side of [-1,1]){
      c.fillStyle='#172134';
      c.fillRect(-1,side*6-2,5,4);
      c.fillStyle=side<0?'#66f8ce':'#ff7970';
      c.fillRect(0,side*6-1,3,2);
    }
    c.restore();
  }
  // Continue the same world-aligned pavers through the four seat bays.
  c.fillStyle=stone;
  c.fillRect(356,-328,92,80);
  c.save();
  c.translate(402,-288);
  for(const [radius,color] of [[32,'#81634a'],[31,'#fff0c7'],[30,'#d7b688'],
    [29,'#f3d9ae'],[24,'#ae805e'],[23,'#ffe7b9']] as const){
    c.fillStyle=color;
    c.beginPath();
    c.ellipse(0,0,radius,radius*.79,0,0,Math.PI*2);
    c.fill();
  }
  c.lineWidth=.6;
  for(let i=0;i<32;i++){
    const angle=i*Math.PI/16;
    const dx=Math.cos(angle),dy=.79*Math.sin(angle);
    c.strokeStyle='#a9825e';
    c.beginPath();
    c.moveTo(dx*24,dy*24);
    c.lineTo(dx*30,dy*30);
    c.stroke();
  }
  c.restore();
  // The garden is continuous behind the houses, split only by the public paths.
  for(const [l,t,r,b] of hillBlocks){
    if(l===288 && b===-248){
      for(const x of [l+8,456])for(const y of [t+8,-281])
        lotFloor(c,'grass',x,y,52,25,5);
    }else{
      lotFloor(c,'grass',l+7,t+7,r-l-14,b-t-14,6);
    }
  }
  // residential.ts owns the timber porch and its threshold.
  basin(c,402,-288);
  for(const x of [309,469])for(const y of [-296,-257])bed(c,x,y,26,2);
  c.restore();
}

export function hillPlanting(c:C){
  function tree(x:number,y:number,pine:boolean,k:number){
    const s=streetProp(pine?'pine':'tree',x,y,x+y);
    c.drawImage(s.canvas,x-s.ax*k,y-s.ay*k,s.width*k,s.height*k);
  }
  for(const [x,y] of [[843,-367],[852,-351],[841,-331],[-69,-199],[-50,-186],[-33,-189]]){
    tree(x,y,true,.53);
  }
  for(const x of [-82,-17])for(let i=0;i<5;i++){
    tree(x+Math.sin(i)*4,-302+i*18,i%2===0,.52+i*.03);
  }
  c.save();
  const shrub=(x:number,y:number,k:number)=>{
    const s=streetProp('bush',x,y,x+y);
    c.drawImage(s.canvas,x-s.ax*k,y-s.ay*k,s.width*k,s.height*k);
  };
  for(const [l,t,r,b] of hillBlocks){
    if(l===288&&b===-248){
      for(const x of [304,340,464,500])for(const y of [-300,-260])tree(x,y,x===340||x===464,.43);
      continue;
    }
    // Trees and hedges frame the rear gardens and the narrow side yards.
    gardenFence(c,l+9,r-9,t+13);
    grove(c,l+8,t+8,r-8,t+27);
    for(const x of [l+13,r-13]){
      hedge(c,x,t+28,x,t+64);
      grove(c,x-6,t+19,x+6,t+62);
    }
    for(const {x,lane} of hillHomes.filter(h=>h.lane===b&&h.x>l&&h.x<r)){
      if(x+52<r-18){
        hedge(c,x+26,t+24,x+26,b-14);
        grove(c,x+20,t+20,x+32,b-20);
      }
      gardenFence(c,x-21,x-11,lane-8);
      gardenFence(c,x+11,x+21,lane-8);
    }
  }
  bluffShore(c,tree,shrub);
  c.restore();
}

// Coastal shelter belt. Leave the west portal and both pairs of ramps open.
function bluffShore(c:C,tree:(x:number,y:number,pine:boolean,k:number)=>void,
  shrub:(x:number,y:number,k:number)=>void){
  for(let j=0;j<3;j++){
    for(let i=0;i<9;i++){
      const x=-19-j*16+3*Math.sin(i), y=-476+i*13+j*15;
      if(y>=-369)continue;
      tree(x,y,(i+j)%3===0,.54+.23*Math.cos(i*j+2));
      shrub(x+4,y+2,.54);
    }
  }
  for(const [left,right] of [[16,62],[282,294],[514,534],[706,746]]){
    for(let x=left;x<right;x+=13){
      const offset=4*Math.sin(x);
      tree(x,-522+offset,x%3===0,.49+.16*Math.cos(x));
      shrub(x+3,-515,.63);
    }
  }
  // Low rock outcrops on the wider western bank, below the view from the bench.
  for(const [x,y,k] of [[99,-541,.66],[105,-539,.4],[124,-544,.5],[204,-542,.61],
    [246,-543,.72],[251,-540,.43]]){
    const rock=streetProp('rock',x,y,x);
    c.drawImage(rock.canvas,x-rock.ax*k,y-rock.ay*k,rock.width*k,rock.height*k);
    shrub(x-6,y+1,.36);
  }
  for(const [index,[l,r]] of bluffDecks.entries()){
    const mid=(l+r)/2;
    const rect=(x:number,y:number,w:number,h:number,color:string)=>{
      c.fillStyle=color;
      c.fillRect(x,y,w,h);
    };
    // Two access spurs and a deeper central viewing bay.
    rect(l-7,-520,r-l+14,3,'#212a394d');
    for(const x of [l,r]){
      rect(x-7,-528,14,18,'#674338');
      for(let y=-525;y<-510;y+=3)rect(x-6,y,12,2.6,'#cf9360');
    }
    const rails=bluffRails(index);
    // End the planks exactly at each step in the rear rail.
    for(const [start,end,top] of [[l-7,mid-23,-535],[mid-23,mid+23,-548],[mid+23,r+7,-535]]){
      for(let x=start;x<end;x+=3){
        const w=Math.min(3,end-x);
        rect(x,top,w,-519-top,'#563c3b');
        rect(x,top+1,w-.3,-522-top,x%2?'#c08854':'#d99e69');
        rect(x,top+1,.5,-522-top,'#f1bf83');
      }
    }
    for(const edge of [mid-23,mid+23]){
      rect(edge-1,-548,2,13,'#523739');
      rect(edge-1,-548,.6,13,'#ffd688');
    }
    for(const [a,b,y] of rails){
      rect(a,y-2,b-a,2,'#48353a');
      rect(a,y-2,b-a,.6,'#ffc980');
      for(let x=a;x<=b-2;x+=11){
        rect(x,y-4,2,6,'#443440');
        rect(x,y-4,2,1.3,'#ffde87');
      }
    }
    // The shared seat layer draws one live bench. Keep both sides of
    // the through lane free, with the lanterns mounted on the back rail.
    for(const [x,y] of bluffLights){
      if(x<l||x>r)continue;
      rect(x-1,y-6,2,9,'#432f34');
      rect(x-3,y-10,6,6,'#202e41');
      rect(x-4,y-11,8,2,'#37465a');
      rect(x-2,y-9,4,4,'#ffcb71');
      rect(x-1,y-9,1,4,'#fff6ca');
    }
    for(let x=l+16;x<=r-16;x+=10)shrub(x,-513,.51);
    // Two open ramps face the street. The lower rail ends before either one.
    gardenFence(c,l+10,r-10,-519);
  }
}

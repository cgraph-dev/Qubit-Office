import { hillBlocks,hillCrossings,hillHomes,hillRoad,hillWalks } from './hillPlan';
import { streetSurface,paintSurface } from './sidewalks';
import { asphalt,sidewalkStone } from './streetMaterials';
import { streetProp } from './streetProps';
import { basin } from './fountain';
import { bed } from '../../art/town/horticulture';

type C=CanvasRenderingContext2D;
export function hillGround(c:C){
  c.save();
  c.lineCap=c.lineJoin='round';
  const roads=new Path2D(hillRoad);
  const stone=sidewalkStone(c);
  c.strokeStyle=stone;
  c.lineWidth=64;
  c.stroke(roads);
  const walks=new Path2D();
  for(const [x,y,...rest] of hillWalks){
    walks.moveTo(x,y);
    for(let i=0;i<rest.length;i+=2)walks.lineTo(rest[i],rest[i+1]);
  }
  c.lineWidth=14;
  c.stroke(walks);
  const outline=streetSurface(856,368,g=>{
    g.translate(24,536);
    g.lineWidth=24;
    g.stroke(roads);
  },4,false);
  const street=new Path2D();
  street.addPath(outline,new DOMMatrix().translate(-24,-536));
  paintSurface(c,street,asphalt(c),true);
  c.save();
  const stripes=new Path2D();
  stripes.rect(0,-510,806,310);
  for(const x of [28,264,540,776])for(const y of [-480,-352,-224]){
    if(x===264||x===540||y===-352) stripes.rect(x-14,y-14,28,28);
  }
  for(const [x,y,u,v] of hillCrossings) stripes.rect((x+u)/2-8,(y+v)/2-8,16,16);
  c.clip(stripes,'evenodd');
  c.lineCap='butt';
  c.setLineDash([8,6]);
  c.strokeStyle='#ffdc91';
  c.lineWidth=1;
  c.stroke(roads);
  c.restore();
  for(const [x,y,u,v] of hillCrossings){
    c.save();
    c.translate((x+u)/2,(y+v)/2);
    if(x===u)c.rotate(Math.PI/2);
    c.fillStyle='#ffefd2';
    for(let i=-11;i<12;i+=3)c.fillRect(i,-5,1.8,10);
    c.restore();
  }
  // Timber footbridge spans both banks, with the rails outside the walking lane.
  c.fillStyle='#503e3a';
  c.fillRect(251,-168,18,48);
  for(let y=-167;y<-120;y+=3){
    c.fillStyle=y%2?'#c08854':'#b57845';
    c.fillRect(252,y,16,2.7);
    for(const x of [251,267]){
      c.fillStyle=y%9===-5?'#5c3940':'#edbc7a';
      c.fillRect(x,y,2,3);
    }
  }
  c.beginPath();
  c.ellipse(402,-288,38,30,0,0,Math.PI*2);
  c.fillStyle=stone;
  c.fill();
  basin(c,402,-288);
  for(const x of [310,468])for(const y of [-299,-262])bed(c,x,y,26,2);
  c.restore();
}

export function hillPlanting(c:C){
  function tree(x:number,y:number,pine:boolean,k:number){
    const s=streetProp(pine?'pine':'tree',x,y,x+y);
    c.drawImage(s.canvas,x-s.ax*k,y-s.ay*k,s.width*k,s.height*k);
  }
  for(const [l,t,r,b] of hillBlocks){
    if(l===288&&b===-248){
      for(const x of [314,338,466,490])for(const y of [-302,-265])tree(x,y,x===338||x===466,.57);
      continue;
    }
    for(const x of [l+13,r-13])tree(x,t+52,true,.56);
    for(const {x,lane} of hillHomes.filter(h=>h.lane===b&&h.x>l&&h.x<r)){
      c.save();
      c.translate(x,lane-10);
      c.scale(.48,.48);
      for(const u of [-39,14])bed(c,u,0,25,x%3);
      c.restore();
    }
  }
  for(let i=0;i<31;i++)tree(42+23*i,-519+3*Math.sin(i),i%3===0,.52+.11*(i%3));
}

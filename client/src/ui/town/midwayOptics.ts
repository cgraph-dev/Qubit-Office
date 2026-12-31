import {boardingDecks} from '../../art/town/fairLights';
import {transferLights,carouselBase,carouselEave,tossBase,swingDeck,wheelCentre,fairgroundAt} from '../../art/town/rides';
import {castVector,type GroundPass} from './streetOptics';

// Project the roof silhouettes and the open wheel onto the walk before
// visitors are drawn. A solid oval under the wheel would hide the planks.
export const midwayOptics:GroundPass=(c,light,rain,t)=>{
  const m=c.getTransform();
  if(m.e+290*m.a>c.canvas.width||m.e+920*m.a<0||m.f<0||m.f-220*m.d>c.canvas.height)return;
  c.save();
  c.scale(2,2);
  if(light.power>.01){
    c.globalAlpha*=.31*light.power;
    c.fillStyle=c.strokeStyle='#14223e';
    for(const [x,y,w,h] of boardingDecks){
      if(x<wheelCentre.x && x+w>wheelCentre.x)continue;
      const height=x+w/2===carouselBase.x ? -carouselEave+14 : x+w/2===tossBase.x ? 38 : 49;
      const [dx,dy]=castVector(light,height);
      c.beginPath();c.ellipse(x+w/2+dx/2,y+dy/2,w*.54,h*.68,0,0,Math.PI*2);c.fill();
    }
    const [dx,dy]=castVector(light,84);
    c.save();c.translate(wheelCentre.x,-34);
    c.transform(1,0,-dx/84,-dy/84,0,0);
    c.translate(0,-42);
    c.beginPath();c.arc(0,0,32,0,2*Math.PI);
    c.lineWidth=3;c.stroke();
    c.beginPath();
    for(const {x,y} of fairgroundAt(t).cabins){
      c.moveTo(0,0);c.lineTo(x,y);
      c.rect(x-6,y-3,12,10);
    }
    c.lineWidth=1.2;c.stroke();
    c.restore();
  }
  if(rain){
    c.globalCompositeOperation='screen';
    // Broken runs of colour under the sign, swing lamps and deck studs.
    for(const [x,y,w,tint] of [[336,-44,14,'#ff8470'],[370,swingDeck.rest+4,11,'#67dce9'],
      [carouselBase.x,carouselBase.y+14,21,'#ffd288'],[tossBase.x,-53,15,'#ffd581']] as const){
      for(let j=0;j<12;j++){
        c.globalAlpha=(1-j/12)*(.24+.08*Math.sin(t*4+j+x));
        c.fillStyle=tint;
        const span=w*(.65+.28*Math.sin(j*7+x));
        c.fillRect(x-span+Math.sin(j*3+t*4),y+j*.92,span*2,.55);
      }
    }
    for(const x of transferLights)for(let j=0;j<4;j++){
      c.globalAlpha=.42-j*.09;c.fillStyle='#ffdc87';
      c.fillRect(x-1+Math.sin(t*4+j),-29+j,2,.6);
    }
    for(const [x,y,w,h] of boardingDecks){
      for(const u of [x+1,x+w-1]){
        for(let i=0;i<6;i++){
          c.globalAlpha=.48*(1-i/6);
          c.fillStyle='#ffe19b';
          c.fillRect(u-1+.65*Math.sin(i*4+t*5),y+i*h/6,2,.8);
        }
      }
    }
  }
  c.restore();
};
